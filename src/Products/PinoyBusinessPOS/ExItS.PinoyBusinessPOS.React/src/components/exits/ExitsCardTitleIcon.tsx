import type { LucideIcon } from "lucide-react";
import {
  CARD_TITLE_ICON_DEFAULT_TONE,
  CARD_TITLE_ICON_STROKE,
  type CardTitleIconTone,
} from "@/features/ui-standards/card-title-icon-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-card-title-icon.css";

export type ExitsCardTitleIconProps = {
  icon: LucideIcon;
  /** Fixed section identity color (not Preferences primary). */
  tone?: CardTitleIconTone;
  className?: string;
  "data-testid"?: string;
};

/**
 * Shared card / section title icon — solid vibrant 32px tile · 12px radius ·
 * 24px icon box · ~21px white glyph · stroke 2.25 · no elevation.
 * Command: `ext card-title-icon solid vibrant 32 global-default`
 */
export function ExitsCardTitleIcon({
  icon: Icon,
  tone = CARD_TITLE_ICON_DEFAULT_TONE,
  className,
  "data-testid": testId,
}: ExitsCardTitleIconProps) {
  return (
    <span
      className={cn("exits-card-title-icon", className)}
      data-tone={tone}
      data-testid={testId}
      aria-hidden
    >
      <span className="exits-card-title-icon__box">
        <Icon className="exits-card-title-icon__glyph" strokeWidth={CARD_TITLE_ICON_STROKE} />
      </span>
    </span>
  );
}
