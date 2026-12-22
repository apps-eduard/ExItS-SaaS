import { clearPinoyOneInstallation } from "@/pwa/pwa-ownership";

/**
 * Drop the installed Pinoy One copy and load the current page from the server.
 * Used by Refresh from server so a new version applies even when no update message is showing.
 * Only Pinoy One's own worker and caches are removed; other applications on the origin and
 * Pinoy One's saved preferences are left as they are.
 */
export async function clearInstalledApp(target: Window = window): Promise<void> {
  await clearPinoyOneInstallation(target);
}

export async function reloadAppFromServer(target: Window = window): Promise<void> {
  await clearInstalledApp(target);
  target.location.reload();
}
