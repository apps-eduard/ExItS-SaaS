"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { useOptionalPersonalPageChrome } from "@/features/personal/personal-page-chrome";
import { cn } from "@/lib/cn";

export type PersonalTopBarExtensionProps = {
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
};

/**
 * Declares an optional Top Bar extension band (Search / tools / filters).
 * Hosts into `PersonalTopBar` via page chrome — returns null inline (like PageHeader).
 * Outside PersonalShell, renders children in place for Studio / isolated previews.
 */
export function PersonalTopBarExtension({
  children,
  className,
  "data-testid": testId = "personal-top-bar-extension-content",
}: PersonalTopBarExtensionProps) {
  const chrome = useOptionalPersonalPageChrome();
  const setTopBarExtension = chrome?.setTopBarExtension;
  const shouldHost = Boolean(setTopBarExtension);

  useLayoutEffect(() => {
    if (!shouldHost || !setTopBarExtension) {
      return;
    }
    setTopBarExtension(
      <div
        className={cn("personal-top-bar__extension-inner", className)}
        data-testid={testId}
      >
        {children}
      </div>,
    );
    return () => {
      setTopBarExtension(null);
    };
  }, [shouldHost, setTopBarExtension, children, className, testId]);

  if (shouldHost) {
    return null;
  }

  return (
    <div
      className={cn("personal-top-bar__extension-inner", className)}
      data-testid={testId}
    >
      {children}
    </div>
  );
}
