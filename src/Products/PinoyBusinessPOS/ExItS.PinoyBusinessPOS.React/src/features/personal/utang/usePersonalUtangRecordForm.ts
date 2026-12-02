import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPersonalDebtRelationship,
  getPersonalDebtRelationship,
  getPersonalMe,
  listBorrowedRelationships,
  listLentRelationships,
  listPersonalContacts,
  listPersonalUtangHistory,
  recordPersonalUtangEntry,
  type PersonalDebtRelationshipSummaryDto,
} from "@/api/platform/personal-utang-client";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { mapPersonalUtangMutationError } from "@/features/personal/utang/personal-utang-mutation-errors";
import {
  contactLooksLinked,
  findSharedRelationshipForContact,
  UTANG_RECORD_NOTES_MAX_LENGTH,
  type UtangRecordDirection,
  utangRecordDirectionToListMode,
} from "@/features/personal/utang/utang-record-workspace";
import {
  countPendingOutgoingLoanProposals,
  PERSONAL_UTANG_MAX_PENDING_OUTGOING,
} from "@/features/personal/utang/utang-pending-proposals";
import { useI18n } from "@/i18n/I18nProvider";
import { createSecureMutationId } from "@/lib/secure-mutation-id";
import {
  formatMoneyAmountInput,
  normalizeMoneyAmountTyping,
  parseMoneyAmountInput,
} from "@/lib/money-input";
import {
  isNotFoundStatus,
  resolveAmbiguousMutationOutcome,
} from "@/runtime/ambiguous-mutation-outcome";
import { formatApiDateOnly, localCalendarToday } from "@/lib/local-date";

export type PersonalUtangRecordSuccess = {
  kind: "created" | "entry";
  id: string;
  shareOutcome?: string | null;
};

export type UsePersonalUtangRecordFormOptions = {
  open: boolean;
  direction: UtangRecordDirection;
  contactId: string;
  relatedSummaries?: ReadonlyArray<PersonalDebtRelationshipSummaryDto>;
  onSuccess?: (result: PersonalUtangRecordSuccess) => void;
};

export function usePersonalUtangRecordForm({
  open,
  direction,
  contactId,
  relatedSummaries,
  onSuccess,
}: UsePersonalUtangRecordFormOptions) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const online = useBrowserOnline();
  const [amount, setAmount] = useState(() => formatMoneyAmountInput(0));
  const [transactionDate, setTransactionDate] = useState<Date | null>(() => localCalendarToday());
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [shareWithCounterparty, setShareWithCounterparty] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusLocked, setStatusLocked] = useState(false);
  const pendingRelationshipIdRef = useRef<string | null>(null);
  const pendingInitialLoanEntryIdRef = useRef<string | null>(null);

  const contactsQuery = useQuery({
    queryKey: ["personal", "utang", "contacts"],
    queryFn: ({ signal }) => listPersonalContacts(signal),
    enabled: online && open,
  });

  const listMode = utangRecordDirectionToListMode(direction);
  const listQuery = useQuery({
    queryKey: ["personal", "utang", listMode],
    queryFn: ({ signal }) =>
      listMode === "lent" ? listLentRelationships(signal) : listBorrowedRelationships(signal),
    enabled: online && open,
  });

  const oppositeMode = listMode === "lent" ? "owe" : "lent";
  const oppositeListQuery = useQuery({
    queryKey: ["personal", "utang", oppositeMode],
    queryFn: ({ signal }) =>
      oppositeMode === "lent" ? listLentRelationships(signal) : listBorrowedRelationships(signal),
    enabled: online && open,
  });

  const contacts = contactsQuery.data ?? [];
  const rows = relatedSummaries ?? listQuery.data ?? [];
  const selectedContact = contactId ? contacts.find((c) => c.id === contactId) : undefined;
  const selectedName = selectedContact?.displayName ?? t("personal.utang.person");
  const selectedLinked = contactId ? contactLooksLinked(contacts, contactId) : false;

  const existingSharedOwnedByMe = useMemo(
    () =>
      selectedLinked && contactId
        ? findSharedRelationshipForContact(rows, contacts, contactId, direction, { ownedOnly: true })
        : null,
    [contactId, contacts, direction, rows, selectedLinked],
  );

  const existingSharedWithMe = useMemo(
    () =>
      selectedLinked && contactId
        ? findSharedRelationshipForContact(rows, contacts, contactId, direction, {
            sharedWithMeOnly: true,
          }) ??
          findSharedRelationshipForContact(
            oppositeListQuery.data ?? [],
            contacts,
            contactId,
            direction === "lent" ? "borrowed" : "lent",
            { sharedWithMeOnly: true },
          )
        : null,
    [contactId, contacts, direction, oppositeListQuery.data, rows, selectedLinked],
  );

  const ownedActiveForDirection = useMemo(() => {
    if (!contactId) {
      return undefined;
    }
    const linkedId = selectedContact?.linkedUserIdentityId?.trim() || null;
    return rows.find((rel) => {
      if (rel.status?.toLowerCase() !== "active" || rel.isLedgerOwner === false) {
        return false;
      }
      const perspective = rel.perspective?.toLowerCase();
      const matchesDirection =
        direction === "lent" ? perspective === "lent" : perspective === "borrowed";
      if (!matchesDirection) {
        return false;
      }
      return (
        rel.creditorContactId === contactId ||
        rel.debtorContactId === contactId ||
        (linkedId != null &&
          (rel.creditorUserIdentityId === linkedId || rel.debtorUserIdentityId === linkedId))
      );
    });
  }, [contactId, direction, rows, selectedContact?.linkedUserIdentityId]);

  const sharedHistoryQuery = useQuery({
    queryKey: ["personal", "utang", "history", existingSharedOwnedByMe?.id ?? ""],
    enabled: Boolean(existingSharedOwnedByMe?.id) && online && open && selectedLinked,
    queryFn: ({ signal }) => listPersonalUtangHistory(existingSharedOwnedByMe!.id, signal),
  });

  const pendingOutgoingCount = useMemo(
    () =>
      selectedLinked && existingSharedOwnedByMe
        ? countPendingOutgoingLoanProposals(sharedHistoryQuery.data ?? [])
        : 0,
    [existingSharedOwnedByMe, selectedLinked, sharedHistoryQuery.data],
  );
  const pendingAtLimit = pendingOutgoingCount >= PERSONAL_UTANG_MAX_PENDING_OUTGOING;
  const willShare = Boolean(selectedLinked && shareWithCounterparty);
  const sharePendingBlocked = willShare && Boolean(existingSharedOwnedByMe) && pendingAtLimit;

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!online) {
        throw new Error("online-required");
      }
      if (statusLocked) {
        throw new Error("status-locked");
      }
      if (!contactId) {
        throw new Error("missing-contact");
      }
      const parsed = parseMoneyAmountInput(amount);
      if (parsed == null || !(parsed > 0)) {
        throw new Error("amount");
      }
      const purpose = notes.trim();
      if (!purpose) {
        throw new Error("purpose");
      }

      const matchingOwned = ownedActiveForDirection;
      if (matchingOwned) {
        await recordPersonalUtangEntry(matchingOwned.id, {
          entryType: "Loan",
          amount: parsed,
          notes: purpose,
          expectedVersion: matchingOwned.version,
          transactionDate: transactionDate ? formatApiDateOnly(transactionDate) : null,
        });
        return { kind: "entry" as const, id: matchingOwned.id, shareOutcome: null };
      }

      const me = await getPersonalMe();
      if (!pendingRelationshipIdRef.current) {
        const generated = createSecureMutationId();
        if (!generated.ok) {
          throw new Error("id-unavailable");
        }
        pendingRelationshipIdRef.current = generated.id;
      }
      if (!pendingInitialLoanEntryIdRef.current) {
        const generated = createSecureMutationId();
        if (!generated.ok) {
          throw new Error("id-unavailable");
        }
        pendingInitialLoanEntryIdRef.current = generated.id;
      }

      const share = Boolean(selectedLinked && shareWithCounterparty);
      const body =
        direction === "lent"
          ? {
              relationshipId: pendingRelationshipIdRef.current,
              initialLoanEntryId: pendingInitialLoanEntryIdRef.current,
              creditorUserIdentityId: me.userIdentityId,
              creditorContactId: null,
              debtorUserIdentityId: null,
              debtorContactId: contactId,
              currencyCode: "PHP",
              dueDateUtc: dueDate ? dueDate.toISOString() : null,
              transactionDate: transactionDate ? formatApiDateOnly(transactionDate) : null,
              initialLoanAmount: parsed,
              initialLoanNotes: purpose,
              shareWithCounterparty: share,
            }
          : {
              relationshipId: pendingRelationshipIdRef.current,
              initialLoanEntryId: pendingInitialLoanEntryIdRef.current,
              creditorUserIdentityId: null,
              creditorContactId: contactId,
              debtorUserIdentityId: me.userIdentityId,
              debtorContactId: null,
              currencyCode: "PHP",
              dueDateUtc: dueDate ? dueDate.toISOString() : null,
              transactionDate: transactionDate ? formatApiDateOnly(transactionDate) : null,
              initialLoanAmount: parsed,
              initialLoanNotes: purpose,
              shareWithCounterparty: share,
            };

      try {
        const created = await createPersonalDebtRelationship(body);
        return { kind: "created" as const, id: created.id, shareOutcome: created.shareOutcome ?? null };
      } catch (error) {
        const relationshipId = pendingRelationshipIdRef.current;
        if (!relationshipId) {
          throw error;
        }
        const outcome = await resolveAmbiguousMutationOutcome({
          error,
          lookup: () => getPersonalDebtRelationship(relationshipId),
        });
        if (outcome.kind === "confirmed") {
          return {
            kind: "created" as const,
            id: outcome.value.id,
            shareOutcome: outcome.value.shareOutcome ?? null,
          };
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
    onSuccess: async (result) => {
      pendingRelationshipIdRef.current = null;
      pendingInitialLoanEntryIdRef.current = null;
      setStatusLocked(false);
      setAmount(formatMoneyAmountInput(0));
      setTransactionDate(localCalendarToday());
      setDueDate(null);
      setNotes("");
      setShareWithCounterparty(false);
      setFormError(null);
      if (result.shareOutcome === "PrivateNotReceiving") {
        setFormError(t("personal.utang.savedPrivatelyNotReceiving"));
      }
      await queryClient.invalidateQueries({ queryKey: ["personal", "utang"] });
      await queryClient.invalidateQueries({ queryKey: ["personal", "dashboard"] });
      onSuccess?.(result);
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
      if (error instanceof Error && error.message === "purpose") {
        setFormError(t("personal.utang.purposeRequired"));
        return;
      }
      if (error instanceof Error && error.message === "amount") {
        setFormError(t("personal.utang.amountRequired"));
        return;
      }
      if (error instanceof Error && error.message === "missing-contact") {
        setFormError(t("personal.utang.personRequired"));
        return;
      }
      if (error instanceof Error && error.message === "status-unknown") {
        setFormError(t("checkout.transactionStatusUnknown"));
        return;
      }
      if (error instanceof Error && error.message === "status-locked") {
        setFormError(t("checkout.transactionStatusUnknown"));
        return;
      }
      setFormError(mapPersonalUtangMutationError(error, selectedName, t));
    },
  });

  function resetForm() {
    setAmount(formatMoneyAmountInput(0));
    setDueDate(null);
    setNotes("");
    setShareWithCounterparty(false);
    setFormError(null);
    setStatusLocked(false);
    pendingRelationshipIdRef.current = null;
    pendingInitialLoanEntryIdRef.current = null;
  }

  function validateBeforeSubmit(): boolean {
    setFormError(null);
    if (!contactId) {
      setFormError(t("personal.utang.personRequired"));
      return false;
    }
    if (!((parseMoneyAmountInput(amount) ?? 0) > 0)) {
      setFormError(t("personal.utang.amountRequired"));
      return false;
    }
    if (!notes.trim()) {
      setFormError(t("personal.utang.purposeRequired"));
      return false;
    }
    if (!transactionDate) {
      setFormError(t("personal.utang.transactionDateRequired"));
      return false;
    }
    if (willShare && existingSharedOwnedByMe && pendingAtLimit) {
      setFormError(
        t("personal.utang.pendingLimitReached").replace("{name}", selectedName),
      );
      return false;
    }
    return true;
  }

  function submit() {
    if (!validateBeforeSubmit() || submitMutation.isPending || sharePendingBlocked || !online) {
      return;
    }
    submitMutation.mutate();
  }

  return {
    amount,
    setAmount,
    normalizeAmountTyping: normalizeMoneyAmountTyping,
    formatMoneyAmountInput,
    parseMoneyAmountInput,
    transactionDate,
    setTransactionDate,
    dueDate,
    setDueDate,
    notes,
    setNotes,
    setShareWithCounterparty,
    shareWithCounterparty,
    formError,
    setFormError,
    contacts,
    contactsLoading: contactsQuery.isPending,
    selectedContact,
    selectedName,
    selectedLinked,
    existingSharedOwnedByMe,
    existingSharedWithMe,
    ownedActiveForDirection,
    willShare,
    sharePendingBlocked,
    pendingAtLimit,
    pendingOutgoingCount,
    online,
    submitting: submitMutation.isPending,
    statusLocked,
    submit,
    resetForm,
    notesMaxLength: UTANG_RECORD_NOTES_MAX_LENGTH,
  };
}