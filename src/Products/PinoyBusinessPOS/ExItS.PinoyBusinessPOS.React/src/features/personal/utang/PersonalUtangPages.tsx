import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellRing, CheckCircle2, CircleAlert, Minus, Plus, SlidersHorizontal } from "lucide-react";
import {
  cancelPersonalUtangEntry,
  closePersonalDebtRelationship,
  confirmPersonalUtangEntry,
  disputePersonalUtangEntry,
  getPersonalDebtRelationship,
  getPersonalMe,
  getPersonalUtangBalance,
  getPersonalUtangEntry,
  isUtangConcurrencyConflict,
  isUtangSettlementStaleConflict,
  listBorrowedRelationships,
  listLentRelationships,
  listPersonalContacts,
  listPersonalUtangHistory,
  recordPersonalUtangEntry,
  settlePersonalDebtRelationship,
  type PersonalContactDto,
  type PersonalDebtRelationshipSummaryDto,
  type PersonalUtangEntryDto,
} from "@/api/platform/personal-utang-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import { ExitsModal } from "@/components/exits/ExitsModal";
import { ExitsLargeCurrencyInput } from "@/components/exits/ExitsLargeCurrencyInput";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { Button } from "@/components/shadcn/button";
import { Notice } from "@/components/exits/Notice";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Label } from "@/components/shadcn/label";
import { Textarea } from "@/components/shadcn/textarea";
import {
  FinancialDirectionPage,
  summarizeDirectionBalances,
} from "@/features/personal/utang/FinancialDirectionPage";
import { UtangAccountDetailsView } from "@/features/personal/utang/UtangAccountDetailsView";
import { PersonalUtangRecordSheet } from "@/features/personal/utang/PersonalUtangRecordSheet";
import { PersonalUtangSettleSheet } from "@/features/personal/utang/PersonalUtangSettleSheet";
import { PersonalUtangUpdateBalanceSheet } from "@/features/personal/utang/PersonalUtangUpdateBalanceSheet";
import {
  utangRecordListModeToDirection,
  utangRecordDirectionToListMode,
  type UtangRecordDirection,
} from "@/features/personal/utang/utang-record-workspace";
import {
  countPendingOutgoingLoanProposals,
  PERSONAL_UTANG_MAX_PENDING_OUTGOING,
} from "@/features/personal/utang/utang-pending-proposals";
import {
  isSharedRelationship as workspaceIsSharedRelationship,
  resolveRelationshipContactId,
  resolveRelationshipContactName,
  toUtangAccountRow,
} from "@/features/personal/utang/utang-workspace";
import { useBrowserOnline } from "@/connectivity/browser-online";
import {
  readPersonalListState,
  writePersonalListState,
} from "@/features/personal/personal-list-state";
import { SharedUtangSettingPanel } from "@/features/personal/SharedUtangSettingPanel";
import { RelationshipInviteReminderPanel } from "@/features/personal/social/PersonalSocialPages";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { createSecureMutationId } from "@/lib/secure-mutation-id";
import { cn } from "@/lib/cn";
import {
  formatMoneyAmountInput,
  normalizeMoneyAmountTyping,
  parseMoneyAmountInput,
} from "@/lib/money-input";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { navigateWithReturn } from "@/navigation/smart-back";
import { usePageSmartBack } from "@/navigation/useSmartBack";
import { ONLINE_REQUIRED_CODES, onlineRequiredDetailKey } from "@/offline/online-required";
import { usePersonalOfflineContext } from "@/offline/personal-offline-context";
import {
  cachePersonalContacts,
  cachePersonalEntries,
  cachePersonalRelationship,
  cachePersonalRelationships,
  cachePersonalUserIdentityId,
  getCachedPersonalRelationship,
  listCachedPersonalContacts,
  listCachedPersonalEntries,
  listCachedPersonalRelationships,
  type CachedPersonalContact,
  type CachedPersonalEntry,
  type CachedPersonalRelationship,
} from "@/offline/personal-utang-cache";
import {
  isNotFoundStatus,
  resolveAmbiguousMutationOutcome,
} from "@/runtime/ambiguous-mutation-outcome";

const UTANG_NOTES_MAX_LENGTH = 512;
const EM_DASH = "\u2014";

function contactLabel(
  contacts: ReadonlyArray<
    Pick<PersonalContactDto, "id" | "displayName" | "linkedUserIdentityId">
  >,
  relationship: PersonalDebtRelationshipSummaryDto,
): string {
  return resolveRelationshipContactName(contacts, relationship);
}

function entryActionLabel(
  entryType: string,
  options: { isSettlement?: boolean; isOpening?: boolean },
  t: (key: MessageKey) => string,
): string {
  if (options.isSettlement) {
    return t("personal.utang.settlementEntry");
  }
  if (entryType === "Payment") {
    return t("personal.utang.recordPayment");
  }
  if (entryType === "Adjustment") {
    return t("personal.utang.adjustBalance");
  }
  if (options.isOpening) {
    return t("personal.utang.startingBalance");
  }
  return t("personal.utang.addAmount");
}

function entryStatusLabel(
  entry: {
    status?: string;
    isSharedLedger?: boolean;
    wasAutoSynced?: boolean;
  },
  options: { pendingIncoming?: boolean; reporterName?: string },
  t: (key: MessageKey) => string,
): string {
  const status = entry.status ?? "Confirmed";
  if (status === "Cancelled") return t("personal.utang.statusCancelled");
  if (status === "Disputed") return t("personal.utang.statusDisputed");
  if (status === "Pending") {
    if (options.pendingIncoming && options.reporterName) {
      return t("personal.utang.statusSharedReportedBy").replace(
        "{name}",
        options.reporterName,
      );
    }
    return t("personal.utang.statusPending");
  }
  if (entry.wasAutoSynced) return t("personal.utang.statusAutoSynced");
  if (!entry.isSharedLedger) return t("personal.utang.statusPrivate");
  return t("personal.utang.statusConfirmed");
}

function isSharedRelationship(
  row: Pick<PersonalDebtRelationshipSummaryDto, "isSharedLedger" | "isPrivate">,
): boolean {
  return workspaceIsSharedRelationship(row);
}

export { countPendingOutgoingLoanProposals, PERSONAL_UTANG_MAX_PENDING_OUTGOING } from "@/features/personal/utang/utang-pending-proposals";

import {
  mapPersonalUtangMutationError,
  PERSONAL_UTANG_PROPOSAL_ERROR_CODES,
} from "@/features/personal/utang/personal-utang-mutation-errors";

export { mapPersonalUtangMutationError, PERSONAL_UTANG_PROPOSAL_ERROR_CODES };

function PendingOutgoingHint({
  count,
  name,
  atLimit,
  viewPendingTo,
}: {
  count: number;
  name: string;
  atLimit: boolean;
  viewPendingTo: string;
}) {
  const { t } = useI18n();
  if (count < 1) {
    return null;
  }
  if (atLimit) {
    return (
      <div className="flex min-w-0 flex-col gap-2" data-testid="utang-pending-limit-hint">
        <p
          role="alert"
          className="m-0 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
        >
          {t("personal.utang.pendingLimitReached").replace("{name}", name)}
        </p>
        <Button asChild variant="ghost" tone="primary" shape="auto" className="w-fit px-0">
          <Link to={viewPendingTo} data-testid="utang-view-pending">
            {t("personal.utang.viewPending")}
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <p
      className="m-0 text-[length:var(--exits-text-sm)] text-muted"
      data-testid="utang-pending-waiting-hint"
    >
      {t("personal.utang.pendingWaitingCount")
        .replace("{count}", String(count))
        .replace("{name}", name)}
    </p>
  );
}

function OfflineNotice({ message }: { message: string }) {
  return (
    <p
      className="m-0 text-[length:var(--exits-text-sm)] text-muted"
      data-testid="utang-offline-notice"
    >
      {message}
    </p>
  );
}

/**
 * Cached Personal Utang read state.
 *
 * Offline, the network queries are switched off entirely rather than left to fail, so the page
 * renders the encrypted Personal cache instead of an error. The cache is also the fallback when an
 * online read fails, because a person who just lost signal should still see who owes them money.
 */
function usePersonalUtangCache<T>(
  load: (context: { db: NonNullable<ReturnType<typeof usePersonalOfflineContext>> }) => Promise<T>,
  deps: ReadonlyArray<unknown>,
  fallback: T,
): T {
  const offline = usePersonalOfflineContext();
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    if (!offline) {
      return;
    }
    let cancelled = false;
    void load({ db: offline }).then((loaded) => {
      if (!cancelled) {
        setValue(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offline, ...deps]);

  return value;
}

export function PersonalContactsPage() {
  return <Navigate to="/personal/people" replace />;
}

function RelationshipListPage({ mode }: { mode: "lent" | "owe" }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const online = useBrowserOnline();
  const offline = usePersonalOfflineContext();
  const perspective = mode === "lent" ? "Lent" : "Borrowed";
  const [searchParams] = useSearchParams();
  const requestedContactId = searchParams.get("contact") ?? "";
  const [contactId, setContactId] = useState(requestedContactId);
  const [recordFormOpen, setRecordFormOpen] = useState(Boolean(requestedContactId));
  const [recordMode, setRecordMode] = useState<"lent" | "owe">(mode);
  const restoredList = readPersonalListState<{
    ledgerFilter: "all" | "mine" | "shared";
    listSearch: string;
  }>(`utang-${mode}`);
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "mine" | "shared">(
    restoredList?.ledgerFilter ?? "all",
  );
  const [listSearch, setListSearch] = useState(restoredList?.listSearch ?? "");
  useEffect(() => {
    writePersonalListState(`utang-${mode}`, { ledgerFilter, listSearch });
  }, [ledgerFilter, listSearch, mode]);

  const contactsQuery = useQuery({
    queryKey: ["personal", "utang", "contacts"],
    queryFn: ({ signal }) => listPersonalContacts(signal),
    enabled: online,
  });
  const meQuery = useQuery({
    queryKey: ["personal", "me"],
    queryFn: ({ signal }) => getPersonalMe(signal),
    enabled: online,
  });
  const listQuery = useQuery({
    queryKey: ["personal", "utang", mode],
    queryFn: ({ signal }) =>
      mode === "lent" ? listLentRelationships(signal) : listBorrowedRelationships(signal),
    enabled: online,
  });

  useEffect(() => {
    if (!requestedContactId) {
      return;
    }
    setContactId(requestedContactId);
    setRecordFormOpen(true);
  }, [requestedContactId]);

  useEffect(() => {
    if (!offline) {
      return;
    }
    if (contactsQuery.data) {
      void cachePersonalContacts(offline.db, offline.scopeBinding, contactsQuery.data);
    }
    if (listQuery.data) {
      void cachePersonalRelationships(
        offline.db,
        offline.scopeBinding,
        perspective,
        listQuery.data,
      );
    }
    if (meQuery.data) {
      void cachePersonalUserIdentityId(offline.db, meQuery.data.userIdentityId);
    }
  }, [contactsQuery.data, listQuery.data, meQuery.data, offline, perspective]);

  const cachedContacts = usePersonalUtangCache<CachedPersonalContact[]>(
    ({ db }) => listCachedPersonalContacts(db.db, db.scopeBinding),
    [contactsQuery.dataUpdatedAt],
    [],
  );
  const cachedRows = usePersonalUtangCache<CachedPersonalRelationship[]>(
    ({ db }) => listCachedPersonalRelationships(db.db, db.scopeBinding, perspective),
    [listQuery.dataUpdatedAt, perspective],
    [],
  );

  const usingCache = !online || listQuery.isError || contactsQuery.isError;

  const contacts: CachedPersonalContact[] | PersonalContactDto[] = usingCache
    ? (cachedContacts.length > 0 ? cachedContacts : (contactsQuery.data ?? []))
    : (contactsQuery.data ?? []);
  const rows: CachedPersonalRelationship[] | PersonalDebtRelationshipSummaryDto[] = usingCache
    ? (cachedRows.length > 0 ? cachedRows : (listQuery.data ?? []))
    : (listQuery.data ?? []);
  const accountRows = useMemo(
    () => rows.map((row) => toUtangAccountRow(row, contacts)),
    [contacts, rows],
  );
  const summary = useMemo(() => summarizeDirectionBalances(accountRows), [accountRows]);

  if (online && (listQuery.isPending || contactsQuery.isPending || meQuery.isPending)) {
    return <LoadingSkeleton />;
  }
  if (online && (listQuery.isError || contactsQuery.isError) && cachedRows.length === 0) {
    return (
      <ErrorState
        title={t("personal.utang.loadErrorTitle")}
        detail={t("personal.utang.loadErrorDetail")}
      />
    );
  }

  return (
    <FinancialDirectionPage
      direction={mode}
      summary={summary}
      accounts={accountRows}
      ownershipFilter={ledgerFilter}
      onOwnershipFilterChange={setLedgerFilter}
      search={listSearch}
      onSearchChange={setListSearch}
      onCreate={() => {
        setRecordMode(mode);
        setRecordFormOpen(true);
      }}
      offlineNotice={
        usingCache ? <OfflineNotice message={t("offline.personalCachedNotice")} /> : null
      }
      createDialog={
        <PersonalUtangRecordSheet
          open={recordFormOpen}
          onOpenChange={setRecordFormOpen}
          direction={utangRecordListModeToDirection(recordMode)}
          onDirectionChange={(next) => setRecordMode(utangRecordDirectionToListMode(next))}
          contactId={contactId}
          onContactIdChange={setContactId}
          testId="utang-record"
          onSuccess={(result) => {
            setContactId("");
            setRecordMode(mode);
            navigate(`/personal/utang/relationships/${result.id}`, {
              state:
                result.shareOutcome === "PrivateNotReceiving"
                  ? { shareNotice: "PrivateNotReceiving" }
                  : undefined,
            });
          }}
        />
      }
    />
  );
}

export function PersonalLentPage() {
  return <RelationshipListPage mode="lent" />;
}

export function PersonalOwePage() {
  return <RelationshipListPage mode="owe" />;
}

/** Balance after the entry being typed, using the same signs as the server (payment −, loan +, adjustment ±). */
export function projectUtangBalance(
  currentBalance: number,
  entryType: "Payment" | "Loan" | "Adjustment",
  amount: string,
  adjustmentDelta: string,
): number {
  const change =
    entryType === "Adjustment"
      ? (parseAdjustmentDelta(adjustmentDelta) ?? 0)
      : (parseMoneyAmountInput(amount) ?? 0) * (entryType === "Payment" ? -1 : 1);
  return Math.round((currentBalance + change) * 100) / 100;
}

/** Signed balance correction such as "+500", "-1,250.50"; null when empty, zero, or not a number. */
export function parseAdjustmentDelta(value: string): number | null {
  const cleaned = value.replace(/[,\s₱]/g, "");
  if (!/^[+-]?(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed !== 0 ? parsed : null;
}

export function PersonalRelationshipDetailPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { relationshipId = "" } = useParams();
  const queryClient = useQueryClient();
  const online = useBrowserOnline();
  const offline = usePersonalOfflineContext();
  const [entryType, setEntryType] = useState<"Payment" | "Loan" | "Adjustment">("Payment");
  const [amount, setAmount] = useState("");
  const [adjustmentDelta, setAdjustmentDelta] = useState("");
  const adjustmentInputRef = useRef<HTMLInputElement | null>(null);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [statusLocked, setStatusLocked] = useState(false);
  const pendingEntryIdRef = useRef<string | null>(null);
  const [disputeEntryId, setDisputeEntryId] = useState<string | null>(null);
  const [disputeReasonKey, setDisputeReasonKey] = useState<
    "amount" | "notReceived" | "other" | ""
  >("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [settleOpen, setSettleOpen] = useState(false);
  const [settleNote, setSettleNote] = useState("");
  const [settleError, setSettleError] = useState<string | null>(null);
  const pendingSettlementEntryIdRef = useRef<string | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [sharedSettingOpen, setSharedSettingOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [recordSheetOpen, setRecordSheetOpen] = useState(false);
  const [recordSheetDirection, setRecordSheetDirection] =
    useState<UtangRecordDirection>("lent");
  const [activitySearch, setActivitySearch] = useState("");

  useEffect(() => {
    if (!entryOpen || entryType === "Adjustment") {
      return;
    }
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (cancelled) return;
        document
          .querySelector<HTMLInputElement>('[data-testid="utang-entry-amount"]')
          ?.focus({ preventScroll: true });
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [entryOpen, entryType]);

  const contactsQuery = useQuery({
    queryKey: ["personal", "utang", "contacts"],
    queryFn: ({ signal }) => listPersonalContacts(signal),
    enabled: online,
  });
  const detailQuery = useQuery({
    queryKey: ["personal", "utang", "relationship", relationshipId],
    enabled: Boolean(relationshipId) && online,
    queryFn: ({ signal }) => getPersonalDebtRelationship(relationshipId, signal),
  });
  const balanceQuery = useQuery({
    queryKey: ["personal", "utang", "balance", relationshipId],
    enabled: Boolean(relationshipId) && online,
    queryFn: ({ signal }) => getPersonalUtangBalance(relationshipId, signal),
  });
  const historyQuery = useQuery({
    queryKey: ["personal", "utang", "history", relationshipId],
    enabled: Boolean(relationshipId) && online,
    queryFn: ({ signal }) => listPersonalUtangHistory(relationshipId, signal),
  });

  useEffect(() => {
    if (!offline) {
      return;
    }
    if (contactsQuery.data) {
      void cachePersonalContacts(offline.db, offline.scopeBinding, contactsQuery.data);
    }
    if (detailQuery.data) {
      void cachePersonalRelationship(
        offline.db,
        offline.scopeBinding,
        detailQuery.data.perspective === "Borrowed" ? "Borrowed" : "Lent",
        detailQuery.data,
      );
    }
    if (historyQuery.data) {
      void cachePersonalEntries(offline.db, offline.scopeBinding, historyQuery.data);
    }
  }, [contactsQuery.data, detailQuery.data, historyQuery.data, offline]);

  const cachedContacts = usePersonalUtangCache<CachedPersonalContact[]>(
    ({ db }) => listCachedPersonalContacts(db.db, db.scopeBinding),
    [contactsQuery.dataUpdatedAt],
    [],
  );
  const cachedDetail = usePersonalUtangCache<CachedPersonalRelationship | null>(
    ({ db }) => getCachedPersonalRelationship(db.db, db.scopeBinding, relationshipId),
    [detailQuery.dataUpdatedAt, relationshipId],
    null,
  );
  const cachedHistory = usePersonalUtangCache<CachedPersonalEntry[]>(
    ({ db }) => listCachedPersonalEntries(db.db, db.scopeBinding, relationshipId),
    [historyQuery.dataUpdatedAt, relationshipId],
    [],
  );

  const usingCache = !online || detailQuery.isError || balanceQuery.isError;
  const detail = usingCache
    ? (cachedDetail ?? detailQuery.data ?? null)
    : (detailQuery.data ?? null);
  // No live balance offline: prefer the last server balance, then the cached relationship.
  const currentBalance = usingCache
    ? (balanceQuery.data?.currentBalance ??
      cachedDetail?.currentBalance ??
      detailQuery.data?.currentBalance ??
      0)
    : (balanceQuery.data?.currentBalance ?? 0);
  const history: CachedPersonalEntry[] | PersonalUtangEntryDto[] = useMemo(() => {
    const rows = usingCache
      ? (historyQuery.data ?? cachedHistory)
      : (historyQuery.data ?? []);
    return [...rows].sort((a, b) => {
      const byTime = b.createdAtUtc.localeCompare(a.createdAtUtc);
      if (byTime !== 0) {
        return byTime;
      }
      return b.id.localeCompare(a.id);
    });
  }, [usingCache, historyQuery.data, cachedHistory]);
  const openingLoanEntryId = useMemo(() => {
    let oldest: { id: string; createdAtUtc: string } | null = null;
    for (const entry of history) {
      const settlement = "isSettlement" in entry && Boolean(entry.isSettlement);
      if (entry.entryType !== "Loan" || settlement) {
        continue;
      }
      if (
        !oldest ||
        entry.createdAtUtc < oldest.createdAtUtc ||
        (entry.createdAtUtc === oldest.createdAtUtc && entry.id < oldest.id)
      ) {
        oldest = entry;
      }
    }
    return oldest?.id ?? null;
  }, [history]);
  const pendingOutgoingCount = useMemo(
    () =>
      detail && isSharedRelationship(detail)
        ? countPendingOutgoingLoanProposals(history)
        : 0,
    [detail, history],
  );
  const unresolvedPendingCount = useMemo(
    () => history.filter((entry) => entry.status === "Pending").length,
    [history],
  );
  const pendingAtLimit = pendingOutgoingCount >= PERSONAL_UTANG_MAX_PENDING_OUTGOING;

  const invalidateUtang = async () => {
    await queryClient.invalidateQueries({ queryKey: ["personal", "utang"] });
    await queryClient.invalidateQueries({ queryKey: ["personal", "dashboard"] });
  };

  const recordMutation = useMutation({
    mutationFn: async () => {
      const delta = entryType === "Adjustment" ? parseAdjustmentDelta(adjustmentDelta) : null;
      if (entryType === "Adjustment" && delta == null) throw new Error("adjustment");
      // The server stores a positive amount on every entry; a correction carries its size.
      const amt = delta != null ? Math.abs(delta) : parseMoneyAmountInput(amount);
      if (amt == null || !(amt > 0)) throw new Error("amount");
      const purpose = notes.trim();
      if (!purpose) throw new Error("purpose");
      if (!online) {
        throw new Error("online-required");
      }
      if (statusLocked) {
        throw new Error("status-locked");
      }
      if (!pendingEntryIdRef.current) {
        const generated = createSecureMutationId();
        if (!generated.ok) throw new Error("id-unavailable");
        pendingEntryIdRef.current = generated.id;
      }
      const entryId = pendingEntryIdRef.current;
      const version = balanceQuery.data?.version ?? detailQuery.data?.version;
      const body =
        entryType === "Adjustment"
          ? {
              entryId,
              entryType: "Adjustment" as const,
              amount: amt,
              adjustmentDelta: delta as number,
              expectedVersion: version ?? null,
              notes: purpose,
            }
          : {
              entryId,
              entryType,
              amount: amt,
              expectedVersion: version ?? null,
              notes: purpose,
            };
      try {
        await recordPersonalUtangEntry(relationshipId, body);
      } catch (error) {
        setFormError(t("checkout.confirmingTransaction"));
        const outcome = await resolveAmbiguousMutationOutcome({
          error,
          lookup: () => getPersonalUtangEntry(entryId),
        });
        if (outcome.kind === "confirmed") {
          return;
        }
        if (outcome.kind === "still_unknown") {
          setStatusLocked(true);
          throw new Error("status-unknown");
        }
        if (outcome.kind === "not_found" && isNotFoundStatus(outcome.lookupError)) {
          throw error;
        }
        throw error;
      }
    },
    onSuccess: async () => {
      pendingEntryIdRef.current = null;
      setStatusLocked(false);
      setEntryType("Payment");
      setAmount("");
      setAdjustmentDelta("");
      setNotes("");
      setFormError(null);
      setEntryOpen(false);
      await invalidateUtang();
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "online-required") {
        setFormError(t("offline.requiredPersonalUtangRecord"));
        return;
      }
      if (!online) {
        setFormError(t("offline.requiredPersonalUtangRecord"));
        return;
      }
      if (error instanceof Error && error.message === "adjustment") {
        setFormError(t("personal.utang.adjustmentDeltaRequired"));
        return;
      }
      if (error instanceof Error && error.message === "purpose") {
        setFormError(
          entryType === "Adjustment"
            ? t("personal.utang.adjustmentReasonRequired")
            : t("personal.utang.purposeRequired"),
        );
        return;
      }
      if (error instanceof Error && (error.message === "status-unknown" || error.message === "status-locked")) {
        setFormError(t("checkout.transactionStatusUnknown"));
        return;
      }
      if (isUtangConcurrencyConflict(error)) {
        setFormError(t("personal.utang.concurrencyConflict"));
        void balanceQuery.refetch();
        void detailQuery.refetch();
        void historyQuery.refetch();
        return;
      }
      const labelContacts = usingCache ? cachedContacts : (contactsQuery.data ?? []);
      const name =
        detail && labelContacts.length > 0
          ? contactLabel(labelContacts, detail)
          : t("personal.utang.person");
      setFormError(mapPersonalUtangMutationError(error, name === EM_DASH ? "" : name, t));
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async (input: {
      action: "confirm" | "dispute" | "cancel";
      entryId: string;
      reason?: string | null;
    }) => {
      const version = balanceQuery.data?.version ?? detailQuery.data?.version ?? null;
      if (input.action === "confirm") {
        return confirmPersonalUtangEntry(relationshipId, input.entryId, {
          expectedVersion: version,
        });
      }
      if (input.action === "dispute") {
        return disputePersonalUtangEntry(relationshipId, input.entryId, {
          expectedVersion: version,
          reason: input.reason ?? null,
        });
      }
      return cancelPersonalUtangEntry(relationshipId, input.entryId, {
        expectedVersion: version,
      });
    },
    onSuccess: async () => {
      setActionError(null);
      setDisputeEntryId(null);
      setDisputeReasonKey("");
      await invalidateUtang();
    },
    onError: (error) => {
      if (isUtangConcurrencyConflict(error)) {
        setActionError(t("personal.utang.concurrencyConflict"));
        void balanceQuery.refetch();
        void detailQuery.refetch();
        void historyQuery.refetch();
        return;
      }
      setActionError(
        error instanceof PlatformApiError ? error.message : t("personal.utang.genericError"),
      );
    },
  });

  const settleMutation = useMutation({
    mutationFn: async (notes: string) => {
      if (!online) throw new Error("online-required");
      if (!pendingSettlementEntryIdRef.current) {
        const generated = createSecureMutationId();
        if (!generated.ok) throw new Error("id-unavailable");
        pendingSettlementEntryIdRef.current = generated.id;
      }
      const settlementEntryId = pendingSettlementEntryIdRef.current;
      const version = balanceQuery.data?.version ?? detailQuery.data?.version ?? null;
      return settlePersonalDebtRelationship(relationshipId, {
        expectedVersion: version,
        settlementEntryId,
        notes,
      });
    },
    onSuccess: async () => {
      pendingSettlementEntryIdRef.current = null;
      setSettleNote("");
      setSettleOpen(false);
      setSettleError(null);
      await invalidateUtang();
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "online-required") {
        setSettleError(t("personal.utang.settleRequiresOnline"));
        return;
      }
      if (isUtangSettlementStaleConflict(error)) {
        setSettleError(t("personal.utang.settleStaleConflict"));
        void balanceQuery.refetch();
        void detailQuery.refetch();
        void historyQuery.refetch();
        return;
      }
      if (isUtangConcurrencyConflict(error)) {
        setSettleError(t("personal.utang.concurrencyConflict"));
        void balanceQuery.refetch();
        void detailQuery.refetch();
        void historyQuery.refetch();
        return;
      }
      if (
        error instanceof PlatformApiError &&
        (error.errorCode ?? "").toLowerCase().includes("settlement.pending")
      ) {
        setSettleError(t("personal.utang.settlePendingBlocked"));
        return;
      }
      setSettleError(
        error instanceof PlatformApiError ? error.message : t("personal.utang.genericError"),
      );
    },
  });

  const closeMutation = useMutation({
    mutationFn: async () => {
      if (!online) throw new Error("online-required");
      const version = balanceQuery.data?.version ?? detailQuery.data?.version ?? null;
      return closePersonalDebtRelationship(relationshipId, {
        expectedVersion: version,
      });
    },
    onSuccess: async () => {
      setSettleError(null);
      await invalidateUtang();
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "online-required") {
        setSettleError(t("personal.utang.settleRequiresOnline"));
        return;
      }
      if (isUtangSettlementStaleConflict(error) || isUtangConcurrencyConflict(error)) {
        setSettleError(
          isUtangSettlementStaleConflict(error)
            ? t("personal.utang.settleStaleConflict")
            : t("personal.utang.concurrencyConflict"),
        );
        void balanceQuery.refetch();
        void detailQuery.refetch();
        void historyQuery.refetch();
        return;
      }
      setSettleError(
        error instanceof PlatformApiError ? error.message : t("personal.utang.genericError"),
      );
    },
  });

  const contactsForLabel = useMemo<CachedPersonalContact[] | PersonalContactDto[]>(
    () => (usingCache ? cachedContacts : (contactsQuery.data ?? [])),
    [cachedContacts, contactsQuery.data, usingCache],
  );

  const personName = useMemo(() => {
    if (!detail || contactsForLabel.length === 0) return EM_DASH;
    return contactLabel(contactsForLabel, detail);
  }, [contactsForLabel, detail]);

  const accountBackFallback =
    detail?.perspective === "Borrowed"
      ? personalPageBackNav.utangOwe.to
      : detail
        ? personalPageBackNav.utangLent.to
        : personalPageBackNav.utang.to;
  const accountBack = usePageSmartBack({
    fallback: accountBackFallback,
    backLabel: t("personal.utang.back"),
    backTestId: "page-header-back-utang-detail",
  });

  if (online && (detailQuery.isPending || balanceQuery.isPending || historyQuery.isPending)) {
    return <LoadingSkeleton />;
  }
  if (!detail) {
    return (
      <ErrorState
        title={t("personal.utang.loadErrorTitle")}
        detail={t("personal.utang.loadErrorDetail")}
      />
    );
  }

  const shared = isSharedRelationship(detail);
  const isLedgerOwner = detail.isLedgerOwner !== false;
  const relationshipClosed = detail.status.toLowerCase() === "closed";
  const relationshipActive = detail.status.toLowerCase() === "active";
  const awaitingSettlement = history.some((entry) => {
    const isSettlement =
      "isSettlement" in entry ? Boolean(entry.isSettlement) : false;
    const status = "status" in entry ? entry.status : "Confirmed";
    return isSettlement && status === "Pending";
  });
  const ownerDisplayName =
    personName === EM_DASH ? t("personal.utang.person") : personName;
  const ledgerLabel =
    !shared || isLedgerOwner
      ? t("personal.utang.ownershipMine")
      : t("personal.utang.ownershipSharedWithMe");
  const statusLabel = relationshipClosed
    ? t("personal.utang.statusSettled")
    : t("personal.utang.statusActive");
  const counterpartyUserIdentityId =
    detail.perspective === "Borrowed" ? detail.creditorUserIdentityId : detail.debtorUserIdentityId;
  const counterpartyContactId = resolveRelationshipContactId(contactsForLabel, detail);
  const sharedContact = counterpartyContactId
    ? contactsForLabel.find((contact) => contact.id === counterpartyContactId)
    : undefined;
  const showSharedSettingAction = Boolean(sharedContact && counterpartyUserIdentityId);
  const showRemindersAction = !relationshipClosed && online;
  const showUpdateBalanceAction = isLedgerOwner && !relationshipClosed;
  const lendHref = counterpartyContactId
    ? `/personal/utang/lent?contact=${encodeURIComponent(counterpartyContactId)}`
    : null;
  const borrowHref = counterpartyContactId
    ? `/personal/utang/owe?contact=${encodeURIComponent(counterpartyContactId)}`
    : null;
  const localContact =
    !shared && counterpartyContactId
      ? contactsForLabel.find((contact) => contact.id === counterpartyContactId)
      : undefined;
  const viewContact = (shared ? sharedContact : localContact) ?? sharedContact ?? localContact;
  const showViewContactAction = Boolean(viewContact);
  // An Adjustment rewrites a balance against a version this device may no longer be showing.
  const adjustmentBlocked = !online && entryType === "Adjustment";
  const projectedBalance = projectUtangBalance(currentBalance, entryType, amount, adjustmentDelta);
  const resetEntryForm = () => {
    setEntryType("Payment");
    setAmount("");
    setAdjustmentDelta("");
    setNotes("");
    setFormError(null);
  };
  const adjustmentSign: "+" | "-" | null =
    adjustmentDelta.startsWith("+") ? "+" : adjustmentDelta.startsWith("-") ? "-" : null;
  // Owner-model: unresolved-pending limit does not apply to new Confirmed writes.
  const loanBlockedByPendingLimit = false;
  const viewPendingTo = `/personal/utang/relationships/${relationshipId}`;
  const settleBlockedOffline = !online;
  const canMutateFinances = isLedgerOwner;
  const showSettleAction =
    canMutateFinances &&
    relationshipActive &&
    currentBalance > 0 &&
    unresolvedPendingCount === 0;

  const disputeReasonText = (): string | null => {
    if (disputeReasonKey === "amount") return t("personal.utang.disputeReasonAmount");
    if (disputeReasonKey === "notReceived") return t("personal.utang.disputeReasonNotReceived");
    if (disputeReasonKey === "other") return t("personal.utang.disputeReasonOther");
    return null;
  };

  const lentPerspective = detail.perspective !== "Borrowed";
  const activityNeedle = activitySearch.trim().toLowerCase();
  const activityEntries = history.map((entry) => {
    const status = "status" in entry ? entry.status : "Confirmed";
    const canConfirm = "canConfirm" in entry ? Boolean(entry.canConfirm) : false;
    const canDispute = "canDispute" in entry ? Boolean(entry.canDispute) : false;
    const canCancel = "canCancel" in entry ? Boolean(entry.canCancel) : false;
    const affectsBalance =
      "affectsBalance" in entry ? Boolean(entry.affectsBalance) : status === "Confirmed";
    const disputeReason =
      "disputeReason" in entry ? (entry.disputeReason ?? null) : null;
    const pendingIncoming = status === "Pending" && (canConfirm || canDispute);
    const pendingOutgoing = status === "Pending" && canCancel && !canConfirm;
    const isSettlement =
      "isSettlement" in entry ? Boolean(entry.isSettlement) : false;
    const confirmLabel =
      entry.entryType === "Payment"
        ? t("personal.utang.confirmReceived")
        : t("personal.utang.confirm");
    const isDisputing = disputeEntryId === entry.id;
    const isOpening = entry.id === openingLoanEntryId;
    const entryTitle = entryActionLabel(
      entry.entryType,
      { isSettlement, isOpening },
      t,
    );
    const statusText = entryStatusLabel(
      {
        status,
        isSharedLedger: shared,
        wasAutoSynced: "wasAutoSynced" in entry ? Boolean(entry.wasAutoSynced) : false,
      },
      {
        pendingIncoming,
        reporterName: personName === EM_DASH ? undefined : personName,
      },
      t,
    );
    const entryDue =
      "dueDateUtc" in entry && entry.dueDateUtc ? String(entry.dueDateUtc) : null;
    const showStatus = statusText !== t("personal.utang.statusPrivate");
    const notes = entry.notes?.trim() ? entry.notes : null;
    return {
      entry,
      status,
      canConfirm,
      canDispute,
      canCancel,
      affectsBalance,
      disputeReason,
      pendingIncoming,
      pendingOutgoing,
      isSettlement,
      confirmLabel,
      isDisputing,
      isOpening,
      entryTitle,
      statusText,
      showStatus,
      entryDue,
      notes,
    };
  });
  const searchedActivityEntries = activityNeedle
    ? activityEntries.filter((row) =>
        [row.entryTitle, row.statusText, row.notes ?? "", row.entry.createdAtUtc]
          .join(" ")
          .toLowerCase()
          .includes(activityNeedle),
      )
    : activityEntries;

  const renderActivityEntryActions = (
    row: (typeof activityEntries)[number],
    options?: { compact?: boolean; testIdPrefix?: string },
  ): ReactNode => {
    const { entry } = row;
    const compact = options?.compact ?? false;
    const idPrefix = options?.testIdPrefix ?? "utang";
    const showIncoming = row.pendingIncoming && online;
    const showOutgoing = row.pendingOutgoing && online && row.canCancel;
    if (!showIncoming && !showOutgoing && !row.isDisputing) {
      return null;
    }
    return (
      <div
        className={cn(
          "flex min-w-0 flex-col gap-2",
          compact && "items-stretch sm:items-end",
        )}
      >
        {showIncoming ? (
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            {row.canConfirm ? (
              <Button
                type="button"
                variant="solid"
                tone="success"
                shape="auto"
                size="sm"
                className="flex-1 sm:flex-none"
                disabled={resolveMutation.isPending}
                data-testid={`${idPrefix}-confirm-${entry.id}`}
                onClick={() =>
                  resolveMutation.mutate({ action: "confirm", entryId: entry.id })
                }
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                {row.confirmLabel}
              </Button>
            ) : null}
            {row.canDispute ? (
              <Button
                type="button"
                variant="ghost"
                tone="warning"
                shape="auto"
                size="sm"
                className="flex-1 sm:flex-none"
                disabled={resolveMutation.isPending}
                data-testid={`${idPrefix}-dispute-${entry.id}`}
                onClick={() => {
                  setDisputeEntryId(entry.id);
                  setDisputeReasonKey("");
                }}
              >
                <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                {t("personal.utang.dispute")}
              </Button>
            ) : null}
          </div>
        ) : null}

        {showOutgoing ? (
          <Button
            type="button"
            variant="ghost"
            tone="neutral"
            shape="auto"
            size="sm"
            className={cn("w-fit", compact && "sm:ms-auto")}
            disabled={resolveMutation.isPending}
            data-testid={`${idPrefix}-cancel-${entry.id}`}
            onClick={() =>
              resolveMutation.mutate({ action: "cancel", entryId: entry.id })
            }
          >
            {t("personal.utang.cancelPending")}
          </Button>
        ) : null}

        {row.isDisputing ? (
          <div
            className="flex min-w-0 flex-col gap-2"
            data-testid={`${idPrefix}-dispute-form-${entry.id}`}
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={`${idPrefix}-dispute-reason-${entry.id}`}>
                {t("personal.utang.disputeReason")}
              </Label>
              <ExitsSelect
                id={`${idPrefix}-dispute-reason-${entry.id}`}
                value={disputeReasonKey}
                placeholder={EM_DASH}
                options={[
                  { value: "amount", label: t("personal.utang.disputeReasonAmount") },
                  { value: "notReceived", label: t("personal.utang.disputeReasonNotReceived") },
                  { value: "other", label: t("personal.utang.disputeReasonOther") },
                ]}
                onChange={(next) =>
                  setDisputeReasonKey(next as typeof disputeReasonKey)
                }
                testId={`${idPrefix}-dispute-reason-${entry.id}`}
                menuLabel={t("personal.utang.disputeReason")}
              />
            </div>
            <div className="flex min-w-0 flex-wrap gap-2 sm:justify-end">
              <Button
                type="button"
                variant="solid"
                tone="primary"
                shape="auto"
                size="sm"
                disabled={resolveMutation.isPending}
                data-testid={`${idPrefix}-dispute-submit-${entry.id}`}
                onClick={() =>
                  resolveMutation.mutate({
                    action: "dispute",
                    entryId: entry.id,
                    reason: disputeReasonText(),
                  })
                }
              >
                {t("personal.utang.disputeSubmit")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                tone="neutral"
                shape="auto"
                size="sm"
                disabled={resolveMutation.isPending}
                onClick={() => {
                  setDisputeEntryId(null);
                  setDisputeReasonKey("");
                }}
              >
                {t("personal.utang.disputeKeep")}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const directionLabel = lentPerspective
    ? t("personal.utang.owesYou")
    : t("personal.utang.youOwe");
  const contactTypeLabel = shared
    ? t("people.status.connected")
    : t("people.localContact");
  const timelineRows = searchedActivityEntries.map((row) => ({
    id: row.entry.id,
    entryTitle: row.entryTitle,
    entryType: row.entry.entryType,
    signedDelta: row.entry.signedDelta,
    balanceAfter: row.entry.balanceAfter,
    affectsBalance: row.affectsBalance,
    isOpening: row.isOpening,
    isSettlement: row.isSettlement,
    status: row.status,
    statusText: row.statusText,
    showStatus: row.showStatus,
    notes: row.notes,
    createdAtUtc: row.entry.createdAtUtc,
    dueDateUtc: row.entryDue,
    pendingIncoming: row.pendingIncoming,
    pendingOutgoing: row.pendingOutgoing,
    disputeReason: row.disputeReason,
    actions: renderActivityEntryActions(row, { compact: true }),
  }));

  return (
    <UtangAccountDetailsView
      personName={personName}
      perspectiveLent={lentPerspective}
      currentBalance={currentBalance}
      dueDateUtc={detail.dueDateUtc}
      transactionDate={detail.transactionDate ?? null}
      createdAtUtc={detail.createdAtUtc ?? null}
      ledgerLabel={ledgerLabel}
      statusLabel={statusLabel}
      ownershipMine={isLedgerOwner}
      shared={shared}
      contactTypeLabel={contactTypeLabel}
      directionLabel={directionLabel}
      backTo={accountBack.backTo}
      backLabel={accountBack.backLabel}
      onBack={accountBack.onBack}
      ownerManagesHint={
        shared && !isLedgerOwner
          ? t("personal.utang.ownerManagesRecord").replace("{name}", ownerDisplayName)
          : null
      }
      offlineNotice={
        usingCache ? <OfflineNotice message={t("offline.personalCachedNotice")} /> : null
      }
      showSettle={showSettleAction}
      showUpdateBalance={showUpdateBalanceAction}
      settleDisabled={settleBlockedOffline || settleMutation.isPending}
      onSettle={() => {
        setSettleNote("");
        setSettleError(null);
        setSettleOpen(true);
      }}
      onUpdateBalance={() => {
        resetEntryForm();
        setEntryOpen(true);
      }}
      showViewContact={showViewContactAction}
      showReminders={showRemindersAction}
      showLend={Boolean(lendHref)}
      showBorrow={Boolean(borrowHref)}
      onViewContact={() => {
        if (!counterpartyContactId) return;
        navigateWithReturn(
          navigate,
          `/personal/people/${counterpartyContactId}`,
          location,
        );
      }}
      onReminders={() => setRemindersOpen(true)}
      onLend={() => {
        if (!counterpartyContactId) return;
        setRecordSheetDirection("lent");
        setRecordSheetOpen(true);
      }}
      onBorrow={() => {
        if (!counterpartyContactId) return;
        setRecordSheetDirection("borrowed");
        setRecordSheetOpen(true);
      }}
      activityRows={timelineRows}
      activitySearch={activitySearch}
      onActivitySearchChange={setActivitySearch}
      activityError={
        actionError ? (
          <p
            role="alert"
            className="m-0 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
          >
            {actionError}
          </p>
        ) : null
      }
      notices={
        <>
          {showSettleAction && settleBlockedOffline ? (
            <OfflineNotice
              message={t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalUtangSettle))}
            />
          ) : null}
          {!relationshipClosed && !online ? (
            <OfflineNotice
              message={t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalUtangReminder))}
            />
          ) : null}
          {shared && pendingOutgoingCount > 0 ? (
            <PendingOutgoingHint
              count={pendingOutgoingCount}
              name={personName === EM_DASH ? t("personal.utang.person") : personName}
              atLimit={pendingAtLimit}
              viewPendingTo={viewPendingTo}
            />
          ) : null}
          {awaitingSettlement ? (
            <p
              className="m-0 rounded-[var(--exits-radius-md)] border border-border px-3 py-2 text-[length:var(--exits-text-sm)]"
              data-testid="utang-settle-awaiting"
              role="status"
            >
              {t("personal.utang.settleAwaiting")}
            </p>
          ) : null}
          {settleError && !settleOpen ? (
            <p
              role="alert"
              className="m-0 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
            >
              {settleError}
            </p>
          ) : null}
          {canMutateFinances &&
          relationshipActive &&
          currentBalance === 0 &&
          unresolvedPendingCount === 0 ? (
            <div className="flex min-w-0 flex-col gap-2">
              {settleBlockedOffline ? (
                <OfflineNotice
                  message={t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalUtangClose))}
                />
              ) : null}
              <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                {t("personal.utang.markSettledHint")}
              </p>
              <Button
                type="button"
                variant="solid"
                tone="success"
                shape="auto"
                size="sm"
                className="w-auto self-start"
                disabled={settleBlockedOffline || closeMutation.isPending}
                data-testid="utang-mark-settled"
                onClick={() => closeMutation.mutate()}
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                {t("personal.utang.markSettled")}
              </Button>
            </div>
          ) : null}
        </>
      }
      dialogs={
        <>
            {showSettleAction ? (
              <PersonalUtangSettleSheet
                open={settleOpen}
                onOpenChange={(next) => {
                  if (settleMutation.isPending) return;
                  setSettleOpen(next);
                  if (!next) setSettleError(null);
                }}
                settleAmount={currentBalance}
                shared={shared}
                note={settleNote}
                onNoteChange={setSettleNote}
                noteMaxLength={UTANG_NOTES_MAX_LENGTH}
                error={settleError}
                busy={settleMutation.isPending}
                confirmDisabled={settleBlockedOffline}
                onConfirm={() => {
                  const notes = settleNote.trim();
                  if (!notes) {
                    setSettleError(t("personal.utang.settleNoteRequired"));
                    return;
                  }
                  setSettleError(null);
                  settleMutation.mutate(notes);
                }}
              />
            ) : null}

      {showRemindersAction ? (
        <ExitsModal
          open={remindersOpen}
          onOpenChange={setRemindersOpen}
          title={t("personal.utang.qaReminders")}
          description={
            personName === EM_DASH ? undefined : (
              <span className="utang-reminders-dialog__name">{personName}</span>
            )
          }
          testId="utang-reminders-dialog"
          className="utang-reminders-dialog utang-reminders-dialog--premium"
          closeLabel={t("personal.utang.closeRecordDialog")}
          size="lg"
          ribbon
          ribbonIcon={BellRing}
        >
          <RelationshipInviteReminderPanel
            relationshipId={relationshipId}
            counterpartyName={ownerDisplayName}
            canRemindThem={
              shared &&
              detail.creditorUserIdentityId != null &&
              detail.debtorUserIdentityId != null
            }
          />
        </ExitsModal>
      ) : null}

      {showSharedSettingAction && counterpartyUserIdentityId && sharedContact ? (
        <ExitsModal
          open={sharedSettingOpen}
          onOpenChange={setSharedSettingOpen}
          title={t("personal.utang.prefsTitle").replace("{name}", sharedContact.displayName)}
          testId="utang-shared-setting-dialog"
          closeLabel={t("personal.utang.closeRecordDialog")}
          size="lg"
          ribbon
          ribbonIcon={SlidersHorizontal}
        >
          <SharedUtangSettingPanel
            contactId={sharedContact.id}
            displayName={sharedContact.displayName}
            createdAtUtc={sharedContact.createdAtUtc}
            counterpartyUserIdentityId={counterpartyUserIdentityId}
          />
        </ExitsModal>
      ) : null}

      {canMutateFinances && !relationshipClosed ? (
      <PersonalUtangUpdateBalanceSheet
        open={entryOpen}
        onOpenChange={(next) => {
          setEntryOpen(next);
          if (!next) resetEntryForm();
        }}
        personName={personName === EM_DASH ? t("personal.utang.person") : personName}
        direction={detail.perspective === "Borrowed" ? "borrowed" : "lent"}
        directionLabel={
          detail.perspective === "Borrowed"
            ? t("personal.utang.youOwe")
            : t("personal.utang.youLent")
        }
        balance={projectedBalance}
        balanceChanged={projectedBalance !== currentBalance}
        busy={recordMutation.isPending}
        submitDisabled={
          statusLocked ||
          adjustmentBlocked ||
          loanBlockedByPendingLimit ||
          !online
        }
        onCancel={() => {
          setEntryOpen(false);
          resetEntryForm();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (entryType === "Adjustment") {
            if (parseAdjustmentDelta(adjustmentDelta) == null) {
              setFormError(t("personal.utang.adjustmentDeltaRequired"));
              return;
            }
          } else {
            const parsedAmount = parseMoneyAmountInput(amount);
            if (parsedAmount == null || !(parsedAmount > 0)) {
              setFormError(t("personal.utang.amountRequired"));
              return;
            }
            if (parsedAmount > currentBalance) {
              setFormError(t("personal.utang.amountExceedsBalance"));
              return;
            }
          }
          if (!notes.trim()) {
            setFormError(
              entryType === "Adjustment"
                ? t("personal.utang.adjustmentReasonRequired")
                : t("personal.utang.purposeRequired"),
            );
            return;
          }
          if (loanBlockedByPendingLimit) {
            setFormError(
              t("personal.utang.pendingLimitReached").replace(
                "{name}",
                personName === EM_DASH ? t("personal.utang.person") : personName,
              ),
            );
            return;
          }
          recordMutation.mutate();
        }}
      >
        <div className="personal-utang-finance-sheet__row">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="utang-entry-type">{t("personal.utang.entryType")}</Label>
            <ExitsSelect
              id="utang-entry-type"
              value={entryType}
              options={[
                { value: "Payment", label: t("personal.utang.recordPayment") },
                { value: "Loan", label: t("personal.utang.addAmount") },
                { value: "Adjustment", label: t("personal.utang.adjustBalance") },
              ]}
              onChange={(next) => {
                if (!next) return;
                setEntryType(next);
                setAdjustmentDelta("");
              }}
              testId="utang-entry-type"
              menuLabel={t("personal.utang.entryType")}
            />
          </div>
          {entryType === "Adjustment" ? (
            <div className="flex min-w-0 flex-col gap-1.5">
              {adjustmentSign ? (
                <>
                  <Label htmlFor="utang-entry-delta">
                    {t("personal.utang.adjustmentDelta")}
                  </Label>
                  <div className="exits-currency-field utang-adjust-field" data-sign={adjustmentSign}>
                    <button
                      type="button"
                      className="exits-currency-field__prefix utang-adjust-field__sign"
                      aria-label={t("personal.utang.adjustmentChangeDirection")}
                      title={t("personal.utang.adjustmentChangeDirection")}
                      data-testid="utang-entry-delta-sign"
                      onClick={() => setAdjustmentDelta("")}
                    >
                      {adjustmentSign === "+" ? "+" : "−"}
                    </button>
                    <input
                      ref={adjustmentInputRef}
                      id="utang-entry-delta"
                      data-testid="utang-entry-delta"
                      className="exits-currency-field__input"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0.00"
                      value={adjustmentDelta.slice(1)}
                      onChange={(e) =>
                        setAdjustmentDelta(
                          adjustmentSign + normalizeMoneyAmountTyping(e.target.value.replace(/[+-]/g, "")),
                        )
                      }
                      onBlur={() => {
                        const parsed = parseMoneyAmountInput(adjustmentDelta.slice(1));
                        if (parsed != null && parsed > 0) {
                          setAdjustmentDelta(adjustmentSign + formatMoneyAmountInput(parsed));
                        }
                      }}
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <span id="utang-entry-delta-label" className="exits-type-label">
                    {t("personal.utang.adjustmentDelta")}
                  </span>
                  <div
                    className="personal-utang-finance-sheet__adjust-actions"
                    role="group"
                    aria-labelledby="utang-entry-delta-label"
                  >
                    {(["+", "-"] as const).map((sign) => (
                      <Button
                        key={sign}
                        type="button"
                        variant="outline"
                        tone={sign === "+" ? "success" : "danger"}
                        shape="auto"
                        size="md"
                        className="w-full min-w-0"
                        data-testid={sign === "+" ? "utang-entry-delta-add" : "utang-entry-delta-minus"}
                        onClick={() => {
                          setAdjustmentDelta(sign);
                          requestAnimationFrame(() => adjustmentInputRef.current?.focus());
                        }}
                      >
                        {sign === "+" ? (
                          <Plus className="size-4 shrink-0" aria-hidden />
                        ) : (
                          <Minus className="size-4 shrink-0" aria-hidden />
                        )}
                        {t(sign === "+" ? "personal.utang.adjustmentAdd" : "personal.utang.adjustmentMinus")}
                      </Button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <ExitsLargeCurrencyInput
              id="utang-entry-amount"
              label={t("personal.utang.amount")}
              labelRequired
              shape="auto"
              testId="utang-entry-amount"
              autoComplete="off"
              inputMode="decimal"
              value={amount}
              onChange={(event) => {
                const normalized = normalizeMoneyAmountTyping(event.target.value);
                const parsed = parseMoneyAmountInput(normalized);
                if (parsed != null && parsed > currentBalance) {
                  setFormError(t("personal.utang.amountExceedsBalance"));
                  return;
                }
                setAmount(normalized);
                setFormError((error) =>
                  error === t("personal.utang.amountExceedsBalance") ? null : error,
                );
              }}
              onFocus={() => {
                if ((parseMoneyAmountInput(amount) ?? 0) === 0) {
                  setAmount("");
                }
              }}
              onBlur={() => {
                const parsed = parseMoneyAmountInput(amount);
                setAmount(formatMoneyAmountInput(parsed && parsed > 0 ? parsed : 0));
              }}
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="utang-entry-notes" required>
            {entryType === "Adjustment"
              ? t("personal.utang.adjustmentReason")
              : t("personal.utang.purpose")}
          </Label>
          {entryType === "Adjustment" ? (
            <span className="text-[length:var(--exits-text-xs)] font-normal text-muted-foreground">
              {t("personal.utang.adjustmentReasonHelp")}
            </span>
          ) : null}
          <Textarea
            id="utang-entry-notes"
            data-testid="utang-entry-notes"
            shape="soft"
            value={notes}
            maxLength={UTANG_NOTES_MAX_LENGTH}
            required
            aria-required="true"
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        {adjustmentBlocked ? (
          <OfflineNotice
            message={t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalUtangAdjustment))}
          />
        ) : null}
        {!online && !adjustmentBlocked ? (
          <OfflineNotice message={t("offline.requiredPersonalUtangRecord")} />
        ) : null}
        {shared && online && isLedgerOwner ? (
          <Notice tone="info" testId="utang-entry-confirm-hint">
            {t("personal.utang.sharedEntryHint").replace("{name}", personName)}
          </Notice>
        ) : null}
        {formError ? (
          <Notice tone="danger" testId="utang-entry-error">
            {formError}
          </Notice>
        ) : null}
      </PersonalUtangUpdateBalanceSheet>
      ) : null}

      {counterpartyContactId ? (
        <PersonalUtangRecordSheet
          open={recordSheetOpen}
          onOpenChange={setRecordSheetOpen}
          direction={recordSheetDirection}
          contactId={counterpartyContactId}
          lockContact
          testId="utang-detail-record"
          onSuccess={(result) => {
            void navigate(`/personal/utang/relationships/${result.id}`);
          }}
        />
      ) : null}

        </>
      }
    />
  );
}

