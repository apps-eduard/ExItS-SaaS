import { clearPosOwnedServiceWorkerState } from "@/pwa/pos-owned-service-worker-state";
import { isCheckoutSubmissionInFlight } from "@/pwa/apply-pwa-update";

/**
 * Drop the installed POS app copy and load the current page from the server.
 * Used by Refresh from server so a new version applies even when no update message is showing.
 * Only POS-owned workers and caches are cleared; offline sales data, checkout recovery records
 * and other applications' workers and caches stay.
 */
export async function clearInstalledApp(target: Window = window): Promise<void> {
  await clearPosOwnedServiceWorkerState({
    location: target.location,
    navigator: target.navigator,
    caches: "caches" in target ? target.caches : undefined,
  });
}

/**
 * Returns false without reloading while a checkout request is in flight in this tab: a reload
 * would abort the request and turn a known outcome into an ambiguous one.
 */
export async function reloadAppFromServer(target: Window = window): Promise<boolean> {
  if (isCheckoutSubmissionInFlight()) {
    return false;
  }
  await clearInstalledApp(target);
  target.location.reload();
  return true;
}
