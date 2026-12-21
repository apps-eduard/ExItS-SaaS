const NOTIFICATIONS_RETURN_STORAGE_KEY = "exits.notifications.returnTo";

export type NotificationsReturnContext = {
  returnTo: string;
};

export type NotificationsLocationState = {
  returnTo?: string;
};

/** True when a nav destination opens the personal notifications drawer. */
export function isNotificationsDestination(to: string): boolean {
  return (
    to === "/personal/notifications" ||
    to.startsWith("/personal/notifications?") ||
    (to.startsWith("/personal/notifications/") &&
      !to.startsWith("/personal/notifications/archived"))
  );
}

/** Safe in-app path to restore after closing notifications. */
export function isNotificationsReturnPath(path: string | null | undefined): path is string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return false;
  }
  if (path === "/personal/notifications" || path.startsWith("/personal/notifications?")) {
    return false;
  }
  if (path === "/personal/notifications/archived" || path.startsWith("/personal/notifications/archived?")) {
    return false;
  }
  return true;
}

function parseContext(value: unknown): NotificationsReturnContext | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const raw = value as NotificationsLocationState;
  if (!isNotificationsReturnPath(raw.returnTo)) {
    return null;
  }
  return { returnTo: raw.returnTo };
}

export function rememberNotificationsReturnTo(path: string): void {
  if (!isNotificationsReturnPath(path)) {
    return;
  }
  const context: NotificationsReturnContext = { returnTo: path };
  try {
    sessionStorage.setItem(NOTIFICATIONS_RETURN_STORAGE_KEY, JSON.stringify(context));
  } catch {
    // Ignore quota / private-mode failures; history back still works.
  }
}

export function takeNotificationsReturnTo(): NotificationsReturnContext | null {
  try {
    const stored = sessionStorage.getItem(NOTIFICATIONS_RETURN_STORAGE_KEY);
    sessionStorage.removeItem(NOTIFICATIONS_RETURN_STORAGE_KEY);
    if (!stored) {
      return null;
    }
    try {
      return parseContext(JSON.parse(stored));
    } catch {
      // Legacy plain-path storage
      return isNotificationsReturnPath(stored) ? { returnTo: stored } : null;
    }
  } catch {
    return null;
  }
}

/** Read return target without consuming sessionStorage (safe for render). */
export function peekNotificationsReturnTo(
  locationState: unknown,
): NotificationsReturnContext | null {
  const fromState = parseContext(locationState);
  if (fromState) {
    return fromState;
  }
  try {
    const stored = sessionStorage.getItem(NOTIFICATIONS_RETURN_STORAGE_KEY);
    if (!stored) {
      return null;
    }
    try {
      return parseContext(JSON.parse(stored));
    } catch {
      return isNotificationsReturnPath(stored) ? { returnTo: stored } : null;
    }
  } catch {
    return null;
  }
}

/** Resolve and consume return target (call when leaving notifications). */
export function resolveNotificationsReturnTo(
  locationState: unknown,
): NotificationsReturnContext | null {
  const fromState = parseContext(locationState);
  let fromStorage: NotificationsReturnContext | null = null;
  try {
    const stored = sessionStorage.getItem(NOTIFICATIONS_RETURN_STORAGE_KEY);
    sessionStorage.removeItem(NOTIFICATIONS_RETURN_STORAGE_KEY);
    if (stored) {
      try {
        fromStorage = parseContext(JSON.parse(stored));
      } catch {
        fromStorage = isNotificationsReturnPath(stored) ? { returnTo: stored } : null;
      }
    }
  } catch {
    fromStorage = null;
  }

  return fromState ?? fromStorage;
}

/** Drop stored return path without navigating. */
export function clearNotificationsReturnTo(): void {
  try {
    sessionStorage.removeItem(NOTIFICATIONS_RETURN_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}
