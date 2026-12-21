import { useEffect, useState } from "react";
import { platformApiUrl } from "@/api/platform/browser-session";
import { stripSessionTokenFromLocation } from "@/api/platform/external-auth-flow";

/**
 * Business lands on `/` after external sign-in; WorkspaceBootNavigator selects the Organization
 * profile. Personal connect and public-store intents belong to Pinoy One.
 */
export function ExternalLoginCallbackPage() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const { sessionToken, nextUrl } = stripSessionTokenFromLocation(
      window.location.pathname,
      window.location.search,
    );
    window.history.replaceState({}, "", nextUrl);
    if (sessionToken.length === 0) {
      setError("Google sign-in did not return a session.");
      return;
    }

    void (async () => {
      const me = await fetch(platformApiUrl("/api/v1/platform/auth/me"), {
        credentials: "include",
        headers: {
          Accept: "application/json",
          "X-ExItS-Session-Token": sessionToken,
        },
      });
      if (!me.ok) {
        setError("Google sign-in could not be completed.");
        return;
      }
      window.location.replace("/");
    })();
  }, []);

  return (
    <main className="mx-auto max-w-md p-6" data-testid="external-login-callback">
      <h1 className="text-xl font-semibold">Continue with Google</h1>
      {error ? <p role="alert">{error}</p> : <p>Completing sign-in…</p>}
    </main>
  );
}
