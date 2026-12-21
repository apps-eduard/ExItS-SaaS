import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PersonalHomeV3ShellProps = {
  children: ReactNode;
  className?: string;
  /** @deprecated Sidebar collapse is owned by PersonalShell — kept for call-site compat */
  forceSidebarCollapsed?: boolean;
  /** @deprecated Bottom nav / sidebar motion is owned by PersonalShell */
  reduceMotion?: boolean;
};

/**
 * Home V3 page content chrome only.
 * Desktop sidebar, Top Bar, mobile dock, and primary scrolling are owned by
 * PersonalShell — do not remount navigation or introduce a competing vertical scroller.
 */
export function PersonalHomeV3Shell({
  children,
  className,
}: PersonalHomeV3ShellProps) {
  return (
    <div
      className={cn("home-v3-shell home-v3-shell--content-only exits-shadcn-scope min-h-0 p-0", className)}
      data-testid="home-v3-shell"
    >
      <div className="home-v3-shell__main min-h-0 min-w-0 flex-1">
        <div className="home-v3-shell__content" data-testid="home-v3-shell-content">
          {children}
        </div>
      </div>
    </div>
  );
}
