import type { CSSProperties } from "react";
import { User } from "lucide-react";
import { initialsFor } from "@/features/personal/people-status";
import { cn } from "@/lib/cn";

const sizeClasses = {
  sm: "size-8 text-[length:var(--exits-text-xs)]",
  md: "size-11 text-sm",
  lg: "size-14 text-base",
  /** People directory contact row — 44px */
  directory: "size-[44px] text-[0.875rem]",
  /** Contact Details profile — 80px */
  profile: "size-20 text-xl",
} as const;

export type PersonAvatarSize = keyof typeof sizeClasses;

export function personAvatarHue(name: string): number {
  let hash = 0;
  const value = name.trim() || "?";
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash % 360;
}

export function PersonAvatar({
  name,
  size = "md",
  className,
  soft = false,
}: {
  name: string;
  size?: PersonAvatarSize;
  className?: string;
  /** Soft deterministic fill instead of primary solid. */
  soft?: boolean;
}) {
  const initials = initialsFor(name);
  const showFallbackIcon = initials === "?";
  const hue = soft ? personAvatarHue(name) : null;

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        soft ? "person-avatar--soft" : "bg-primary font-bold text-primary-foreground",
        sizeClasses[size],
        className,
      )}
      style={
        soft && hue != null
          ? ({ ["--pa-h" as string]: String(hue) } as CSSProperties)
          : undefined
      }
      aria-hidden="true"
      data-testid="person-avatar"
      data-soft={soft ? "true" : undefined}
    >
      {showFallbackIcon ? (
        <User
          className={cn(size === "profile" || size === "lg" ? "size-8" : "size-4")}
          aria-hidden="true"
        />
      ) : (
        initials
      )}
    </span>
  );
}
