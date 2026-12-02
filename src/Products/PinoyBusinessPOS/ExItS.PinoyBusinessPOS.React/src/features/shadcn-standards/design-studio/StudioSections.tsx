import { lazy, Suspense, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronDown,
  Home,
  Menu,
  PanelLeft,
} from "lucide-react";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { StudioToastSection } from "@/features/shadcn-standards/design-studio/StudioToastSection";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { StudioPageTransitionsSection } from "@/features/shadcn-standards/design-studio/StudioPageTransitionsSection";
import { StudioSignatureBackgroundSection } from "@/features/shadcn-standards/design-studio/StudioSignatureBackgroundSection";
import { StudioSignatureFinancialSection } from "@/features/shadcn-standards/design-studio/StudioSignatureFinancialSection";
import { StudioAnimatedTodoSection } from "@/features/shadcn-standards/design-studio/StudioAnimatedTodoSection";
import { StudioMotionSheetSection } from "@/features/shadcn-standards/design-studio/StudioMotionSheetSection";
import { StudioSemanticColorsSection } from "@/features/shadcn-standards/design-studio/StudioSemanticColorsSection";
import { StudioColorTreatmentsSection } from "@/features/shadcn-standards/design-studio/StudioColorTreatmentsSection";
import { StudioButtonPlaygroundPage } from "@/features/shadcn-standards/design-studio/StudioButtonPlaygroundPage";
import { StudioMoreActionsSection } from "@/features/shadcn-standards/design-studio/StudioMoreActionsSection";
import { StudioCardPlaygroundPage } from "@/features/shadcn-standards/design-studio/StudioCardPlaygroundPage";
import { StudioCardSurfaceShowcase } from "@/features/shadcn-standards/design-studio/StudioCardSurfaceShowcase";
import { StudioFloatingCartBarPlayground } from "@/features/shadcn-standards/design-studio/StudioFloatingCartBarPlayground";
import { StudioProductCardPlayground } from "@/features/shadcn-standards/design-studio/StudioProductCardPlayground";
import { StudioFabPlaygroundPage } from "@/features/shadcn-standards/design-studio/StudioFabPlaygroundPage";
import { StudioFieldAppearanceCompare } from "@/features/shadcn-standards/design-studio/StudioFieldAppearanceCompare";
import { StudioInputPlaygroundPage } from "@/features/shadcn-standards/design-studio/StudioInputPlaygroundPage";
import { StudioOrderCommercePlayground } from "@/features/shadcn-standards/design-studio/StudioOrderCommercePlayground";
import { StudioCreditAvailabilityPlayground } from "@/features/shadcn-standards/design-studio/StudioCreditAvailabilityPlayground";
import { StudioQuantityWeightPlayground } from "@/features/shadcn-standards/design-studio/StudioQuantityWeightPlayground";
import { StudioSelectPlaygroundPage } from "@/features/shadcn-standards/design-studio/StudioSelectPlaygroundPage";
import { StudioTabsPlayground } from "@/features/shadcn-standards/design-studio/StudioTabsPlayground";
import { StudioSegmentedControlPlayground } from "@/features/shadcn-standards/design-studio/StudioSegmentedControlPlayground";
import { StudioFilterTabsPlayground } from "@/features/shadcn-standards/design-studio/StudioFilterTabsPlayground";
import { StudioQuickActionsPlayground } from "@/features/shadcn-standards/design-studio/StudioQuickActionsPlayground";
import { CountBadge } from "@/components/exits/CountChip";

const HomeV3NavStudioPreviewLazy = lazy(() =>
  import("@/features/personal/home-v3/HomeV3NavStudioPreview").then((m) => ({
    default: m.HomeV3NavStudioPreview,
  })),
);
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/shadcn/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shadcn/alert-dialog";
import { Checkbox } from "@/components/shadcn/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/shadcn/collapsible";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/shadcn/context-menu";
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
import { Progress } from "@/components/shadcn/progress";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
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
import { Textarea } from "@/components/shadcn/textarea";
import { ExitsCombobox } from "@/components/exits/ExitsCombobox";
import { StudioConfirmDialogSection } from "@/features/shadcn-standards/design-studio/StudioConfirmDialogSection";
import { StudioTooltipSection } from "@/features/shadcn-standards/design-studio/StudioTooltipSection";
import { ExitsKpiCard } from "@/components/exits/ExitsKpiCard";
import { ExitsMultiSelectField } from "@/components/exits/ExitsMultiSelectField";
import { ExitsSearchInput } from "@/components/exits/ExitsSearchInput";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { ExitsSelectField } from "@/components/exits/ExitsSelectField";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { Label } from "@/components/shadcn/label";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  SEMANTIC_OVERLAY_SHAPE,
  STUDIO_SHAPE_OPTIONS,
  type StudioShape,
} from "@/features/shadcn-standards/design-studio/studio-shapes";
import {
  StudioInheritControl,
  type InheritSource,
} from "@/features/shadcn-standards/design-studio/StudioInheritControl";
import { StudioChartsSection } from "@/features/shadcn-standards/design-studio/StudioChartsSection";
import { StudioTablesSection } from "@/features/shadcn-standards/design-studio/StudioTablesSection";
import { ExitsBreadcrumb } from "@/components/exits/ExitsBreadcrumb";
import { labelStudioShape } from "@/lib/design/exits-token-inheritance";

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
  type StudioComponentPanel,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";

const TOKEN_SWATCHES = [
  { name: "Background", varName: "var(--exs-background)" },
  { name: "Foreground", varName: "var(--exs-foreground)" },
  { name: "Card", varName: "var(--exs-card)" },
  { name: "Primary", varName: "var(--exs-primary)" },
  { name: "Muted", varName: "var(--exs-muted)" },
  { name: "Border", varName: "var(--exs-border)" },
  { name: "Success", varName: "var(--exs-success-solid)" },
  { name: "Danger", varName: "var(--exs-danger-solid)" },
  { name: "Warning", varName: "var(--exs-warning-solid)" },
  { name: "Info", varName: "var(--exs-info-solid)" },
  { name: "Neutral", varName: "var(--exs-neutral-solid)" },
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
  panel = null,
}: {
  section: StudioSectionId;
  component?: StudioComponentId | null;
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const exitsToast = useExitsToast();
  const size = controls.size;
  const reduceMotion = useReducedMotion() || controls.reducedMotionPreview;
  const [checked, setChecked] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [multiTags, setMultiTags] = useState<string[]>(["open"]);
  const [comboPerson, setComboPerson] = useState<string | null>("ana");
  const [selectStatus, setSelectStatus] = useState<string>("open");
  const [overlayShapeSource, setOverlayShapeSource] = useState<InheritSource>("auto");
  const [overlayCustomShape, setOverlayCustomShape] = useState<StudioShape>("soft");
  const overlayShape =
    overlayShapeSource === "auto" ? ("auto" as const) : overlayCustomShape;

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
                  design-system {controls.size} · {controls.density}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">btn {controls.buttonShape}</Badge>
                <Badge variant="secondary">field {controls.fieldShape}</Badge>
                <Badge variant="secondary">badge {controls.badgeShape}</Badge>
                <Badge variant="secondary">card semantic Soft</Badge>
                <Badge variant="secondary">overlay semantic Soft</Badge>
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
                <span className="text-foreground">Radix + CSS:</span> Sheet (side/bottom); Alert
                Dialog + Context Menu; Accordion / Progress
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

  if (section === "color-treatments") {
    return (
      <div data-testid="studio-color-treatments-section">
        <SectionHead
          title="Color Treatments & Icon Surfaces"
          description="Seven official appearance treatments for icon surfaces and chips. Elevation and Button Shape remain independent. Production Quick Actions use Vibrant Solid."
        />
        <div className="exits-design-studio__grid exits-design-studio__grid--wide">
          <StudioCard title="Treatments" wide>
            <StudioColorTreatmentsSection />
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
              Global shapes: button {controls.buttonShape}, field {controls.fieldShape}, badge{" "}
              {controls.badgeShape}. Card / container / overlay stay semantic Soft (Button Pill never
              capsules dashboards). Quick Action chips follow button. Elevation uses
              --exits-shadcn-elev-1/2.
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
              : `Previews use design-system size (${size}) and global Button/Field/Badge shapes. Cards and overlays use semantic Soft radii (local override in playgrounds). Real shared wrappers — Animate UI where wired (Dialog, Select, Menu, Popover, Tabs); Sheet stays Radix + CSS. Pick a component in the sidenav submenu to focus one card.`
          }
        />
        <div
          className={
            component
              ? "exits-design-studio__grid exits-design-studio__grid--component"
              : "exits-design-studio__grid exits-design-studio__grid--wide"
          }
        >
          {showStudioComponent(component, "buttons") ? (
            <StudioCard title="Button" wide componentId="buttons">
              <div data-testid="studio-button-animations">
                <StudioButtonPlaygroundPage panel={panel} />
              </div>
              <div className="mt-8 border-t border-border/60 pt-6">
                <StudioMoreActionsSection />
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "inputs") ? (
            <StudioCard title="Input · search · textarea" wide componentId="inputs">
              <div data-testid="studio-input-focus-animations" className="space-y-4">
                <StudioInputPlaygroundPage panel={panel} />
                <div className="grid gap-3 sm:grid-cols-2" data-testid="studio-search-textarea">
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-search">Search</Label>
                    <ExitsSearchInput
                      id="studio-search"
                      placeholder="Search people"
                      size={size === "sm" || size === "lg" ? size : "default"}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="studio-textarea">Notes</Label>
                    <Textarea
                      id="studio-textarea"
                      placeholder="Optional notes"
                      size={size === "sm" || size === "lg" ? size : "default"}
                    />
                  </div>
                </div>
                <div className="border-t border-border/60 pt-4">
                  <StudioFieldAppearanceCompare />
                </div>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "quantity-weight") ? (
            <StudioCard
              title="Quantity & Weight Input"
              wide
              componentId="quantity-weight"
            >
              <StudioQuantityWeightPlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "selects") ? (
            <StudioCard title="Select · multi · combobox" wide componentId="selects">
              <div data-testid="studio-select-section" className="space-y-4">
                <StudioSelectPlaygroundPage panel={panel} />
                <div
                  className="grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-2 lg:grid-cols-4"
                  data-testid="studio-select-related"
                >
                  <div className="space-y-1.5">
                    <Label>Ordinary select</Label>
                    <ExitsSelect
                      value={selectStatus}
                      onChange={setSelectStatus}
                      aria-label="Status"
                      testId="studio-ordinary-select"
                      options={[
                        { value: "open", label: "Open" },
                        { value: "settled", label: "Settled" },
                        { value: "shared", label: "Shared" },
                        { value: "overdue", label: "Overdue" },
                      ]}
                    />
                    <p className="m-0 text-xs text-muted-foreground">
                      Short lists · no search · 2px panel
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Searchable combobox</Label>
                    <ExitsSelectField
                      value={selectStatus}
                      onChange={(next) => setSelectStatus(next ?? "")}
                      aria-label="Status searchable"
                      searchPlaceholder="Search status…"
                      data-testid="studio-searchable-select"
                      options={[
                        { value: "open", label: "Open" },
                        { value: "settled", label: "Settled" },
                        { value: "shared", label: "Shared" },
                        { value: "overdue", label: "Overdue" },
                        { value: "draft", label: "Draft" },
                        { value: "archived", label: "Archived" },
                        { value: "pending", label: "Pending review" },
                        { value: "hold", label: "On hold" },
                      ]}
                    />
                    <p className="m-0 text-xs text-muted-foreground">
                      Integrated field search · autofocus · Escape keeps value
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Multi-select</Label>
                    <ExitsMultiSelectField
                      value={multiTags}
                      onChange={setMultiTags}
                      aria-label="Status filters"
                      searchable
                      searchPlaceholder="Filter status…"
                      data-testid="studio-multi-select"
                      options={[
                        { value: "open", label: "Open" },
                        { value: "settled", label: "Settled" },
                        { value: "shared", label: "Shared" },
                        { value: "overdue", label: "Overdue" },
                        { value: "draft", label: "Draft" },
                        { value: "archived", label: "Archived" },
                      ]}
                    />
                    <p className="m-0 text-xs text-muted-foreground">
                      Integrated search · checkboxes · hover glide
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Combobox · creatable</Label>
                    <ExitsCombobox
                      value={comboPerson}
                      onChange={setComboPerson}
                      creatable
                      aria-label="Person"
                      data-testid="studio-combobox"
                      options={[
                        { value: "ana", label: "Ana Reyes" },
                        { value: "ben", label: "Ben Cruz" },
                        { value: "cara", label: "Cara Lim" },
                      ]}
                    />
                    <p className="m-0 text-xs text-muted-foreground">
                      Field search · create free text
                    </p>
                  </div>
                </div>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "badges") ? (
            <StudioCard title="Badges" componentId="badges">
              <p className="mb-3 text-xs text-muted-foreground">
                Badge Foundation · <code>ext badge foundation global-default</code> · default Soft ·
                SM 24 / 12px / 600 · shape Auto · Soft has no visible border. Solid = Apple Accent +
                white. Sentence-case labels.
              </p>
              <div className="space-y-5">
                {(
                  [
                    ["soft", "Soft · default"],
                    ["solid", "Solid · Accent + white"],
                    ["outline", "Outline"],
                  ] as const
                ).map(([appearance, label]) => (
                  <div key={appearance} className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {label}
                    </p>
                    <div className="exits-badge-group">
                      {(
                        [
                          ["success", "Success"],
                          ["warning", "Warning"],
                          ["danger", "Danger"],
                          ["info", "Info"],
                          ["neutral", "Neutral"],
                        ] as const
                      ).map(([tone, caption]) => (
                        <Badge
                          key={`${appearance}-${tone}`}
                          size="sm"
                          tone={tone}
                          appearance={appearance}
                        >
                          {caption}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Size ladder (Soft · success)
                  </p>
                  <div className="exits-badge-group">
                    {(
                      [
                        ["xs", "Extra small"],
                        ["sm", "Small"],
                        ["md", "Medium"],
                      ] as const
                    ).map(([size, caption]) => (
                      <Badge key={size} size={size} tone="success" appearance="soft">
                        {caption}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 border-t border-border/60 pt-4">
                  <p className="m-0 text-xs text-muted-foreground">
                    Count Badge · <code>ext count-badge circle-pill global-default</code> ·
                    <strong>1 digit = circle</strong> · <strong>2+ digits = pill</strong> ·
                    opaque solid paint (no glass) · standalone 22 / 12 / 600.
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Geometry · 1 · 2 · 12 · 99 · 99+
                    </p>
                    <div className="exits-badge-group items-center">
                      <CountBadge count={1} />
                      <CountBadge count={2} />
                      <CountBadge count={12} />
                      <CountBadge count={99} />
                      <CountBadge count={150} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Normal · Urgent
                    </p>
                    <div className="exits-badge-group items-center">
                      <CountBadge count={3} />
                      <CountBadge count={12} />
                      <CountBadge count={3} urgent />
                      <CountBadge count={12} urgent />
                      <CountBadge count={99} urgent />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Navigation · Filter · Quick Action overlay
                    </p>
                    <div className="exits-badge-group items-center">
                      <CountBadge count={2} tone="primary" size="standalone" />
                      <CountBadge count={5} tone="neutral" size="lg" />
                      <CountBadge count={1} size="md" overlay />
                      <CountBadge count={12} size="md" overlay />
                      <CountBadge count={99} size="lg" overlay />
                      <CountBadge count={150} size="xl" overlay />
                      <CountBadge count={7} size="md" overlay urgent />
                    </div>
                  </div>
                </div>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "quick-actions") ? (
            <StudioCard title="Quick Actions" wide componentId="quick-actions">
              <StudioQuickActionsPlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "controls") ? (
            <StudioCard
              title="Controls · radio · progress · accordion · segmented"
              componentId="controls"
            >
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
                  Include settled balances
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={enabled} onCheckedChange={setEnabled} />
                  Notify on payment
                </label>
                <div className="space-y-2" data-testid="studio-radio-group">
                  <Label>Settlement</Label>
                  <RadioGroup defaultValue="partial" className="gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <RadioGroupItem value="full" id="studio-radio-full" />
                      Full
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <RadioGroupItem value="partial" id="studio-radio-partial" />
                      Partial
                    </label>
                  </RadioGroup>
                </div>
                <div className="space-y-2" data-testid="studio-progress">
                  <Label>Collection progress</Label>
                  <Progress value={62} />
                </div>
                <ExitsSegmentedControl
                  id="studio-controls-segment"
                  label="View"
                  value={enabled ? "open" : "all"}
                  onChange={(v) => setEnabled(v === "open")}
                  options={[
                    { value: "all", label: "All" },
                    { value: "open", label: "Open" },
                  ]}
                />
                <Accordion type="single" collapsible className="w-full" data-testid="studio-accordion">
                  <AccordionItem value="policy">
                    <AccordionTrigger>Lending policy</AccordionTrigger>
                    <AccordionContent>
                      Shared Accordion — keyboard accessible expand/collapse.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="fees">
                    <AccordionTrigger>Fees</AccordionTrigger>
                    <AccordionContent>No synthetic fee amounts in Studio samples.</AccordionContent>
                  </AccordionItem>
                </Accordion>
                <StudioTooltipSection />
                <StudioToastSection />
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
          {showStudioComponent(component, "order-commerce") ? (
            <StudioCard
              title="Order Commerce · Title Icon · Summary · Progress"
              wide
              componentId="order-commerce"
              description="Card Title Icon solid vibrant · Compact Order Summary · Order Progress lifecycle."
            >
              <StudioOrderCommercePlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "credit-availability") ? (
            <StudioCard
              title="Credit Availability · Utang projected remaining"
              wide
              componentId="credit-availability"
              description="Available credit hero · remaining % · Soft Neutral pill progress · projected after order. Informational only."
            >
              <StudioCreditAvailabilityPlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "cards") ? (
            <StudioCard title="Card · KPI" wide componentId="cards">
              <div data-testid="studio-card-animations" className="space-y-4">
                <StudioCardPlaygroundPage panel={panel} />
                <div
                  className="rounded-[var(--exs-radius-container,1rem)] border border-border/70 p-3 sm:p-4"
                  data-testid="studio-product-card-section"
                >
                  <h3 className="m-0 mb-2 text-sm font-semibold">
                    Product Card (shared) · Compact shopping tile
                  </h3>
                  <StudioProductCardPlayground />
                </div>
                <div
                  className="rounded-[var(--exs-radius-container,1rem)] border border-border/70 p-3 sm:p-4"
                  data-testid="studio-floating-cart-section"
                >
                  <h3 className="m-0 mb-2 text-sm font-semibold">
                    Floating Cart Bar (shared) · scroll minimize
                  </h3>
                  <StudioFloatingCartBarPlayground />
                </div>
                <div className="grid gap-3 sm:grid-cols-2" data-testid="studio-kpi-cards">
                  <ExitsKpiCard
                    title="I lent"
                    description="Outstanding total"
                    amount={12450}
                    caption="Shared KPI card — static amount"
                  />
                  <ExitsKpiCard title="I owe" amount={3200.5} caption="Tabular numerals" />
                </div>
                <div
                  className="rounded-[var(--exs-radius-container,1rem)] border border-border/70 p-3 sm:p-4"
                  data-testid="studio-card-surface-collection"
                >
                  <h3 className="m-0 mb-2 text-sm font-semibold">Card surface styles</h3>
                  <StudioCardSurfaceShowcase />
                </div>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "overlays") ? (
            <StudioCard title="Overlays" componentId="overlays">
              <div className="mb-3 max-w-sm" data-testid="studio-overlay-shape-inherit">
                <StudioInheritControl
                  title="Shape"
                  source={overlayShapeSource}
                  onSourceChange={setOverlayShapeSource}
                  resolvedLabel={labelStudioShape(SEMANTIC_OVERLAY_SHAPE)}
                  customValue={overlayCustomShape}
                  onCustomValueChange={setOverlayCustomShape}
                  options={STUDIO_SHAPE_OPTIONS}
                  testId="studio-overlay-shape-inherit-control"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Local only — does not change Appearance. Auto = semantic Soft (
                  {labelStudioShape(SEMANTIC_OVERLAY_SHAPE)}).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size={size} variant="outline">
                      Dialog
                    </Button>
                  </DialogTrigger>
                  <DialogContent shape={overlayShape}>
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
                  <SheetContent side="right" shape={overlayShape}>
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
                      Standard Sheet
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="bottom" appearance="standard" shape={overlayShape}>
                    <SheetHeader>
                      <SheetTitle>Standard bottom sheet</SheetTitle>
                      <SheetDescription>
                        Edge-docked · top radius only · default dim + light blur.
                      </SheetDescription>
                    </SheetHeader>
                  </SheetContent>
                </Sheet>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button size={size} variant="secondary">
                      <Menu className="size-4" aria-hidden />
                      Floating Sheet
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="bottom"
                    appearance="floating"
                    shape={overlayShape}
                    className="gap-0 p-4"
                  >
                    <div
                      className="mx-auto mb-3 h-1 w-8 rounded-full bg-muted-foreground/35"
                      aria-hidden
                    />
                    <SheetHeader className="p-0 pe-0">
                      <SheetTitle>Floating bottom sheet</SheetTitle>
                      <SheetDescription>
                        12px margins · 24px radius · max 420px · dim without blur.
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
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size={size} variant="destructive" data-testid="studio-alert-dialog-trigger">
                      Alert dialog
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent data-testid="studio-alert-dialog" shape={overlayShape}>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirm action?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Shared Alert Dialog — focus trapped, Escape cancels.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <StudioConfirmDialogSection />
                <ContextMenu>
                  <ContextMenuTrigger asChild>
                    <Button size={size} variant="outline" data-testid="studio-context-menu-trigger">
                      Right-click me
                    </Button>
                  </ContextMenuTrigger>
                  <ContextMenuContent data-testid="studio-context-menu">
                    <ContextMenuItem>Edit</ContextMenuItem>
                    <ContextMenuItem>Archive</ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
                <Button
                  size={size}
                  onClick={() => exitsToast.success("Toast ready")}
                  data-testid="studio-overlay-toast"
                >
                  Toast
                </Button>
              </div>
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "tabs") ? (
            <StudioCard
              title="Tabs"
              wide
              componentId="tabs"
              description="Navigation Tabs — Underline family · sections · shared overflow · independent animations."
            >
              <StudioTabsPlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "segmented-control") ? (
            <StudioCard
              title="Segmented Control"
              wide
              componentId="segmented-control"
              description="Closely related views — Solid default · equal-width track · Motion sliding pill."
            >
              <StudioSegmentedControlPlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "filter-tabs") ? (
            <StudioCard
              title="Filter Tabs"
              wide
              componentId="filter-tabs"
              description="Filter one record collection — Soft Solid default · content widths · counts · overflow chevrons."
            >
              <StudioFilterTabsPlayground />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "fab") ? (
            <StudioCard title="FAB · Speed Dial" wide componentId="fab">
              <StudioFabPlaygroundPage panel={panel} />
            </StudioCard>
          ) : null}
          {showStudioComponent(component, "empty") ? (
            <StudioCard title="Empty States" componentId="empty">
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
          description="Studio shell patterns: 56px compact Top Bar, floating pill bottom dock + animated More/X (left SideNav drawer), collapsible desktop sidebar. Live shared PersonalHomeV3Sidebar — minimal account header and workspace switch footer."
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
              True floating overlay (60px expanded / 48px minimized, viewport−24px wide, 6px bottom
              clearance) with equal-height More. Content scrolls behind the dock — no reserved bottom
              strip. Studio Home V3 mounts the same <code>ExitsMobileBottomNav</code>.
            </p>
          </StudioCard>
          <StudioCard title="Home V3 · Personal navigation" wide>
            <p className="m-0 mb-3 text-sm text-muted-foreground">
              Minimal 76px account header and 60px workspace switch footer. Option A leading active
              ring via shared <code>ExitsNavActiveIndicator</code> (main + submenu). Floating More
              morphs to X (180ms) above a sharp 8% dim backdrop — one{" "}
              <code>PersonalHomeV3Sidebar</code> for desktop rail and left mobile drawer. Studio
              fixture counts are illustrative only.
            </p>
            <Suspense fallback={<Skeleton className="h-48 w-full" />}>
              <HomeV3NavStudioPreviewLazy />
            </Suspense>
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
        <StudioMotionSheetSection />
        <div className="exits-design-studio__grid exits-design-studio__grid--wide mt-4">
          <div className="md:col-span-2 xl:col-span-3">
            <ShadcnMotionShowcase />
          </div>
          <StudioCard title="Press feedback">
            <motion.div {...(reduceMotion ? {} : exitsPress)}>
              <Button
                size={size}
                onClick={() =>
                  exitsToast.info("Press", "whileTap scale 0.98")
                }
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

  if (section === "page-transitions") {
    return <StudioPageTransitionsSection />;
  }

  if (section === "signature-financial") {
    return <StudioSignatureFinancialSection />;
  }

  if (section === "signature-background") {
    return <StudioSignatureBackgroundSection />;
  }

  if (section === "animated-todo") {
    return <StudioAnimatedTodoSection />;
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
              True floating pill overlay (Animate UI Bottom Navigation + ExItS chrome): wide expanded
              dock, compact minimized (~236px), equal-height More, 6px + safe-area clearance. Scroll
              minimize on PersonalShell primary scroller (~24px hysteresis). See Navigation → Home V3.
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
