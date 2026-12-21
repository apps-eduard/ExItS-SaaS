/**
 * Pinoy One Web is online-only (PERS-WEB-ONLINE-ONLY-01). It never opens an IndexedDB
 * LocalStore, never queues offline work and never writes a Personal cache on this device.
 *
 * Personal pages keep their cache seams so a future native shell can supply a real store.
 * On the web the store is always absent, so pages read and write through the Platform API only.
 */
export type PersonalLocalStoreHandle = { readonly kind: "personal-local-store" };

export type PersonalOfflineContext = {
  db: PersonalLocalStoreHandle;
  scopeBinding: string;
  userId: string;
};

export function usePersonalOfflineContext(): PersonalOfflineContext | null {
  return null;
}
