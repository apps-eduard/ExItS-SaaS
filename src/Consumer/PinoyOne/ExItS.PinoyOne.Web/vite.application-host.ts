import type { ClientRequest, IncomingMessage } from "node:http";

/**
 * Stage B3 isolated application hosts for local development (A2-D10).
 * Comma-separated host names (no ports), e.g. `consumer.localhost,business.localhost`.
 * Must match the APIs' `ExItSApplicationHosts` configuration. Unset keeps legacy combined-client behaviour.
 */
export const ISOLATED_APP_HOSTS_ENV = "EXITS_ISOLATED_APP_HOSTS";

const HOST_NAME = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/;

export function resolveIsolatedAppHosts(raw = process.env[ISOLATED_APP_HOSTS_ENV]): string[] {
  const hosts = (raw ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value.length > 0);

  for (const host of hosts) {
    if (!HOST_NAME.test(host) || !host.endsWith(".localhost")) {
      throw new Error(
        `${ISOLATED_APP_HOSTS_ENV} entries must be *.localhost host names without scheme or port. Received '${host}'.`,
      );
    }
  }

  return [...new Set(hosts)];
}

export function requestHostName(hostHeader: string | undefined): string | undefined {
  if (!hostHeader) {
    return undefined;
  }

  const name = hostHeader.trim().toLowerCase().replace(/:\d+$/, "");
  return name.length > 0 ? name : undefined;
}

/**
 * The proxy otherwise rewrites Host to the API origin (changeOrigin). Isolated application hosts keep the
 * browser host so the API serves the matching application; legacy hosts are unchanged.
 */
export function preserveIsolatedApplicationHost(hosts: readonly string[]) {
  const allowed = new Set(hosts);
  return (proxyReq: ClientRequest, req: IncomingMessage): void => {
    const name = requestHostName(req.headers.host);
    if (name && allowed.has(name)) {
      proxyReq.setHeader("host", name);
    }
  };
}
