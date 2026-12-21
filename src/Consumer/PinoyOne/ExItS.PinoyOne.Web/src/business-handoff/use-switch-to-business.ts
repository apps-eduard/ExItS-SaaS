import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { listPersonalProductAffiliations } from "@/api/platform/product-affiliations-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import { useBrowserOnline } from "@/connectivity/browser-online";
import {
  businessSessionEstablishUrl,
  navigateToBusinessUrl,
} from "@/business-handoff/business-app-origin";
import { createBusinessHandoffTicket } from "@/business-handoff/web-handoff-client";
import { useToast } from "@/components/exits/ToastProvider";
import { sessionAccountClass } from "@/session/account-class";
import { useSession } from "@/session/SessionProvider";

export const PERSONAL_BUSINESSES_PATH = "/personal/businesses";

/** Shared with Businesses and Subscriptions so one request serves the shell and the pages. */
const AFFILIATIONS_QUERY_KEY = ["personal", "product-affiliations"] as const;

export { setBusinessNavigatorForTests } from "@/business-handoff/business-app-origin";

function handoffFailureMessage(error: unknown): string {
  if (error instanceof PlatformApiError) {
    return error.problem.detail ?? error.message;
  }
  return error instanceof Error ? error.message : "Could not open the business.";
}

/**
 * Pinoy One never turns its own session into a Business session. Opening a business asks
 * Platform for a one-time ticket and continues on the Business host, which mints its own
 * application-bound session. The Consumer session stays signed in here.
 */
export function useEnterBusiness() {
  const online = useBrowserOnline();
  const { toast } = useToast();
  const [entering, setEntering] = useState(false);

  const enterBusiness = useCallback(
    async (organizationId: string, route?: string) => {
      if (!online || entering || !organizationId) {
        return;
      }
      setEntering(true);
      try {
        const handoff = await createBusinessHandoffTicket({
          organizationId,
          returnPath: route,
        });
        navigateToBusinessUrl(businessSessionEstablishUrl(handoff.ticket));
      } catch (error) {
        toast.error(handoffFailureMessage(error));
      } finally {
        setEntering(false);
      }
    },
    [entering, online, toast],
  );

  return { enterBusiness, entering, online };
}

/** One owned business opens directly on Business. Several open the Businesses portfolio. */
export function useSwitchToBusiness() {
  const navigate = useNavigate();
  const { session } = useSession();
  const isPersonal = sessionAccountClass(session) === "Personal";
  const { enterBusiness, entering, online } = useEnterBusiness();
  const affiliations = useQuery({
    queryKey: AFFILIATIONS_QUERY_KEY,
    queryFn: ({ signal }) => listPersonalProductAffiliations(signal),
    enabled: isPersonal,
    staleTime: 60_000,
  });
  const owned = (affiliations.data ?? []).filter((row) => Boolean(row.organizationId));
  const canSwitch = isPersonal && owned.length > 0;

  const switchToBusiness = useCallback(async () => {
    if (!online || entering || owned.length === 0) {
      return;
    }
    if (owned.length > 1) {
      navigate(PERSONAL_BUSINESSES_PATH);
      return;
    }
    await enterBusiness(owned[0]!.organizationId!);
  }, [enterBusiness, entering, navigate, online, owned]);

  return { canSwitch, switching: entering, switchToBusiness, online };
}
