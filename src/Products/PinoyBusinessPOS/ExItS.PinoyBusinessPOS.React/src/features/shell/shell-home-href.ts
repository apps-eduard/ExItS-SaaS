import { isWarehouseBranch } from "@/features/branches/branch-type";
import type { BoundWorkspace } from "@/workspace/types";
import { workingExperienceRoute } from "@/workspace/working-experience";

/**
 * Canonical Personal Home route (approved Home V3).
 * Login, shell Home, and Personal nav land here.
 */
export const PERSONAL_HOME_HREF = "/personal/home";

/** True when the path is the Personal Home screen (not nested personal pages). */
export function isPersonalHomePath(pathname: string): boolean {
  return pathname === PERSONAL_HOME_HREF || pathname === "/personal";
}

/**
 * Top-bar Home destination:
 * - no bound workspace → Personal home
 * - warehouse branch → `/warehouse`
 * - otherwise → working-experience home (`/org`, `/role/manager`, `/sell`, …)
 */
export function shellHomeHref(boundWorkspace: BoundWorkspace | null | undefined): string {
  if (!boundWorkspace) {
    return PERSONAL_HOME_HREF;
  }

  if (isWarehouseBranch(boundWorkspace.branchType)) {
    return "/warehouse";
  }

  return workingExperienceRoute(boundWorkspace.experience);
}
