import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { sessionAccountClass } from "@/session/account-class";
import { ensureOrganizationSessionProfile } from "@/session/ensure-organization-profile";
import { isAuthenticatedOrColdStartOffline, useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";
import { postLoginRoute } from "@/workspace/workspace-resolver";

/**
 * After auth lands on `/`, route once to a Business shell this account class may open.
 * A Personal owner profile with businesses switches to its Organization profile; Business never
 * routes into Personal (Consumer-owned).
 */
export function WorkspaceBootNavigator() {
  const { status: sessionStatus, session, refreshSession } = useSession();
  const { status, routingPlan, boundWorkspace, workspaces } = useWorkspace();
  const navigate = useNavigate();
  const location = useLocation();
  const organizationSwitchStarted = useRef(false);

  useEffect(() => {
    if (!isAuthenticatedOrColdStartOffline(sessionStatus) || boundWorkspace) {
      return;
    }
    if (status !== "ready" && status !== "access_denied") {
      return;
    }
    // Only boot-route from the post-login landing. Do not steal /settings, 404, etc.
    if (location.pathname !== "/") {
      return;
    }

    const accountClass = sessionAccountClass(session);
    if (accountClass === "Personal" && workspaces.length > 0 && status !== "access_denied") {
      if (organizationSwitchStarted.current) {
        return;
      }
      organizationSwitchStarted.current = true;
      void (async () => {
        const ensured = await ensureOrganizationSessionProfile({ session, refreshSession });
        if (!ensured.ok) {
          organizationSwitchStarted.current = false;
          navigate("/no-business", { replace: true });
        }
      })();
      return;
    }

    const target = postLoginRoute({
      outcome: routingPlan?.outcome ?? "ShowChooser",
      accountClass,
      accessDenied: status === "access_denied",
    });
    if (status !== "access_denied" && (!routingPlan || routingPlan.outcome === "AutoSelect" || routingPlan.outcome === "AutoDestination")) {
      return;
    }
    if (target !== "/") {
      navigate(target, { replace: true });
    }
  }, [
    boundWorkspace,
    location.pathname,
    navigate,
    refreshSession,
    routingPlan,
    session,
    sessionStatus,
    status,
    workspaces.length,
  ]);

  return null;
}
