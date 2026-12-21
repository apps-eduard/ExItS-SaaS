import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Wrench } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveLocalValidationProfile } from "@/api/local-validation-supervisor-client";

function resolveAuthDevEnvironmentLabel(port: string): string {
  if (port === "2030") {
    return "Shadcn UI · 2030 · APIs 5288/5290";
  }
  if (port === "5178") {
    return "Reference · 5178 · APIs 5288/5290";
  }
  if (port === "5177" || resolveLocalValidationProfile(port) === "validation") {
    return "Docker validation · 5177 · APIs 8091/8092";
  }
  return port ? `UI · ${port}` : "Development";
}

/**
 * Compact collapsible dock for development-only auth tools.
 * Must not render in production builds (caller gates with import.meta.env.MODE).
 */
export function AuthDevToolsPanel({
  children,
  defaultOpen = false,
}: {
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(defaultOpen);
  const port =
    typeof window === "undefined" ? "" : window.location.port || (window.location.protocol === "https:" ? "443" : "80");
  const environmentLabel = resolveAuthDevEnvironmentLabel(port);

  return (
    <div className="auth-dev-dock" data-testid="auth-dev-dock" data-env-port={port || "unknown"}>
      <button
        type="button"
        className="auth-dev-dock__toggle"
        aria-expanded={open}
        data-testid="auth-dev-dock-toggle"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="inline-flex min-w-0 flex-col items-start gap-0.5">
          <span className="inline-flex min-w-0 items-center gap-2">
            <Wrench className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{t("auth.devToolsPanel")}</span>
          </span>
          <span
            className="truncate ps-5 text-[0.6875rem] font-medium text-muted"
            data-testid="auth-dev-dock-env"
          >
            {environmentLabel}
          </span>
        </span>
        {open ? (
          <ChevronDown className="size-4 shrink-0" aria-hidden />
        ) : (
          <ChevronUp className="size-4 shrink-0" aria-hidden />
        )}
      </button>
      {open ? (
        <div className="auth-dev-dock__body" data-testid="auth-dev-dock-body">
          {children}
        </div>
      ) : null}
    </div>
  );
}
