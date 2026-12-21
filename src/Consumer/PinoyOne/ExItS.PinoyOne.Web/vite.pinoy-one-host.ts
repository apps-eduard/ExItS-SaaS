import { resolveIsolatedAppHosts } from "./vite.application-host";

/** Pinoy One Web local development identity (B4). Business runs separately on 2031. */
export const PINOY_ONE_DEV_HOST = "one.exits.localhost";
export const PINOY_ONE_DEV_PORT = 2130;
export const PINOY_ONE_PREVIEW_PORT = 4130;

/**
 * Hosts the dev/preview server answers. `EXITS_ISOLATED_APP_HOSTS` (B3) adds the hosts that the APIs
 * bind to applications; the proxies then keep that Host so the APIs issue Consumer-bound sessions.
 */
export function resolvePinoyOneAllowedHosts(
  isolatedHosts: readonly string[] = resolveIsolatedAppHosts(),
  publicHost = process.env.PINOY_ONE_DEV_PUBLIC_HOST,
): string[] {
  const hosts = ["127.0.0.1", "localhost", PINOY_ONE_DEV_HOST, ...isolatedHosts];
  const extra = publicHost?.trim();
  if (extra) {
    hosts.push(extra);
  }
  return [...new Set(hosts)];
}
