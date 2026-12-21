import type {
  PersonalContactDto,
  PersonalDebtRelationshipSummaryDto,
} from "@/api/platform/personal-utang-client";
import type { CachedPersonalContact, CachedPersonalRelationship } from "@/features/personal/local-store/personal-utang-cache";
import { isSharedRelationship } from "@/features/personal/utang/utang-workspace";

export type UtangRecordDirection = "lent" | "borrowed";
export type UtangRecordListMode = "lent" | "owe";

export const UTANG_RECORD_NOTES_MAX_LENGTH = 512;

export function utangRecordListModeToDirection(mode: UtangRecordListMode): UtangRecordDirection {
  return mode === "owe" ? "borrowed" : "lent";
}

export function utangRecordDirectionToListMode(direction: UtangRecordDirection): UtangRecordListMode {
  return direction === "borrowed" ? "owe" : "lent";
}

export function contactLooksLinked(
  contacts: ReadonlyArray<PersonalContactDto | CachedPersonalContact>,
  contactId: string,
): boolean {
  const linked = contacts.find((c) => c.id === contactId)?.linkedUserIdentityId?.trim();
  return Boolean(linked);
}

export function findSharedRelationshipForContact(
  rows: ReadonlyArray<
    Pick<
      PersonalDebtRelationshipSummaryDto | CachedPersonalRelationship,
      | "id"
      | "isSharedLedger"
      | "isPrivate"
      | "isLedgerOwner"
      | "debtorContactId"
      | "creditorContactId"
      | "debtorUserIdentityId"
      | "creditorUserIdentityId"
    >
  >,
  contacts: ReadonlyArray<PersonalContactDto | CachedPersonalContact>,
  contactId: string,
  direction: UtangRecordDirection,
  options?: { ownedOnly?: boolean; sharedWithMeOnly?: boolean },
): { id: string } | null {
  if (!contactId) {
    return null;
  }
  const listMode: UtangRecordListMode = utangRecordDirectionToListMode(direction);
  const linkedId =
    contacts.find((c) => c.id === contactId)?.linkedUserIdentityId?.trim() || null;
  const match = rows.find((row) => {
    if (!isSharedRelationship(row)) {
      return false;
    }
    if (options?.ownedOnly && row.isLedgerOwner === false) {
      return false;
    }
    if (options?.sharedWithMeOnly && row.isLedgerOwner !== false) {
      return false;
    }
    if (listMode === "lent") {
      return (
        row.debtorContactId === contactId ||
        (linkedId != null && row.debtorUserIdentityId === linkedId)
      );
    }
    return (
      row.creditorContactId === contactId ||
      (linkedId != null && row.creditorUserIdentityId === linkedId)
    );
  });
  return match ? { id: match.id } : null;
}