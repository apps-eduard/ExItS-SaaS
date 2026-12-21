type PendingOutgoingEntryLike = {
  status?: string;
  entryType?: string;
  canCancel?: boolean;
  canConfirm?: boolean;
};

/** Outgoing Loan proposals waiting for the counterparty (matches anti-spam gate). */
export function countPendingOutgoingLoanProposals(
  history: ReadonlyArray<PendingOutgoingEntryLike>,
): number {
  return history.reduce((count, entry) => {
    const pendingOutgoing =
      entry.status === "Pending" &&
      entry.entryType === "Loan" &&
      Boolean(entry.canCancel) &&
      !entry.canConfirm;
    return count + (pendingOutgoing ? 1 : 0);
  }, 0);
}

export const PERSONAL_UTANG_MAX_PENDING_OUTGOING = 3;