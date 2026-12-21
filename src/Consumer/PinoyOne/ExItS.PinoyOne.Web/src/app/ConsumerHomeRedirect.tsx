import { Navigate } from "react-router-dom";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";
import { sessionAccountClass } from "@/session/account-class";
import { AccountClassDenied } from "@/session/SessionGuards";
import { useSession } from "@/session/SessionProvider";

/** `/` lands on Personal Home. Organization and Platform sessions are not Pinoy One accounts. */
export function ConsumerHomeRedirect() {
  const { session } = useSession();
  const accountClass = sessionAccountClass(session);
  if (accountClass === "Personal") {
    return <Navigate to={PERSONAL_HOME_HREF} replace />;
  }
  return <AccountClassDenied accountClass={accountClass} />;
}
