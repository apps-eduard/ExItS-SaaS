import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Toast host for the shadcn foundation.
 * Theme follows ExItS `data-theme` on <html> (light / dark / system resolved).
 * Does not introduce next-themes — Preferences already owns appearance.
 */
function resolveExitsToastTheme(): NonNullable<ToasterProps["theme"]> {
  if (typeof document === "undefined") {
    return "system";
  }
  // Prefer 2030 Studio theme when present; else legacy Preferences data-theme.
  const exs = document.documentElement.getAttribute("data-exs-theme");
  if (exs === "dark" || exs === "light") {
    return exs;
  }
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") {
    return attr;
  }
  return "system";
}

const Toaster = ({ ...props }: ToasterProps) => {
  const [theme, setTheme] = useState<ToasterProps["theme"]>(() => resolveExitsToastTheme());

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setTheme(resolveExitsToastTheme());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme", "data-exs-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
