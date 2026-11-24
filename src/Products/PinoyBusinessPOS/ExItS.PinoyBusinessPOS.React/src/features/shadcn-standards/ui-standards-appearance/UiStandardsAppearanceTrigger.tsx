import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/tooltip";
import { useOptionalUiStandardsAppearance } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceHost";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** When true, renders as a fixed FAB above mobile bottom nav. */
  floating?: boolean;
};

/**
 * Shared DEV-only icon trigger for the UI Standards Appearance drawer.
 * Icon: Lucide `sliders-horizontal`. Tooltip: "UI Standards".
 */
export function UiStandardsAppearanceTrigger({ className, floating = false }: Props) {
  const api = useOptionalUiStandardsAppearance();

  if (!import.meta.env.DEV || !api) {
    return null;
  }

  const { open, openDrawer } = api;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant={floating ? "default" : "outline"}
          aria-label="UI Standards"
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
      </TooltipTrigger>
      <TooltipContent side={floating ? "left" : "bottom"}>UI Standards</TooltipContent>
    </Tooltip>
  );
}
