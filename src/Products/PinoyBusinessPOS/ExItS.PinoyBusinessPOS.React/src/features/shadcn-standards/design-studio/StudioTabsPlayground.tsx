import { useState } from "react";
import { LayoutDashboard, Settings2, ArrowLeftRight } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/shadcn/tabs";
import type { TabsNavigationAppearance } from "@/features/ui-standards/tabs-navigation-global-default";
import {
  TABS_NAVIGATION_APPEARANCES,
  TABS_NAVIGATION_DEFAULT_APPEARANCE,
  TABS_NAVIGATION_GLOBAL_DEFAULT_COMMAND,
  TABS_NAVIGATION_INDICATOR_PLACEMENTS,
} from "@/features/ui-standards/tabs-navigation-global-default";
import type {
  TabsFamilyContentMotion,
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_FAMILY_CONTENT_MOTIONS,
  TABS_FAMILY_HOVER_MOTIONS,
  TABS_FAMILY_SELECTION_MOTIONS,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import { TABS_FILLED_PILL_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/tabs-filled-pill-global-default";
import { Label } from "@/components/shadcn/label";

function FieldSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <select
        className="h-9 rounded-md border border-border bg-background px-2 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StudioTabsPlayground() {
  const [appearance, setAppearance] = useState<TabsNavigationAppearance>(
    TABS_NAVIGATION_DEFAULT_APPEARANCE,
  );
  const [indicator, setIndicator] =
    useState<(typeof TABS_NAVIGATION_INDICATOR_PLACEMENTS)[number]>("bottom");
  const [selectionMotion, setSelectionMotion] =
    useState<TabsFamilySelectionMotion>("sliding");
  const [hoverMotion, setHoverMotion] =
    useState<TabsFamilyHoverMotion>("hover-glide");
  const [contentMotion, setContentMotion] =
    useState<TabsFamilyContentMotion>("fade");

  return (
    <div className="space-y-6" data-testid="studio-tabs-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Navigation Tabs · <code>{TABS_NAVIGATION_GLOBAL_DEFAULT_COMMAND}</code> ·
        purpose: Overview / Transactions / Settings. Approved exception:{" "}
        <code>{TABS_FILLED_PILL_GLOBAL_DEFAULT_COMMAND}</code>.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <FieldSelect
          label="Appearance"
          value={appearance}
          options={TABS_NAVIGATION_APPEARANCES}
          onChange={setAppearance}
        />
        <FieldSelect
          label="Indicator"
          value={indicator}
          options={TABS_NAVIGATION_INDICATOR_PLACEMENTS}
          onChange={setIndicator}
        />
        <FieldSelect
          label="Selection"
          value={selectionMotion}
          options={TABS_FAMILY_SELECTION_MOTIONS}
          onChange={setSelectionMotion}
        />
        <FieldSelect
          label="Hover"
          value={hoverMotion}
          options={TABS_FAMILY_HOVER_MOTIONS}
          onChange={setHoverMotion}
        />
        <FieldSelect
          label="Content"
          value={contentMotion}
          options={TABS_FAMILY_CONTENT_MOTIONS}
          onChange={setContentMotion}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Live · {appearance}</Label>
        <Tabs defaultValue="overview">
          <TabsList
            appearance={appearance}
            align="start"
            indicatorPlacement={indicator}
            selectionMotion={selectionMotion}
            hoverMotion={hoverMotion}
            data-testid="studio-tabs-nav-live"
          >
            <TabsTrigger value="overview">
              <LayoutDashboard className="exits-tabs-trigger__icon size-4" />
              <span className="exits-tabs-trigger__label">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="tx">
              <ArrowLeftRight className="exits-tabs-trigger__icon size-4" />
              <span className="exits-tabs-trigger__label">Transactions</span>
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings2 className="exits-tabs-trigger__icon size-4" />
              <span className="exits-tabs-trigger__label">Settings</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" contentMotion={contentMotion} className="pt-3 text-sm text-muted-foreground">
            Overview section sample.
          </TabsContent>
          <TabsContent value="tx" contentMotion={contentMotion} className="pt-3 text-sm text-muted-foreground">
            Transactions section sample.
          </TabsContent>
          <TabsContent value="settings" contentMotion={contentMotion} className="pt-3 text-sm text-muted-foreground">
            Settings section sample.
          </TabsContent>
        </Tabs>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Appearance samples</Label>
        <div className="space-y-4">
          {TABS_NAVIGATION_APPEARANCES.map((a) => (
            <Tabs key={a} defaultValue="a">
              <TabsList appearance={a} align="start" aria-label={`${a} sample`}>
                <TabsTrigger value="a">{a}</TabsTrigger>
                <TabsTrigger value="b">Second</TabsTrigger>
                <TabsTrigger value="c">Third</TabsTrigger>
              </TabsList>
            </Tabs>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Active visibility · first / middle / last · overflow chevrons
        </Label>
        <p className="m-0 text-xs text-muted-foreground">
          Narrow host · long labels. Select first, middle, or last to verify
          auto horizontal scroll (no vertical jump).
        </p>
        <Tabs defaultValue="overview" className="w-full max-w-xs">
          <TabsList
            appearance="underline"
            scrollable
            overflowChevrons
            data-testid="studio-tabs-overflow"
          >
            {[
              "Overview",
              "Very Long Transactions Label",
              "Inventory Counts",
              "Quarterly Reports Detail",
              "Team Permissions",
              "Billing History Archive",
            ].map((label) => (
              <TabsTrigger key={label} value={label.toLowerCase()}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Approved filled-pill exception
        </Label>
        <Tabs defaultValue="today" className="w-full max-w-md">
          <TabsList
            appearance="filled-pill"
            data-testid="studio-tabs-filled-pill"
          >
            <TabsTrigger value="today">Today · 2</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming · 5</TabsTrigger>
            <TabsTrigger value="overdue">Overdue · 1</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs defaultValue="all" className="w-full max-w-xs">
          <TabsList
            appearance="filled-pill"
            scrollable
            data-testid="studio-tabs-filled-pill-scrollable"
          >
            <TabsTrigger value="all">All to-dos · 12</TabsTrigger>
            <TabsTrigger value="open">Open · 4</TabsTrigger>
            <TabsTrigger value="overdue">Overdue · 1</TabsTrigger>
            <TabsTrigger value="today">Today · 2</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming · 3</TabsTrigger>
            <TabsTrigger value="completed">Completed · 5</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled · 1</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}
