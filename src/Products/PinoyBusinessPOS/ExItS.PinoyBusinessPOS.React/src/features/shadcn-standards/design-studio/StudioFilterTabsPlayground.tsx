import { useState } from "react";
import { Circle, Clock3, CheckCircle2, Ban } from "lucide-react";
import { ExitsFilterTabs } from "@/components/exits/ExitsFilterTabs";
import {
  FILTER_TABS_APPEARANCES,
  FILTER_TABS_DEFAULT_APPEARANCE,
  FILTER_TABS_GLOBAL_DEFAULT_COMMAND,
  type FilterTabsAppearance,
} from "@/features/ui-standards/filter-tabs-global-default";
import type {
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_FAMILY_HOVER_MOTIONS,
  TABS_FAMILY_SELECTION_MOTIONS,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import { Label } from "@/components/shadcn/label";

const ITEMS = [
  { value: "all", label: "All", count: 12 },
  { value: "open", label: "Open", icon: Circle, count: 4 },
  { value: "today", label: "Today", icon: Clock3, count: 2 },
  { value: "done", label: "Done", icon: CheckCircle2, count: 5 },
  { value: "cancelled", label: "Cancelled", icon: Ban, count: 1 },
  { value: "archived", label: "Archived", count: 3 },
  { value: "shared", label: "Shared with me", count: 2 },
];

const OVERFLOW_ITEMS = [
  { value: "all", label: "All products", count: 128 },
  { value: "grocery", label: "Grocery & pantry staples", count: 42 },
  { value: "fresh", label: "Fresh produce", count: 19 },
  { value: "frozen", label: "Frozen goods aisle", count: 7 },
  { value: "household", label: "Household essentials", count: 99 },
  { value: "last", label: "Last category end", count: 3 },
];

export function StudioFilterTabsPlayground() {
  const [value, setValue] = useState("all");
  const [appearance, setAppearance] = useState<FilterTabsAppearance>(
    FILTER_TABS_DEFAULT_APPEARANCE,
  );
  const [selectionMotion, setSelectionMotion] =
    useState<TabsFamilySelectionMotion>("sliding");
  const [hoverMotion, setHoverMotion] =
    useState<TabsFamilyHoverMotion>("hover-glide");

  return (
    <div className="space-y-6" data-testid="studio-filter-tabs-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Filter Tabs · <code>{FILTER_TABS_GLOBAL_DEFAULT_COMMAND}</code> · filter
        one record collection. Content widths · transparent track · Soft Solid
        default · record reflow (no whole-panel content motion).
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Appearance</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={appearance}
            onChange={(e) =>
              setAppearance(e.target.value as FilterTabsAppearance)
            }
          >
            {FILTER_TABS_APPEARANCES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Selection</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={selectionMotion}
            onChange={(e) =>
              setSelectionMotion(e.target.value as TabsFamilySelectionMotion)
            }
          >
            {TABS_FAMILY_SELECTION_MOTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Hover</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={hoverMotion}
            onChange={(e) =>
              setHoverMotion(e.target.value as TabsFamilyHoverMotion)
            }
          >
            {TABS_FAMILY_HOVER_MOTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Live · narrow overflow · first / middle / last
        </Label>
        <div className="max-w-xs">
          <ExitsFilterTabs
            value={value}
            onValueChange={setValue}
            items={OVERFLOW_ITEMS}
            appearance={appearance}
            selectionMotion={selectionMotion}
            hoverMotion={hoverMotion}
            testId="studio-filter-tabs-live"
          />
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          Active filter: <strong>{value}</strong> · long labels + large counts ·
          chevrons only when that direction can scroll
        </p>
      </div>

      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground">Appearance samples</Label>
        {FILTER_TABS_APPEARANCES.map((a) => (
          <div key={a} className="space-y-1">
            <p className="m-0 text-[0.7rem] uppercase tracking-wide text-muted-foreground">
              {a}
            </p>
            <ExitsFilterTabs
              value={value}
              onValueChange={setValue}
              items={ITEMS.slice(0, 4)}
              appearance={a}
              overflowChevrons={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
