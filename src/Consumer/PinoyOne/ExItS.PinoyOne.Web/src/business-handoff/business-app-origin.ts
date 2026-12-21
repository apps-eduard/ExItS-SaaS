/** Development default. Production origins come from VITE_PINOY_BUSINESS_ORIGIN at build time. */
export const DEFAULT_BUSINESS_APP_ORIGIN = "http://pos.exits.localhost:2031";

/**
 * Returns a scheme + host (+ port) origin without a path, or null when the value is not one.
 * Consumer never hands a session to an arbitrary URL.
 */
export function normalizeBusinessAppOrigin(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value) {
    return null;
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  if (url.username || url.password || url.search || url.hash) {
    return null;
  }
  if (url.pathname !== "/" && url.pathname !== "") {
    return null;
  }
  return url.origin;
}

export function resolveBusinessAppOrigin(
  configured: string | undefined = import.meta.env.VITE_PINOY_BUSINESS_ORIGIN,
): string {
  return normalizeBusinessAppOrigin(configured) ?? DEFAULT_BUSINESS_APP_ORIGIN;
}

function safeBusinessPath(path: string): string {
  const value = path.trim();
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://")
  ) {
    return "/";
  }
  return value;
}

export function businessAppUrl(path: string, origin: string = resolveBusinessAppOrigin()): string {
  return `${origin}${safeBusinessPath(path)}`;
}

/** Business host page that redeems a one-time web handoff ticket. */
export function businessSessionEstablishUrl(
  ticket: string,
  origin: string = resolveBusinessAppOrigin(),
): string {
  return businessAppUrl(`/session/establish?ticket=${encodeURIComponent(ticket)}`, origin);
}

type BusinessNavigator = (url: string) => void;

const assignLocation: BusinessNavigator = (url) => {
  window.location.assign(url);
};

let businessNavigator: BusinessNavigator = assignLocation;

/** Leaves Pinoy One for a Business URL. Nothing about the Consumer session is carried along. */
export function navigateToBusinessUrl(url: string): void {
  businessNavigator(url);
}

/** @internal Test seam: cross-origin navigation cannot run under jsdom. */
export function setBusinessNavigatorForTests(navigator: BusinessNavigator | null): void {
  businessNavigator = navigator ?? assignLocation;
}

/** Organization staff sign in on Business with their generated staff login. */
export function businessStaffSignInUrl(
  staffLogin: string | null | undefined,
  origin: string = resolveBusinessAppOrigin(),
): string {
  const login = staffLogin?.trim();
  return businessAppUrl(
    login ? `/sign-in?login=${encodeURIComponent(login)}` : "/sign-in",
    origin,
  );
}
