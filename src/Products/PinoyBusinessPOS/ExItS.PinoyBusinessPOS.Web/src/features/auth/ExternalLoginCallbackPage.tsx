import { useEffect, useState } from "react";
import { platformApiUrl } from "@/api/platform/browser-session";
import { stripSessionTokenFromLocation } from "@/api/platform/external-auth-flow";
import { Message, Reveal } from "@/design-system";
import { AuthExperienceLayout } from "@/features/auth/AuthExperienceLayout";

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
    <div data-testid="external-login-callback">
      <AuthExperienceLayout
        back={error !== null}
        title="Continue with Google"
        lede={error ? null : <p role="status">Completing sign-in…</p>}
        seal={{ progress: error ? 0 : 1, phase: error ? "ready" : "busy" }}
        messages={
          <Reveal show={error !== null}>
            <div className="auth-message">
              <Message tone="danger">
                <p>{error}</p>
              </Message>
            </div>
          </Reveal>
        }
      >
        {null}
      </AuthExperienceLayout>
    </div>
  );
}
