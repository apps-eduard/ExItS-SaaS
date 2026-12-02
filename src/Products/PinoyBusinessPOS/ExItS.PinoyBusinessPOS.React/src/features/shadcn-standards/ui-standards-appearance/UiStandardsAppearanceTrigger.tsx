import { SlidersHorizontal } from "lucide-react";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { Button } from "@/components/shadcn/button";
import { useOptionalUiStandardsAppearance } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceHost";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** When true, renders as a fixed FAB above mobile bottom nav. */
  floating?: boolean;
};

/**
 * Shared DEV-only icon trigger for Appearance Preferences.
 * Icon: Lucide `sliders-horizontal`. Tooltip: "Preferences" via locked ExitsTooltip.
 */
export function UiStandardsAppearanceTrigger({ className, floating = false }: Props) {
  const api = useOptionalUiStandardsAppearance();

  if (!import.meta.env.DEV || !api) {
    return null;
  }

  const { open, openDrawer } = api;

  return (
    <ExitsTooltip content="Preferences" placement={floating ? "start" : "bottom"}>
      <Button
        type="button"
        size="icon"
        variant={floating ? "default" : "outline"}
        aria-label="Preferences"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-testid="ui-standards-appearance-trigger"
        data-floating={floating ? "true" : undefined}
        onClick={openDrawer}
        className={cn(
          "size-10 shrink-0",
          floating && "ui-standards-appearance-trigger--fab shadow-md",
          className,
        )}
      >
        <SlidersHorizontal className="size-4" aria-hidden strokeWidth={2.25} />
      </Button>
    </ExitsTooltip>
  );
}
