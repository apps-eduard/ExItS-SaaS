import type {
  PersonalContactDto,
  PersonalDebtRelationshipSummaryDto,
  PersonalUtangEntryDto,
} from "@/api/platform/personal-utang-client";
import type { PersonalLocalStoreHandle } from "@/features/personal/local-store/personal-local-store";

/** Web has no Personal LocalStore; see personal-local-store.ts. Reads are empty, writes no-op. */

export type PersonalOrigin = "Server" | "Local";

export type CachedPersonalContact = PersonalContactDto & {
  origin: PersonalOrigin;
  /** Null until the queued contact has synced and the server id is known. */
  serverId: string | null;
};

export type CachedPersonalRelationship = PersonalDebtRelationshipSummaryDto & {
  origin: PersonalOrigin;
  serverId: string | null;
};

export type CachedPersonalEntry = PersonalUtangEntryDto & {
  origin: PersonalOrigin;
  serverId: string | null;
};

type Perspective = "Lent" | "Borrowed";

export const cachePersonalUserIdentityId: (
  db: PersonalLocalStoreHandle,
  userIdentityId: string,
) => Promise<void> = async () => {};

export const cachePersonalContacts: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  contacts: ReadonlyArray<PersonalContactDto>,
) => Promise<void> = async () => {};

export const listCachedPersonalContacts: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
) => Promise<CachedPersonalContact[]> = async () => [];

export const cachePersonalRelationships: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  perspective: Perspective,
  relationships: ReadonlyArray<PersonalDebtRelationshipSummaryDto>,
) => Promise<void> = async () => {};

export const cachePersonalRelationship: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  perspective: Perspective,
  relationship: PersonalDebtRelationshipSummaryDto,
) => Promise<void> = async () => {};

export const listCachedPersonalRelationships: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  perspective: Perspective,
) => Promise<CachedPersonalRelationship[]> = async () => [];

export const getCachedPersonalRelationship: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  relationshipId: string,
) => Promise<CachedPersonalRelationship | null> = async () => null;

export const cachePersonalEntries: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  entries: ReadonlyArray<PersonalUtangEntryDto>,
) => Promise<void> = async () => {};

export const listCachedPersonalEntries: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  relationshipId: string,
) => Promise<CachedPersonalEntry[]> = async () => [];
