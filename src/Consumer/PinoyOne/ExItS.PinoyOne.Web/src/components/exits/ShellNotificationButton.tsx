import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { CountBadge } from "@/components/exits/CountChip";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { cn } from "@/lib/cn";

export type ShellNotificationButtonProps = {
  to: string;
  label: string;
  unreadLabel: string;
  /** Preformatted badge text from `formatUnreadNotificationBadge`, or null when zero. */
  badge: string | null;
  /** Numeric unread count for CountBadge (preferred). Falls back to parsing `badge`. */
  unreadCount?: number;
  /** Force Danger CountBadge (urgent unread). */
  urgent?: boolean;
  testId?: string;
  className?: string;
  /** When set, click runs this instead of a plain route Link (e.g. open overlay). */
  onNavigate?: () => void | Promise<void>;
  disabled?: boolean;
  /** Router location state passed through the Link. */
  linkState?: unknown;
};

/**
 * Global Personal Top Bar notifications control.
 * Bell 24 · stroke 1.8 · min 44px · CountBadge Solid Primary / urgent Danger · hide zero · 99+.
 */
export function ShellNotificationButton({
  to,
  label,
  unreadLabel,
  badge,
  unreadCount,
  urgent = false,
  testId = "shell-notification-bell",
  className,
  onNavigate,
  disabled = false,
  linkState,
}: ShellNotificationButtonProps) {
  const count =
    typeof unreadCount === "number"
      ? unreadCount
      : badge
        ? Number.parseInt(badge.replace(/\D/g, ""), 10) || 0
        : 0;
  const displayBadge = badge ?? (count > 0 ? String(count) : null);
  const accessibleName = displayBadge
    ? unreadLabel.replace("{count}", displayBadge)
    : label;

  const sharedClassName = cn(
    "relative inline-flex size-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-transparent text-foreground no-underline transition-colors hover:bg-[var(--exits-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    disabled && "pointer-events-none opacity-60",
    className,
  );

  const content = (
    <>
      <Bell className="size-6" aria-hidden strokeWidth={1.8} />
      {count > 0 ? (
        <span
          data-testid={`${testId}-badge`}
          className="pointer-events-none absolute top-0.5 right-0.5 inline-flex"
          aria-hidden
        >
          <CountBadge
            count={count}
            tone="primary"
            urgent={urgent}
            hideZero
            overflowAt={99}
            overlay
            size="sm"
          />
        </span>
      ) : null}
      <span className="sr-only">{accessibleName}</span>
    </>
  );

  if (onNavigate) {
    return (
      <ExitsTooltip content={label} disabled={disabled}>
        <button
          type="button"
          data-testid={testId}
          aria-label={accessibleName}
          className={sharedClassName}
          disabled={disabled}
          onClick={() => {
            void onNavigate();
          }}
        >
          {content}
        </button>
      </ExitsTooltip>
    );
  }

  return (
    <ExitsTooltip content={label} disabled={disabled}>
      <Link
        to={to}
        state={linkState}
        data-testid={testId}
        aria-label={accessibleName}
        className={sharedClassName}
      >
        {content}
      </Link>
    </ExitsTooltip>
  );
}
