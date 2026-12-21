import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Plus } from "lucide-react";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { Button } from "@/components/shadcn/button";

const SAMPLES = [
  {
    id: "top",
    label: "Top",
    content: "Deleted contacts",
    placement: "top" as const,
    Icon: ArrowUp,
  },
  {
    id: "bottom",
    label: "Bottom",
    content: "Download list",
    placement: "bottom" as const,
    Icon: ArrowDown,
  },
  {
    id: "start",
    label: "Left",
    content: "Sidebar start",
    placement: "start" as const,
    Icon: ArrowLeft,
  },
  {
    id: "end",
    label: "Right",
    content: "Sidebar end",
    placement: "end" as const,
    Icon: ArrowRight,
  },
];

export function StudioTooltipSection() {
  return (
    <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
      <p className="text-sm text-muted-foreground">
        Production <code className="text-xs">ExitsTooltip</code> — Animate UI · solid Preferences
        surface · arrow · 400ms hover · 120ms exit · portal · collision-aware · dismiss on tap /
        navigation / modal. Live placements: top · bottom · left · right.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {SAMPLES.map((sample) => (
          <ExitsTooltip
            key={sample.id}
            content={sample.content}
            placement={sample.placement}
            testId={`studio-exits-tooltip-${sample.id}`}
          >
            <Button
              type="button"
              size="icon"
              variant="outline"
              shape="pill"
              aria-label={`${sample.label}: ${sample.content}`}
              data-testid={`studio-exits-tooltip-trigger-${sample.id}`}
            >
              <sample.Icon className="size-[18px]" strokeWidth={2} aria-hidden />
            </Button>
          </ExitsTooltip>
        ))}
        <ExitsTooltip content="Add person" testId="studio-exits-tooltip-primary">
          <Button
            type="button"
            size="icon"
            variant="solid"
            tone="primary"
            shape="pill"
            aria-label="Add person"
            data-testid="studio-exits-tooltip-trigger-primary"
          >
            <Plus className="size-[18px]" strokeWidth={2.5} aria-hidden />
          </Button>
        </ExitsTooltip>
      </div>
    </div>
  );
}
