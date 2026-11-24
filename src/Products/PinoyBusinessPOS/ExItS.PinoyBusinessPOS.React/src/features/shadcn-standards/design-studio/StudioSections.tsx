import { lazy, Suspense, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronDown,
  Home,
  Menu,
  PanelLeft,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { StudioSemanticColorsSection } from "@/features/shadcn-standards/design-studio/StudioSemanticColorsSection";
import { StudioButtonAnimationsSection } from "@/features/shadcn-standards/design-studio/StudioButtonAnimationsSection";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { Checkbox } from "@/components/shadcn/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/shadcn/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import { Skeleton } from "@/components/shadcn/skeleton";
import { Switch } from "@/components/shadcn/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/shadcn/tooltip";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { StudioChartsSection } from "@/features/shadcn-standards/design-studio/StudioChartsSection";
import { StudioTablesSection } from "@/features/shadcn-standards/design-studio/StudioTablesSection";
import { ExitsBreadcrumb } from "@/components/exits/ExitsBreadcrumb";

const StudioEnterpriseTableSection = lazy(() =>
  import("@/features/shadcn-standards/design-studio/StudioEnterpriseTableSection").then((m) => ({
    default: m.StudioEnterpriseTableSection,
  })),
);

const StudioPickersSection = lazy(() =>
  import("@/features/shadcn-standards/design-studio/StudioPickersSection").then((m) => ({
    default: m.StudioPickersSection,
  })),
);
import { ShadcnMotionShowcase } from "@/features/shadcn-standards/ShadcnMotionShowcase";
import {
  EXITS_MOTION_MS,
  exitsFadeUp,
  exitsPress,
  exitsTween,
} from "@/lib/motion/exits-motion-presets";
import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  studioComponentLabel,
  type StudioComponentId,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";

const TOKEN_SWATCHES = [
  { name: "Background", varName: "var(--background)" },
  { name: "Foreground", varName: "var(--foreground)" },
  { name: "Card", varName: "var(--card)" },
  { name: "Primary", varName: "var(--primary)" },
  { name: "Muted", varName: "var(--muted)" },
  { name: "Border", varName: "var(--border)" },
  { name: "Destructive", varName: "var(--destructive)" },
  { name: "Success", varName: "var(--success)" },
  { name: "Warning", varName: "var(--warning)" },
  { name: "Info", varName: "var(--info)" },
];

function SectionHead({ title, description }: { title: string; description: string }) {
  return (
    <div className="exits-design-studio__section-head">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function StudioCard({
  title,
  description,
  children,
  wide,
  componentId,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
  componentId?: StudioComponentId;
}) {
  return (
    <section
      className={`studio-card${wide ? " md:col-span-2 xl:col-span-3" : ""}`}
      data-studio-component={componentId}
      data-testid={componentId ? `studio-component-${componentId}` : undefined}
    >
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

function showStudioComponent(
  filter: StudioComponentId | null | undefined,
  id: StudioComponentId,
): boolean {
  return !filter || filter === id;
}

export function StudioSectionView({
  section,
  component = null,
}: {
  section: StudioSectionId;
  component?: StudioComponentId | null;
}) {
  const controls = useDesignStudioControls();
  const size = controls.size;
  const reduceMotion = useReducedMotion() || controls.reducedMotionPreview;
  const [checked, setChecked] = useState(true);
  const [enabled, setEnabled] = useState(true);

  if (section === "overview") {
    return (
      <div>
        <SectionHead
          title="ExItS Design Studio"
          description="Premium evaluation environment for navigation, tokens, components, and motion before adopting patterns in the live Personal Home."
        />
        <div className="exits-design-studio__grid exits-design-studio__grid--wide">
          <StudioCard title="What this is" description="Development-only shell" wide>
            <ul className="m-0 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
              <li>Reusable sidebar / topbar / mobile dock primitives for future product shells</li>
              <li>Does not replace production navigation or Personal Home</li>
              <li>Theme/palette previews use document tokens; density and component shapes stay local</li>
              <li>
                Home concepts live at{" "}
                <Link className="text-primary underline-offset-2 hover:underline" to="/ui-standards/personal-concepts">
                  /ui-standards/personal-concepts
                </Link>
              </li>
            </ul>
          </StudioCard>
          <StudioCard title="Active controls">
            <div className="space-y-2 text-sm">
              <div>
                Theme: <Badge variant="secondary">{controls.theme}</Badge>
              </div>
              <div>
                Palette: <Badge>{controls.palette}</Badge>
              </div>
              <div>
                Size / density:{" "}
                <Badge variant="outline">
                  {controls.size} · {controls.density}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">btn {controls.buttonShape}</Badge>
                <Badge variant="secondary">field {controls.fieldShape}</Badge>
                <Badge variant="secondary">badge {controls.badgeShape}</Badge>
                <Badge variant="secondary">card {controls.cardShape}</Badge>
                <Badge variant="secondary">overlay {controls.overlayShape}</Badge>
              </div>
              <div>
                Reduced motion preview:{" "}
                <Badge variant={controls.reducedMotionPreview ? "destructive" : "secondary"}>
                  {controls.reducedMotionPreview ? "On" : "Off"}
                </Badge>
              </div>
            </div>
          </StudioCard>
          <StudioCard title="Quality bar">
            <p className="m-0 text-sm text-muted-foreground">
              Strong hierarchy, restrained borders, Lucide icons, keyboard focus, and mid-range mobile
              performance. Avoid glass stacks and bounce-heavy motion.
            </p>
          </StudioCard>
          <StudioCard
            title="Interactive foundation"
            description="Shared wrappers only — Radix · Animate UI · Motion · CSS"
            wide
          >
            <ul className="m-0 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
              <li>
                <span className="text-foreground">Animate UI + Radix:</span> Dialog, Select, Dropdown
                Menu, Popover, Tabs, Checkbox, Switch, Tooltip, Collapsible
              </li>
              <li>
                <span className="text-foreground">Radix + CSS:</span> Sheet (side/bottom) — Drawer /
                Alert Dialog deferred
              </li>
              <li>
                <span className="text-foreground">Motion:</span> Segmented Control pill (Appearance),
                Mobile bottom nav indicator (220ms), Theme toggler icons
              </li>
              <li>
                <span className="text-foreground">Native / CSS:</span> Time Wheel scroll-snap; hover
                and focus transitions via ExItS presets (120 / 180 / 280ms)
              </li>
              <li>
                Policy: <code className="text-xs">exits-radix-animate-default.mdc</code> — Animate UI
                first; no dual entrance/exit owners; reduced motion required
              </li>
            </ul>
          </StudioCard>
        </div>
      </div>
    );
  }

  if (section === "foundations") {
    return (
      <div>
        <SectionHead
          title="Foundations"
          description="Semantic tokens, type roles, spacing, and density — mapped onto existing ExItS --exits-* values."
        />
        <div className="exits-design-studio__grid exits-design-studio__grid--wide">
          <StudioCard title="Color tokens" wide>
            <div className="exits-design-studio__swatches">
              {TOKEN_SWATCHES.map((swatch) => (
                <div key={swatch.name} className="exits-design-studio__swatch">
                  <div
                    className="exits-design-studio__swatch-chip"
                    style={{ background: swatch.varName }}
                  />
                  <div className="exits-design-studio__swatch-label">{swatch.name}</div>
                </div>
              ))}
            </div>
          </StudioCard>
          <StudioCard title="Typography">
            <div className="space-y-2">
              <div className="text-3xl font-semibold tracking-tight">Display</div>
              <div className="text-xl font-semibold">Page title</div>
              <div className="text-base font-semibold">Section</div>
              <div className="text-sm">Body copy stays readable on mobile and desktop.</div>
              <div className="text-xs font-medium">Field label</div>
              <div className="text-xs text-muted-foreground">Caption</div>
              <div className="exits-shadcn-money">₱12,450.00</div>
            </div>
          </StudioCard>
          <StudioCard title="Spacing · radii · elevation">
            <div className="flex flex-wrap items-end gap-3">
              {[4, 8, 12, 16, 24, 32].map((px) => (
                <div key={px} className="flex flex-col items-center gap-1 text-[0.65rem] text-muted-foreground">
                  <div
                    className="w-8 rounded-sm border border-primary/40 bg-primary/25"
                    style={{ height: px }}
                  />
                  {px}px
                </div>
              ))}
            </div>
            <p className="mt-3 mb-0 text-xs text-muted-foreground">
              Component shapes: button {controls.buttonShape}, field {controls.fieldShape}, card{" "}
              {controls.cardShape}. Elevation uses --exits-shadcn-elev-1/2.
            </p>
          </StudioCard>
          <StudioCard title="Semantic Colors" wide>
            <StudioSemanticColorsSection />
          </StudioCard>
        </div>
      </div>
    );
  }

  if (section === "components") {
    const filteredTitle = component
      ? studioComponentLabel(component)
      : "Components";
    return (
      <div data-testid="studio-components-section">
        <SectionHead
          title={filteredTitle}
          description={
            component
              ? `Focused preview for ${studioComponentLabel(component)}. Use the sidenav Components submenu to switch.`
              : `Previews respect studio size (${size}) and independent Component Shapes. Real shared wrappers — Animate UI where wired (Dialog, Select, Menu, Popover, Tabs); Sheet stays Radix + CSS. Pick a component in the sidenav submenu to focus one card.`
          }
        />
        <div className="exits-design-studio__grid exits-design-studio__grid--wide">
          {showStudioComponent(component, "buttons") ? (
            <StudioCard title="Buttons" componentId="buttons">
              <div className="flex flex-wrap gap-2">
                <Button size={size}>Primary</Button>
                <Button size={size} variant="outline">
                  Outline
                </Button>
                <Button size={size} variant="secondary">
                  Secondary
                </Button>
                <Button size={size} variant="ghost">
                  Ghost
                </Button>
                <Button size={size} variant="destructive">
                  Destructive
                </Button>
                <Button size="icon" variant="outline" aria-label="Icon sample">
                  <Home className="size-4" aria-hidden />
                </Button>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "button-animations") ? (
            <StudioCard title="Button Animations" wide componentId="button-animations">
              <StudioButtonAnimationsSection />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "inputs") ? (
            <StudioCard title="Inputs · select" componentId="inputs">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="studio-input">Display name</Label>
                  <Input id="studio-input" size={size} placeholder="Jordan Reyes" />
                </div>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    size={size}
                    className="ps-9"
                    placeholder="Search sample…"
                    aria-label="Search sample"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="studio-input-invalid">Amount</Label>
                  <Input
                    id="studio-input-invalid"
                    size={size}
                    placeholder="0.00"
                    aria-invalid
                    defaultValue="abc"
                  />
                  <p className="text-xs text-destructive">Enter a valid amount.</p>
                </div>
                <Input size={size} placeholder="Disabled" disabled />
                <Select defaultValue="md">
                  <SelectTrigger
                    aria-label="Density sample"
                    size={size === "sm" ? "sm" : size === "lg" ? "lg" : "md"}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sm">Compact</SelectItem>
                    <SelectItem value="md">Standard</SelectItem>
                    <SelectItem value="lg">Comfort</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "badges") ? (
            <StudioCard title="Badges" componentId="badges">
              <div className="flex flex-wrap gap-2">
                <Badge tone="neutral" appearance="soft">
                  Neutral
                </Badge>
                <Badge tone="info" appearance="outline">
                  Info
                </Badge>
                <Badge tone="success" appearance="soft">
                  Success
                </Badge>
                <Badge tone="warning" appearance="soft">
                  Warning
                </Badge>
                <Badge tone="danger" appearance="solid">
                  Danger
                </Badge>
                <Badge variant="destructive">Destructive</Badge>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "controls") ? (
            <StudioCard
              title="Checkbox · switch · tooltip · collapsible"
              componentId="controls"
            >
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
                  Include settled balances
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={enabled} onCheckedChange={setEnabled} />
                  Notify on payment
                </label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size={size} variant="outline" data-testid="studio-tooltip-trigger">
                        Hover tooltip
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Shared Animate UI Tooltip</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Collapsible
                  className="rounded-lg border border-border p-3"
                  data-testid="studio-collapsible"
                >
                  <CollapsibleTrigger asChild>
                    <Button size={size} variant="ghost" className="w-full justify-between px-2">
                      Collapsible details
                      <ChevronDown className="size-4" aria-hidden />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-2 text-sm text-muted-foreground">
                    Animate UI Collapsible content — real shared wrapper.
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "cards") ? (
            <StudioCard
              title="Cards"
              description="Basic and financial samples — shape from Cards setting."
              componentId="cards"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Basic card</CardTitle>
                    <CardDescription>Interactive shell sample.</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Uses --exs-radius-card.
                  </CardContent>
                </Card>
                <Card className="border-primary/25">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Financial KPI</CardTitle>
                    <CardDescription className="text-foreground/80">
                      Sample net sales
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="exits-shadcn-money text-xl font-semibold">₱12,450.00</div>
                  </CardContent>
                </Card>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "overlays") ? (
            <StudioCard title="Overlays" componentId="overlays">
              <div className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size={size} variant="outline">
                      Dialog
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Studio dialog</DialogTitle>
                      <DialogDescription>
                        Animate UI Dialog pilot with focus restore.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline">Cancel</Button>
                      <Button>Continue</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button size={size} variant="secondary">
                      <PanelLeft className="size-4" aria-hidden />
                      Side sheet
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right">
                    <SheetHeader>
                      <SheetTitle>Side sheet</SheetTitle>
                      <SheetDescription>Desktop overlay sample.</SheetDescription>
                    </SheetHeader>
                  </SheetContent>
                </Sheet>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button size={size} variant="secondary">
                      <Menu className="size-4" aria-hidden />
                      Bottom sheet
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="bottom">
                    <SheetHeader>
                      <SheetTitle>Bottom sheet</SheetTitle>
                      <SheetDescription>
                        Top corners follow Dialogs & Sheets shape.
                      </SheetDescription>
                    </SheetHeader>
                  </SheetContent>
                </Sheet>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size={size} variant="outline">
                      Menu
                      <ChevronDown className="size-4" aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Check className="size-4" aria-hidden />
                      Mark reviewed
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button size={size} onClick={() => toast.success("Toast ready")}>
                  Toast
                </Button>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "tabs") ? (
            <StudioCard title="Tabs · skeleton" componentId="tabs">
              <Tabs defaultValue="one">
                <TabsList variant="line">
                  <TabsTrigger value="one">One</TabsTrigger>
                  <TabsTrigger value="two">Two</TabsTrigger>
                </TabsList>
                <TabsContent value="one" className="pt-3 text-sm text-muted-foreground">
                  Shared Tabs (Animate UI Radix wrapper).
                </TabsContent>
                <TabsContent value="two" className="space-y-2 pt-3">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-8 w-full" />
                </TabsContent>
              </Tabs>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "tabs-filled-pill") ? (
            <StudioCard
              title="Tabs · filled-pill"
              description="Shared appearance — Animate UI sliding indicator · --exs-primary"
              wide
              componentId="tabs-filled-pill"
            >
              <Tabs defaultValue="today" className="w-full max-w-md">
                <TabsList
                  appearance="filled-pill"
                  aria-label="Filled pill tabs sample"
                  data-testid="studio-tabs-filled-pill"
                >
                  <TabsTrigger value="today">Today · 2</TabsTrigger>
                  <TabsTrigger value="upcoming">Upcoming · 5</TabsTrigger>
                  <TabsTrigger value="overdue">Overdue · 1</TabsTrigger>
                </TabsList>
                <TabsContent value="today" className="pt-3 text-sm text-muted-foreground">
                  Selected pill uses global primary. Change Appearance → Palette to verify Blue /
                  Violet / Orange / Teal.
                </TabsContent>
                <TabsContent value="upcoming" className="pt-3 text-sm text-muted-foreground">
                  Upcoming sample panel — no extra content motion.
                </TabsContent>
                <TabsContent value="overdue" className="pt-3 text-sm text-muted-foreground">
                  Overdue sample panel.
                </TabsContent>
              </Tabs>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "empty") ? (
            <StudioCard title="Empty · loading" componentId="empty">
              <div className="rounded-[var(--studio-radius)] border border-dashed border-border p-4 text-center">
                <p className="m-0 text-sm font-medium">Nothing here yet</p>
                <p className="mt-1 mb-3 text-xs text-muted-foreground">
                  Empty state sample — no live data.
                </p>
                <Button size={size}>Primary action</Button>
              </div>
            </StudioCard>
          ) : null}
        </div>
        {showStudioComponent(component, "pickers") ? (
          <div className="mt-8" data-testid="studio-component-pickers">
            <Suspense fallback={<Skeleton className="h-40 w-full" />}>
              <StudioPickersSection />
            </Suspense>
          </div>
        ) : null}
      </div>
    );
  }

  if (section === "navigation") {
    return (
      <div>
        <SectionHead
          title="Navigation"
          description="Studio shell patterns: collapsible sidebar, topbar, mobile dock, and drawer."
        />
        <div className="exits-design-studio__grid">
          <StudioCard title="Desktop sidebar">
            <p className="m-0 mb-3 text-sm text-muted-foreground">
              Use the Collapse control in the left rail. Collapsed icons keep tooltips and accessible
              names.
            </p>
            <Button
              size={size}
              variant="outline"
              onClick={() => controls.toggleSidebar()}
            >
              <PanelLeft className="size-4" aria-hidden />
              Toggle sidebar
            </Button>
          </StudioCard>
          <StudioCard title="Top navbar · breadcrumb" wide>
            <p className="m-0 mb-3 text-sm text-muted-foreground">
              Sticky topbar carries UI Standards (Appearance drawer), search (/), and a mock profile
              menu. Breadcrumb uses the shared ExItsBreadcrumb.
            </p>
            <ExitsBreadcrumb
              items={[
                { id: "studio", label: "Studio", to: "/ui-standards/shadcn" },
                { id: "nav", label: "Navigation", to: "/ui-standards/shadcn" },
                { id: "shell", label: "Shell patterns" },
              ]}
              testId="studio-nav-breadcrumb"
            />
          </StudioCard>
          <StudioCard title="Mobile dock · drawer">
            <p className="m-0 text-sm text-muted-foreground">
              Below 1024px the shared ExitsMobileBottomNav dock appears with a sliding primary
              pill (220ms). More opens the left drawer with the full section list. Selection
              follows <code>?section=</code> for Back/Forward and deep links.
            </p>
          </StudioCard>
        </div>
      </div>
    );
  }

  if (section === "motion") {
    return (
      <div>
        <SectionHead
          title="Motion"
          description={`Presets ${EXITS_MOTION_MS.fast}/${EXITS_MOTION_MS.normal}/${EXITS_MOTION_MS.expressive}ms. Reduced-motion preview: ${controls.reducedMotionPreview ? "on" : "off"}.`}
        />
        <div className="exits-design-studio__grid exits-design-studio__grid--wide">
          <div className="md:col-span-2 xl:col-span-3">
            <ShadcnMotionShowcase />
          </div>
          <StudioCard title="Press feedback">
            <motion.div {...(reduceMotion ? {} : exitsPress)}>
              <Button
                size={size}
                onClick={() => toast.message("Press", { description: "whileTap scale 0.98" })}
              >
                Press me
              </Button>
            </motion.div>
          </StudioCard>
          <StudioCard title="Enter fade-up">
            <motion.div
              className="rounded-[var(--studio-radius)] border border-border p-3 text-sm"
              initial={reduceMotion ? false : exitsFadeUp.initial}
              animate={exitsFadeUp.animate}
              transition={exitsTween.expressive}
            >
              Card enter uses opacity + 8px translateY.
            </motion.div>
          </StudioCard>
        </div>
      </div>
    );
  }

  if (section === "mobile") {
    return (
      <div>
        <SectionHead
          title="Mobile patterns"
          description="Bottom navigation, drawers, sheets, and safe-area aware chrome."
        />
        <div className="exits-design-studio__grid">
          <StudioCard title="Bottom navigation">
            <p className="m-0 text-sm text-muted-foreground">
              Live shared ExitsMobileBottomNav — sliding active pill, icon settle, primary
              palette tint, safe-area padding. Primary destinations stay in the dock;
              secondary sections use the drawer. Same URL section state as desktop.
            </p>
          </StudioCard>
          <StudioCard title="Touch targets">
            <div className="flex flex-wrap gap-2">
              <Button size="lg">Comfort lg</Button>
              <Button size="md" variant="outline">
                md
              </Button>
              <Button size="icon" variant="outline" aria-label="Home sample">
                <Home className="size-4" />
              </Button>
            </div>
          </StudioCard>
          <StudioCard title="Sheet dismissal">
            <Sheet>
              <SheetTrigger asChild>
                <Button size={size}>Open sheet</Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="rounded-t-xl">
                <SheetHeader>
                  <SheetTitle>Dismissible sheet</SheetTitle>
                  <SheetDescription>Escape and backdrop dismiss; focus returns.</SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </StudioCard>
        </div>
      </div>
    );
  }

  if (section === "tables") {
    return <StudioTablesSection />;
  }

  if (section === "enterprise-table") {
    return (
      <Suspense
        fallback={
          <div className="space-y-2 p-2" data-testid="enterprise-table-section-fallback">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-48 w-full" />
          </div>
        }
      >
        <StudioEnterpriseTableSection />
      </Suspense>
    );
  }

  if (section === "charts") {
    return <StudioChartsSection />;
  }

  if (section === "accessibility") {
    return (
      <div>
        <SectionHead
          title="Accessibility"
          description="Keyboard paths, focus restoration, labels, and reduced motion."
        />
        <div className="exits-design-studio__grid">
          <StudioCard title="Focus · keyboard">
            <ol className="m-0 list-decimal space-y-1 ps-5 text-sm text-muted-foreground">
              <li>Tab through topbar controls and sidebar items</li>
              <li>Press / for command palette</li>
              <li>Open Dialog, then Escape — focus returns to trigger</li>
            </ol>
          </StudioCard>
          <StudioCard title="Reduced motion">
            <Button
              size={size}
              variant="outline"
              onClick={() => controls.setReducedMotionPreview(!controls.reducedMotionPreview)}
            >
              Toggle reduced-motion preview
            </Button>
            <p className="mt-2 mb-0 text-xs text-muted-foreground">
              Studio attribute data-reduced-motion collapses CSS transitions; Motion hooks also check
              useReducedMotion().
            </p>
          </StudioCard>
          <StudioCard title="Contrast · names">
            <p className="m-0 text-sm text-muted-foreground">
              Icon-only controls keep aria-label. Semantic success/warning/info stay distinct from
              primary.
            </p>
          </StudioCard>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionHead
        title="Home Concepts"
        description="Three Personal Home directions — sample content only. Functional Home is unchanged."
      />
      <div className="exits-design-studio__grid">
        <StudioCard title="Open concepts gallery" wide>
          <p className="m-0 mb-3 text-sm text-muted-foreground">
            Editorial · Fintech · Action-first live on a dedicated DEV route with light/dark
            screenshots already targeted by Playwright.
          </p>
          <Button size={size} asChild>
            <Link to="/ui-standards/personal-concepts">Open /ui-standards/personal-concepts</Link>
          </Button>
        </StudioCard>
      </div>
    </div>
  );
}
