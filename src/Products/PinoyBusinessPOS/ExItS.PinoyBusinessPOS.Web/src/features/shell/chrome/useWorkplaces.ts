import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildOrganizationDestinations, type WorkspaceDestination } from "@/workspace/workspace-destinations";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

/**
 * Where this person may work in the current business: Manage, and Operations or Selling for each branch.
 * The same permission rules and the same binding as the "Choose workspace" page. Nothing is decided here.
 */
export function useWorkplaces() {
  const navigate = useNavigate();
  const { boundWorkspace, workspaces, sessionGrant, grantByOrganizationId, ensureOrganizationGrantHint, bindDestination } =
    useWorkspace();
  const [moving, setMoving] = useState(false);
  const organizationId = boundWorkspace?.organizationId ?? null;

  const places = useMemo(() => {
    const workspace = workspaces?.find((item) => item.organizationId === organizationId);
    if (!workspace || !organizationId) return [];
    const grant = grantByOrganizationId?.get(organizationId) ?? sessionGrant;
    return buildOrganizationDestinations({ workspace, grant });
  }, [grantByOrganizationId, organizationId, sessionGrant, workspaces]);

  const isHere = useCallback(
    (place: WorkspaceDestination) =>
      place.experience === (boundWorkspace?.experience ?? "operations") &&
      (place.branchId ?? null) === (boundWorkspace?.branchId ?? null),
    [boundWorkspace?.branchId, boundWorkspace?.experience],
  );

  /** Ask for the permissions of this business once, if the app has not done so yet. */
  const refresh = useCallback(() => {
    if (organizationId && !grantByOrganizationId?.get(organizationId)) {
      void ensureOrganizationGrantHint?.(organizationId);
    }
  }, [ensureOrganizationGrantHint, grantByOrganizationId, organizationId]);

  const go = useCallback(
    async (place: WorkspaceDestination) => {
      if (moving) return;
      setMoving(true);
      const ok = await bindDestination(place);
      setMoving(false);
      // When it is refused (an open shift, for example), that page explains why and what to do.
      navigate(ok ? place.route : "/workspace", { replace: true });
    },
    [bindDestination, moving, navigate],
  );

  return { places, isHere, refresh, go, moving };
}
