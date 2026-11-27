import type {
  PersonalContactDto,
  PersonalDebtRelationshipSummaryDto,
} from "@/api/platform/personal-utang-client";
import { formatDueLabel } from "@/api/platform/personal-utang-client";

export function isSharedRelationship(
  row: Pick<PersonalDebtRelationshipSummaryDto, "isSharedLedger" | "isPrivate">,
): boolean {
  if (row.isSharedLedger === true) return true;
  if (row.isPrivate === true) return false;
  return false;
}

export type UtangPerspective = "lent" | "owe";

/** `split` groups every account I lent | I owe; `ledgers` groups My Record | Shared with Me. */
export type UtangAccountSegment = "all" | "split" | "ledgers" | "lent" | "owe" | "mine" | "shared";

export type UtangAccountRow = {
  relationshipId: string;
  perspective: UtangPerspective;
  displayName: string;
  currentBalance: number;
  dueDateUtc: string | null;
  updatedAtUtc: string;
  isSharedLedger: boolean;
  isLedgerOwner: boolean;
  status: string;
  dueKind: "none" | "overdue" | "dueSoon" | "upcoming";
};

export type UtangAttentionItem = {
  key: string;
  kind: "pendingConfirmation" | "overdue" | "dueSoon";
  count: number;
  /** Optional person name for single overdue/due-soon rows */
  displayName?: string;
  /** Real due date from the relationship when a single-account row is shown */
  dueDateUtc?: string | null;
  href: string;
};

const EM_DASH = "\u2014";

/**
 * Resolve the counterparty display name for a debt relationship.
 * Local contacts use contact ids; shared/linked ledgers often only set the
 * counterparty user identity — match via contact.linkedUserIdentityId.
 */
export function resolveRelationshipContactName(
  contacts: ReadonlyArray<
    Pick<PersonalContactDto, "id" | "displayName" | "linkedUserIdentityId">
  >,
  relationship: PersonalDebtRelationshipSummaryDto,
): string {
  const borrowed = relationship.perspective === "Borrowed";
  const contactId = borrowed ? relationship.creditorContactId : relationship.debtorContactId;
  if (contactId) {
    const byId = contacts.find((c) => c.id === contactId)?.displayName?.trim();
    if (byId) return byId;
  }

  const counterpartyUserId = borrowed
    ? relationship.creditorUserIdentityId
    : relationship.debtorUserIdentityId;
  if (counterpartyUserId) {
    const byLinked = contacts.find(
      (c) => c.linkedUserIdentityId === counterpartyUserId,
    )?.displayName?.trim();
    if (byLinked) return byLinked;
  }

  return EM_DASH;
}

export function toUtangAccountRow(
  relationship: PersonalDebtRelationshipSummaryDto,
  contacts: ReadonlyArray<
    Pick<PersonalContactDto, "id" | "displayName" | "linkedUserIdentityId">
  >,
  now = new Date(),
): UtangAccountRow {
  const perspective: UtangPerspective =
    relationship.perspective === "Borrowed" ? "owe" : "lent";
  const due = formatDueLabel(relationship.dueDateUtc, now);
  return {
    relationshipId: relationship.id,
    perspective,
    displayName: resolveRelationshipContactName(contacts, relationship),
    currentBalance: relationship.currentBalance,
    dueDateUtc: relationship.dueDateUtc ?? null,
    updatedAtUtc: relationship.updatedAtUtc,
    isSharedLedger: Boolean(relationship.isSharedLedger),
    isLedgerOwner: relationship.isLedgerOwner !== false,
    status: relationship.status,
    dueKind: due.kind,
  };
}

export function mergeUtangAccounts(
  lent: PersonalDebtRelationshipSummaryDto[],
  borrowed: PersonalDebtRelationshipSummaryDto[],
  contacts: ReadonlyArray<
    Pick<PersonalContactDto, "id" | "displayName" | "linkedUserIdentityId">
  >,
  now = new Date(),
): UtangAccountRow[] {
  const byId = new Map<string, UtangAccountRow>();
  for (const row of lent) {
    byId.set(row.id, toUtangAccountRow(row, contacts, now));
  }
  for (const row of borrowed) {
    byId.set(row.id, toUtangAccountRow(row, contacts, now));
  }
  return [...byId.values()];
}

/** Active financial relationships: non-zero balance or with a due date still tracked. */
export function isActiveUtangAccount(row: UtangAccountRow): boolean {
  if (row.status.toLowerCase() !== "active") {
    return false;
  }
  return row.currentBalance > 0 || Boolean(row.dueDateUtc);
}

export function filterUtangAccounts(
  rows: UtangAccountRow[],
  segment: UtangAccountSegment,
  search: string,
): UtangAccountRow[] {
  const q = search.trim().toLowerCase();
  return rows.filter((row) => {
    if (segment === "lent" && row.perspective !== "lent") return false;
    if (segment === "owe" && row.perspective !== "owe") return false;
    if (segment === "mine" && row.isLedgerOwner === false) return false;
    if (segment === "shared" && row.isLedgerOwner !== false) return false;
    if (q && !row.displayName.toLowerCase().includes(q)) return false;
    return true;
  });
}

/**
 * Sort: overdue → due soon → upcoming due → recently updated → name.
 * Pending confirmation is surfaced as a separate attention section (count-only from dashboard).
 */
export function sortUtangAccounts(rows: UtangAccountRow[]): UtangAccountRow[] {
  const dueRank = (kind: UtangAccountRow["dueKind"]): number => {
    switch (kind) {
      case "overdue":
        return 0;
      case "dueSoon":
        return 1;
      case "upcoming":
        return 2;
      default:
        return 3;
    }
  };

  return [...rows].sort((a, b) => {
    const dueDiff = dueRank(a.dueKind) - dueRank(b.dueKind);
    if (dueDiff !== 0) return dueDiff;
    const aTime = Date.parse(a.updatedAtUtc) || 0;
    const bTime = Date.parse(b.updatedAtUtc) || 0;
    if (bTime !== aTime) return bTime - aTime;
    return a.displayName.localeCompare(b.displayName);
  });
}

export function buildHomeAttentionItems(input: {
  pendingConfirmationCount: number;
  accounts: UtangAccountRow[];
}): UtangAttentionItem[] {
  const items: UtangAttentionItem[] = [];
  if (input.pendingConfirmationCount > 0) {
    items.push({
      key: "pending",
      kind: "pendingConfirmation",
      count: input.pendingConfirmationCount,
      href: "/personal/utang",
    });
  }

  const overdue = input.accounts.filter((a) => a.dueKind === "overdue");
  if (overdue.length === 1) {
    items.push({
      key: `overdue-${overdue[0].relationshipId}`,
      kind: "overdue",
      count: 1,
      displayName: overdue[0].displayName,
      dueDateUtc: overdue[0].dueDateUtc,
      href: `/personal/utang/relationships/${overdue[0].relationshipId}`,
    });
  } else if (overdue.length > 1) {
    items.push({
      key: "overdue",
      kind: "overdue",
      count: overdue.length,
      href: "/personal/utang?segment=all",
    });
  }

  if (items.length >= 3) {
    return items.slice(0, 3);
  }

  const dueSoon = input.accounts.filter((a) => a.dueKind === "dueSoon");
  if (dueSoon.length === 1) {
    items.push({
      key: `dueSoon-${dueSoon[0].relationshipId}`,
      kind: "dueSoon",
      count: 1,
      displayName: dueSoon[0].displayName,
      dueDateUtc: dueSoon[0].dueDateUtc,
      href: `/personal/utang/relationships/${dueSoon[0].relationshipId}`,
    });
  } else if (dueSoon.length > 1) {
    items.push({
      key: "dueSoon",
      kind: "dueSoon",
      count: dueSoon.length,
      href: "/personal/utang",
    });
  }

  return items.slice(0, 3);
}

export function countSegment(rows: UtangAccountRow[], segment: UtangAccountSegment): number {
  return filterUtangAccounts(rows, segment, "").length;
}
