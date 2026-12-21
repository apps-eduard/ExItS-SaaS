import { isWarehouseBranch } from "@/features/branches/branch-type";
import type { BoundWorkspace } from "@/workspace/types";
import { workingExperienceRoute } from "@/workspace/working-experience";

/** Application entry. The boot navigator resolves the workspace from here. */
export const BUSINESS_ENTRY_HREF = "/";

/**
 * Top-bar Home destination:
 * - no bound workspace → application entry
 * - warehouse branch → `/warehouse`
 * - otherwise → working-experience home (`/org`, `/role/manager`, `/sell`, …)
 */
export function shellHomeHref(boundWorkspace: BoundWorkspace | null | undefined): string {
  if (!boundWorkspace) {
    return BUSINESS_ENTRY_HREF;
  }

  if (isWarehouseBranch(boundWorkspace.branchType)) {
    return "/warehouse";
  }

  return workingExperienceRoute(boundWorkspace.experience);
}
