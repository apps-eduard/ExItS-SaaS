/**
 * Canonical Personal Home route (approved Home V3).
 * Login, shell Home, and Personal nav land here.
 */
export const PERSONAL_HOME_HREF = "/personal/home";

/** True when the path is the Personal Home screen (not nested personal pages). */
export function isPersonalHomePath(pathname: string): boolean {
  return pathname === PERSONAL_HOME_HREF || pathname === "/personal";
}
