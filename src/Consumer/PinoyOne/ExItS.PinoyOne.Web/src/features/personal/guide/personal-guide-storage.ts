import {
  PERSONAL_GUIDE_FEATURE_CODES,
  PERSONAL_GUIDE_SCHEMA_VERSION,
} from "@/features/personal/guide/personal-guide-features";
import {
  consumerStorage,
  consumerStorageKey,
  readConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";

export const PERSONAL_GUIDE_STORAGE_PREFIX = consumerStorageKey("guide");

export type PersonalGuideProgress = {
  version: number;
  learned: string[];
  homeCardDismissed: boolean;
  /** Session that opted out. The card stays until a later sign-in. */
  hideGuideAfterSessionId: string | null;
};

export const EMPTY_PERSONAL_GUIDE_PROGRESS: PersonalGuideProgress = {
  version: PERSONAL_GUIDE_SCHEMA_VERSION,
  learned: [],
  homeCardDismissed: false,
  hideGuideAfterSessionId: null,
};

export function personalGuideStorageKey(accountKey: string): string {
  return `${PERSONAL_GUIDE_STORAGE_PREFIX}${accountKey}`;
}

function uniqueCodes(codes: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const code of codes) {
    if (seen.has(code)) {
      continue;
    }
    seen.add(code);
    result.push(code);
  }
  return result;
}

/** Keep unknown codes in storage for forward compatibility; ignore them in UI. */
export function knownLearnedCodes(learned: readonly string[]): string[] {
  return uniqueCodes(learned.filter((code) => PERSONAL_GUIDE_FEATURE_CODES.has(code)));
}

export function parsePersonalGuideProgress(raw: unknown): PersonalGuideProgress {
  if (!raw || typeof raw !== "object") {
    return { ...EMPTY_PERSONAL_GUIDE_PROGRESS };
  }
  const doc = raw as Record<string, unknown>;
  if (doc.version !== PERSONAL_GUIDE_SCHEMA_VERSION) {
    return { ...EMPTY_PERSONAL_GUIDE_PROGRESS };
  }

  const learnedRaw = Array.isArray(doc.learned) ? doc.learned : [];
  const learned = uniqueCodes(
    learnedRaw.filter((code): code is string => typeof code === "string" && code.trim().length > 0),
  );

  const hideSession = doc.hideGuideAfterSessionId;
  return {
    version: PERSONAL_GUIDE_SCHEMA_VERSION,
    learned,
    homeCardDismissed: doc.homeCardDismissed === true,
    hideGuideAfterSessionId: typeof hideSession === "string" && hideSession.trim().length > 0
      ? hideSession
      : null,
  };
}

export function loadPersonalGuideProgress(accountKey: string | null | undefined): PersonalGuideProgress {
  if (!accountKey || typeof window === "undefined" || !consumerStorage("local")) {
    return { ...EMPTY_PERSONAL_GUIDE_PROGRESS };
  }
  try {
    const raw = readConsumerItem("local", personalGuideStorageKey(accountKey));
    if (!raw) {
      return { ...EMPTY_PERSONAL_GUIDE_PROGRESS };
    }
    return parsePersonalGuideProgress(JSON.parse(raw) as unknown);
  } catch {
    return { ...EMPTY_PERSONAL_GUIDE_PROGRESS };
  }
}

export function savePersonalGuideProgress(
  accountKey: string | null | undefined,
  progress: PersonalGuideProgress,
): void {
  if (!accountKey || typeof window === "undefined" || !consumerStorage("local")) {
    return;
  }
  try {
    const payload: PersonalGuideProgress = {
      version: PERSONAL_GUIDE_SCHEMA_VERSION,
      learned: uniqueCodes(progress.learned),
      homeCardDismissed: progress.homeCardDismissed === true,
      hideGuideAfterSessionId: progress.hideGuideAfterSessionId?.trim() || null,
    };
    writeConsumerItem("local", personalGuideStorageKey(accountKey), JSON.stringify(payload));
  } catch {
    // Quota / private mode — fail soft.
  }
}

export function markPersonalGuideFeatureLearned(
  progress: PersonalGuideProgress,
  code: string,
  learned: boolean,
): PersonalGuideProgress {
  const next = new Set(progress.learned);
  if (learned) {
    next.add(code);
  } else {
    next.delete(code);
  }
  return {
    version: PERSONAL_GUIDE_SCHEMA_VERSION,
    learned: [...next],
    homeCardDismissed: progress.homeCardDismissed,
    hideGuideAfterSessionId: progress.hideGuideAfterSessionId,
  };
}

export function setPersonalGuideHomeCardDismissed(
  progress: PersonalGuideProgress,
  dismissed: boolean,
): PersonalGuideProgress {
  return {
    version: PERSONAL_GUIDE_SCHEMA_VERSION,
    learned: [...progress.learned],
    homeCardDismissed: dismissed,
    hideGuideAfterSessionId: null,
  };
}

export function setPersonalGuideHideOnNextLogin(
  progress: PersonalGuideProgress,
  hide: boolean,
  sessionId: string,
): PersonalGuideProgress {
  const trimmed = sessionId.trim();
  return {
    version: PERSONAL_GUIDE_SCHEMA_VERSION,
    learned: [...progress.learned],
    homeCardDismissed: progress.homeCardDismissed,
    hideGuideAfterSessionId: hide && trimmed.length > 0 ? trimmed : null,
  };
}

/** A later sign-in turns the next-login opt-out into a hidden home card. */
export function applyPersonalGuideSession(
  progress: PersonalGuideProgress,
  sessionId: string | null | undefined,
): PersonalGuideProgress {
  const saved = progress.hideGuideAfterSessionId;
  const current = sessionId?.trim() || null;
  if (!saved || !current || saved === current) {
    return progress;
  }
  return {
    version: PERSONAL_GUIDE_SCHEMA_VERSION,
    learned: [...progress.learned],
    homeCardDismissed: true,
    hideGuideAfterSessionId: null,
  };
}
