import { useMemo, useState } from "react";
import { Input } from "@/components/shadcn/input";
import {
  INPUT_FOCUS_MOTION_DEFAULT,
  INPUT_FOCUS_MOTION_LABELS,
  INPUT_FOCUS_MOTION_PRESETS,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import { Label } from "@/components/shadcn/label";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { ExitsSortToggle, type ExitsSortDirection } from "@/components/exits/ExitsSortToggle";
import {
  ExitsUserButton,
  type ExitsUserButtonAction,
} from "@/components/exits/ExitsUserButton";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { PERSONAL_TOP_BAR_EXTENSION_DEFAULT_COMMAND } from "@/features/ui-standards/personal-top-bar-extension-global-default";
import { USER_BUTTON_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/user-button-global-default";
import "@/features/personal/personal-top-bar-extension.css";
import {
  ExitsQuickActions,
  type ExitsQuickActionItem,
} from "@/components/exits/ExitsQuickActions";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
  ExitsCleanListSummary,
} from "@/components/exits/ExitsCleanList";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { CLEAN_LIST_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/clean-list-global-default";
import {
  ArchiveRestore,
  ArrowDownLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  LogOut,
  RotateCcw,
  Settings,
  Store,
  UserRound,
  Users,
} from "lucide-react";
import { ExitsSearchInput } from "@/components/exits/ExitsSearchInput";
import { ExitsAmountTransitionPanel } from "@/components/exits/ExitsAmountTransitionPanel";
import { ExitsLargeCurrencyInput } from "@/components/exits/ExitsLargeCurrencyInput";
import { AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/amount-transition-panel-global-default";
import { LARGE_CURRENCY_INPUT_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/large-currency-input-global-default";
import {
  formatMoneyAmountInput,
  normalizeMoneyAmountTyping,
  parseMoneyAmountInput,
} from "@/lib/money-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Button } from "@/components/shadcn/button";
import { formatJsxProps } from "@/features/ui-standards/copyUiSnippet";
import {
  StudioComponentPlayground,
  StudioPropGroup,
} from "@/features/shadcn-standards/design-studio/StudioComponentPlayground";
import {
  StudioInheritControl,
  type InheritSource,
} from "@/features/shadcn-standards/design-studio/StudioInheritControl";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { STUDIO_SHAPE_OPTIONS, type StudioShape } from "@/features/shadcn-standards/design-studio/studio-shapes";
import type { StudioComponentPanel } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import {
  labelStudioShape,
  mapAppearanceToControlSize,
  type ExitsSizeToken,
} from "@/lib/design/exits-token-inheritance";

const TYPES = ["text", "search", "password", "number", "email"] as const;

const SIZE_OPTIONS: { value: ExitsSizeToken; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "default", label: "Default" },
  { value: "lg", label: "Large" },
];

/** Live production expandable search — Motion shared-layout morph (Auto default). */
function StudioExpandableSearchSample() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ExitsExpandableSearch
        layoutGroupId="studio-input-expandable-auto"
        value={query}
        onValueChange={setQuery}
        expanded={expanded}
        onExpandedChange={setExpanded}
        label="Search"
        placeholder="Search tasks…"
        data-testid="studio-expandable-search"
      />
      <div
        className="flex flex-wrap gap-2"
        data-testid="studio-input-shape-auto-soft-pill"
      >
        <Input
          shape="auto"
          placeholder="Auto"
          aria-label="Auto field"
          data-testid="studio-input-shape-auto"
          className="w-28"
        />
        <Input
          shape="soft"
          placeholder="Soft"
          aria-label="Soft field"
          data-testid="studio-input-shape-soft"
          className="w-28"
        />
        <Input
          shape="pill"
          placeholder="Pill"
          aria-label="Pill field"
          data-testid="studio-input-shape-pill"
          className="w-28"
        />
      </div>
    </div>
  );
}

/** Live User Button morph (production ExitsUserButton). */
function StudioUserButtonSample() {
  const actions: ExitsUserButtonAction[] = [
    {
      id: "profile",
      label: "My profile",
      Icon: UserRound,
      onSelect: () => undefined,
      testId: "studio-user-button-profile",
    },
    {
      id: "settings",
      label: "Settings",
      Icon: Settings,
      onSelect: () => undefined,
      testId: "studio-user-button-settings",
    },
    {
      id: "sign-out",
      label: "Sign out",
      Icon: LogOut,
      destructive: true,
      onSelect: () => undefined,
      testId: "studio-user-button-sign-out",
    },
  ];

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-muted-foreground text-xs">
        {USER_BUTTON_GLOBAL_DEFAULT_COMMAND} — panel anchors to the avatar right edge and expands
        down + left (12px viewport clearance; width clamps on narrow screens).
      </p>
      <div
        className="relative flex h-56 w-full items-start justify-end overflow-hidden rounded-md border border-border bg-muted/30 p-3"
        data-testid="studio-user-button-demo"
      >
        <ExitsUserButton
          displayName="Ada Lovelace"
          email="ada@exits.local"
          initials="AL"
          actions={actions}
          testId="studio-user-button"
        />
      </div>
    </div>
  );
}

/** Live Top Bar Extension (outside PersonalShell → inline; silk-stationary). */
function StudioTopBarExtensionSample() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <p className="text-muted-foreground text-xs">
        {PERSONAL_TOP_BAR_EXTENSION_DEFAULT_COMMAND} — silk stays stationary while
        records scroll.
      </p>
      <div
        className="studio-topbar-extension-demo overflow-hidden rounded-md border border-border"
        data-testid="studio-topbar-extension-demo"
      >
        <div
          className="personal-top-bar personal-top-bar--extended personal-crystal-screen"
          data-testid="studio-topbar-extension-chrome"
          data-scrolled={scrolled ? "true" : "false"}
          data-extended="true"
          data-silk-cover="synchronized"
          data-signature-silk="true"
          style={{ position: "relative" }}
        >
          <div
            className="exits-signature-background exits-signature-background--topbar-sync"
            aria-hidden
            data-testid="studio-topbar-extension-silk"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              pointerEvents: "none",
            }}
          />
          <div className="relative z-[1] px-3 py-2 text-sm font-semibold">To-do</div>
          <div className="personal-top-bar__extension relative z-[1]">
            <PersonalTopBarExtension data-testid="studio-topbar-extension">
              <ExitsExpandableSearch
                layoutGroupId="studio-topbar-extension-search"
                collapsedWidth="100%"
                value={query}
                onValueChange={setQuery}
                expanded={expanded}
                onExpandedChange={setExpanded}
                label="Search"
                placeholder="Search records…"
                data-testid="studio-topbar-extension-search"
              />
              <div className="text-muted-foreground flex gap-2 text-xs">
                <span className="bg-muted rounded-full px-2 py-1">All</span>
                <span className="bg-muted rounded-full px-2 py-1">Active</span>
                <span className="bg-muted rounded-full px-2 py-1">Done</span>
              </div>
            </PersonalTopBarExtension>
          </div>
        </div>
        <div
          data-primary-scroll="true"
          data-testid="studio-topbar-extension-scroll"
          style={{ maxHeight: 160, overflow: "auto" }}
          onScroll={(event) => {
            setScrolled(event.currentTarget.scrollTop > 0);
          }}
        >
          <div
            className="personal-shell__scroll-top-sentinel"
            data-testid="personal-shell-scroll-top-sentinel"
            aria-hidden
          />
          <div className="text-muted-foreground space-y-2 px-3 pb-4 text-sm">
            {Array.from({ length: 12 }, (_, index) => (
              <div
                key={index}
                className="border-border/60 border-b py-2"
                data-testid={`studio-topbar-extension-row-${index}`}
              >
                Sample record {index + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const STUDIO_QUICK_ACTIONS: ExitsQuickActionItem[] = [
  {
    id: "business",
    tone: "business",
    label: "Business",
    Icon: BriefcaseBusiness,
    onClick: () => undefined,
  },
  {
    id: "lent",
    tone: "lent",
    label: "Lent",
    Icon: ArrowUpRight,
    badge: 3,
    onClick: () => undefined,
  },
  {
    id: "owe",
    tone: "owe",
    label: "Owe",
    Icon: ArrowDownLeft,
    badge: 1,
    onClick: () => undefined,
  },
  {
    id: "stores",
    tone: "stores",
    label: "Stores",
    Icon: Store,
    onClick: () => undefined,
  },
  {
    id: "people",
    tone: "people",
    label: "People",
    Icon: Users,
    badge: 12,
    onClick: () => undefined,
  },
];

/** Live production Home / Utang quick-action strip. */
function StudioQuickActionsSample() {
  return (
    <ExitsQuickActions
      ariaLabel="Quick actions"
      testId="studio-quick-actions"
      actions={STUDIO_QUICK_ACTIONS}
    />
  );
}

/** Live production A–Z / Z–A sort toggle. */
function StudioSortToggleSample() {
  const [direction, setDirection] = useState<ExitsSortDirection>("asc");

  return (
    <div className="flex items-center gap-2">
      <ExitsSortToggle
        direction={direction}
        onDirectionChange={setDirection}
        nextActionWhenAsc="Sort Z to A"
        nextActionWhenDesc="Sort A to Z"
        data-testid="studio-sort-toggle"
      />
      <span className="text-sm text-muted-foreground tabular-nums">
        {direction === "asc" ? "A–Z" : "Z–A"}
      </span>
    </div>
  );
}

/** Live production Clean List foundation (Deleted contacts recipe). */
function StudioCleanListSample() {
  return (
    <ExitsCleanList
      ownInlineInset={false}
      className="w-full max-w-md border-0 p-0"
      data-testid="studio-clean-list"
    >
      <ExitsCleanListSummary icon={ArchiveRestore} countLabel="2 deleted contacts" />
      <ExitsCleanListRows>
        <ExitsCleanListRow>
          <PersonAvatar name="Sample Local" size="directory" soft className="exits-clean-list__avatar" />
          <ExitsCleanListRowMain title="Sample Local" meta="Deleted 30 Nov 2026" />
          <ExitsCleanListRowTrailing>
            <Button type="button" size="md" variant="soft" tone="primary">
              <RotateCcw aria-hidden />
              Restore
            </Button>
          </ExitsCleanListRowTrailing>
        </ExitsCleanListRow>
        <ExitsCleanListRow>
          <PersonAvatar name="Another Local" size="directory" soft className="exits-clean-list__avatar" />
          <ExitsCleanListRowMain title="Another Local" meta="Deleted 12 Oct 2026" />
          <ExitsCleanListRowTrailing>
            <Button type="button" size="md" variant="soft" tone="primary">
              <RotateCcw aria-hidden />
              Restore
            </Button>
          </ExitsCleanListRowTrailing>
        </ExitsCleanListRow>
      </ExitsCleanListRows>
      <p className="m-0 text-[11px] text-muted-foreground">{CLEAN_LIST_GLOBAL_DEFAULT_COMMAND}</p>
    </ExitsCleanList>
  );
}

function StudioLargeCurrencySample() {
  const [amount, setAmount] = useState("1,250.00");
  return (
    <ExitsLargeCurrencyInput
      label="Amount"
      labelRequired
      value={amount}
      aria-label="Large currency sample"
      data-testid="studio-large-currency-input"
      onChange={(event) =>
        setAmount(normalizeMoneyAmountTyping(event.target.value))
      }
      onBlur={() => {
        setAmount(
          formatMoneyAmountInput(parseMoneyAmountInput(amount) ?? 0),
        );
      }}
    />
  );
}

function StudioAmountTransitionSample() {
  return (
    <div className="w-full max-w-md space-y-2" data-testid="studio-amount-transition">
      <p className="m-0 text-xs text-muted-foreground">
        {AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND}
      </p>
      <ExitsAmountTransitionPanel
        fromLabel="Settlement amount"
        toLabel="Balance after settle"
        fromAmount={1250}
        toAmount={0}
        tone="primary"
        testId="studio-amount-transition-panel"
      />
    </div>
  );
}

export function StudioInputPlaygroundPage({
  panel,
}: {
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const [focusSource, setFocusSource] = useState<InheritSource>("auto");
  const [customFocusMotion, setCustomFocusMotion] = useState<InputFocusMotion>(
    INPUT_FOCUS_MOTION_DEFAULT,
  );
  const [type, setType] = useState<(typeof TYPES)[number]>("text");
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [required, setRequired] = useState(false);
  const [value, setValue] = useState("");
  const [shapeSource, setShapeSource] = useState<InheritSource>("auto");
  const [customShape, setCustomShape] = useState<StudioShape>("soft");
  const [sizeSource, setSizeSource] = useState<InheritSource>("auto");
  const [customSize, setCustomSize] = useState<ExitsSizeToken>("default");

  const shape = shapeSource === "auto" ? ("auto" as const) : customShape;
  const size = sizeSource === "auto" ? ("auto" as const) : customSize;
  const focusMotion =
    focusSource === "auto" ? ("auto" as const) : customFocusMotion;
  const resolvedGlobalSize = mapAppearanceToControlSize({
    size: controls.size,
    density: controls.density,
  });
  const resolvedGlobalFocus = controls.fieldFocusMotion;

  const jsx = useMemo(() => {
    const props = formatJsxProps({
      type: type === "text" ? undefined : type,
      size: sizeSource === "auto" ? undefined : customSize === "default" ? undefined : customSize,
      shape: shapeSource === "auto" ? undefined : customShape,
      focusMotion: focusSource === "auto" ? undefined : customFocusMotion,
      disabled: disabled || undefined,
      readOnly: readOnly || undefined,
      required: required || undefined,
      "aria-invalid": invalid || undefined,
      placeholder: "Jordan Reyes",
    });
    if (!props) return `<Input placeholder="Jordan Reyes" />`;
    return `<Input\n${props}\n/>`;
  }, [
    customFocusMotion,
    customShape,
    customSize,
    disabled,
    focusSource,
    invalid,
    readOnly,
    required,
    shapeSource,
    sizeSource,
    type,
  ]);

  return (
    <StudioComponentPlayground
      testId="studio-input-page"
      usageTestId="studio-input-focus-animations-usage"
      title="Input"
      description="Unified Field Foundation — opaque solid surface (light white / dark card) · Auto shape · 40px · Signature Accent Edge. Custom overrides one property. Required * uses Label required."
      meta={`ext field appearance global-default · opaque solid · ext field focus signature-accent-edge · ${LARGE_CURRENCY_INPUT_GLOBAL_DEFAULT_COMMAND} · components/shadcn/input`}
      panel={panel}
      previewAlign="start"
      gallery={[
        {
          id: "basic",
          caption: "Text",
          span: 2,
          node: (
            <Input size={size} shape={shape} placeholder="Jordan Reyes" aria-label="Basic" />
          ),
        },
        {
          id: "search",
          caption: "Search",
          span: 2,
          node: (
            <ExitsSearchInput
              size={size}
              shape={shape}
              placeholder="Search…"
              aria-label="Search sample"
              data-testid="studio-input-search"
              clearable={false}
            />
          ),
        },
        {
          id: "large-currency",
          caption: "Large Currency Input (shared)",
          span: 2,
          node: <StudioLargeCurrencySample />,
        },
        {
          id: "amount-transition",
          caption: "Amount Transition Panel (shared)",
          span: 2,
          node: <StudioAmountTransitionSample />,
        },
        {
          id: "expandable-search",
          caption: "Expandable Search (shared)",
          span: 2,
          node: <StudioExpandableSearchSample />,
        },
        {
          id: "topbar-extension",
          caption: "Top Bar Extension (shared)",
          span: 2,
          node: <StudioTopBarExtensionSample />,
        },
        {
          id: "user-button",
          caption: "User Button morph (shared)",
          span: 2,
          node: <StudioUserButtonSample />,
        },
        {
          id: "sort-toggle",
          caption: "Sort Toggle (shared)",
          node: <StudioSortToggleSample />,
        },
        {
          id: "quick-actions",
          caption: "Quick Actions (shared)",
          span: 2,
          node: <StudioQuickActionsSample />,
        },
        {
          id: "clean-list",
          caption: "Clean List (shared) · Responsive Records mobile default",
          span: 2,
          node: <StudioCleanListSample />,
        },
        {
          id: "required",
          caption: "Required *",
          node: (
            <div className="studio-cp__preview-field space-y-1.5">
              <Label htmlFor="studio-input-gallery-required" required>
                Display name
              </Label>
              <Input
                id="studio-input-gallery-required"
                size={size}
                shape={shape}
                required
                aria-required
                placeholder="Jordan Reyes"
                data-testid="studio-input-required"
              />
            </div>
          ),
        },
        {
          id: "invalid",
          caption: "Invalid",
          node: (
            <Input
              size={size}
              shape={shape}
              aria-invalid
              defaultValue="abc"
              aria-label="Invalid"
            />
          ),
        },
        {
          id: "disabled",
          caption: "Disabled",
          node: <Input size={size} shape={shape} placeholder="Disabled" disabled />,
        },
        ...INPUT_FOCUS_MOTION_PRESETS.map((preset) => ({
          id: `focus-${preset}`,
          caption: `focusMotion="${preset}"`,
          span: 2 as const,
          node: (
            <Input
              size={size}
              shape={shape}
              focusMotion={preset}
              placeholder={`Focus · ${preset}`}
              aria-label={`Focus ${preset}`}
              data-testid={`studio-input-focus-${preset}`}
            />
          ),
        })),
      ]}
      preview={
        <div className="studio-cp__preview-field space-y-1.5">
          <Label htmlFor="studio-input-focus-live" required={required}>
            Display name
          </Label>
          <Input
            id="studio-input-focus-live"
            size={size}
            shape={shape}
            type={type}
            focusMotion={focusMotion}
            placeholder="Focus this field…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={disabled}
            readOnly={readOnly}
            required={required || undefined}
            aria-required={required || undefined}
            aria-invalid={invalid || undefined}
            data-testid="studio-input-focus-animations-live"
          />
          {invalid ? (
            <p className="m-0 text-xs text-destructive">Enter a valid value.</p>
          ) : (
            <p className="m-0 text-xs text-muted-foreground">
              focusMotion=&quot;{focusMotion}&quot; · shape {shapeSource}
              {required ? " · required" : ""}
            </p>
          )}
        </div>
      }
      controls={
        <>
          <StudioPropGroup title="Inheritance">
            <StudioInheritControl
              title="Shape"
              source={shapeSource}
              onSourceChange={setShapeSource}
              resolvedLabel={labelStudioShape(controls.fieldShape)}
              customValue={customShape}
              onCustomValueChange={setCustomShape}
              options={STUDIO_SHAPE_OPTIONS}
              testId="studio-input-shape-inherit"
            />
            <StudioInheritControl
              title="Size"
              source={sizeSource}
              onSourceChange={setSizeSource}
              resolvedLabel={resolvedGlobalSize}
              customValue={customSize}
              onCustomValueChange={setCustomSize}
              options={SIZE_OPTIONS}
              testId="studio-input-size-inherit"
            />
            <StudioInheritControl
              title="Focus"
              source={focusSource}
              onSourceChange={setFocusSource}
              resolvedLabel={INPUT_FOCUS_MOTION_LABELS[resolvedGlobalFocus]}
              customValue={customFocusMotion}
              onCustomValueChange={setCustomFocusMotion}
              options={INPUT_FOCUS_MOTION_PRESETS.map((value) => ({
                value,
                label: INPUT_FOCUS_MOTION_LABELS[value],
              }))}
              testId="studio-input-focus-inherit"
            />
          </StudioPropGroup>
          <StudioPropGroup title="Appearance">
            <div className="studio-cp__prop-grid">
              <div className="space-y-1">
                <Label htmlFor="studio-input-type">Type</Label>
                <Select
                  value={type}
                  onValueChange={(v) => setType(v as (typeof TYPES)[number])}
                >
                  <SelectTrigger id="studio-input-type" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Motion (legacy preset control)">
            <div className="space-y-1">
              <Label htmlFor="studio-input-focus-preset">
                Focus animation (Custom shortcut)
              </Label>
              <Select
                value={
                  focusSource === "auto"
                    ? resolvedGlobalFocus
                    : customFocusMotion
                }
                onValueChange={(v) => {
                  setFocusSource("custom");
                  setCustomFocusMotion(v as InputFocusMotion);
                }}
              >
                <SelectTrigger
                  id="studio-input-focus-preset"
                  size="sm"
                  data-testid="studio-input-focus-animations-preset"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INPUT_FOCUS_MOTION_PRESETS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {INPUT_FOCUS_MOTION_LABELS[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="States">
            <div className="studio-cp__prop-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={required}
                  onChange={(e) => setRequired(e.target.checked)}
                  data-testid="studio-input-focus-animations-required"
                />
                Required *
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={invalid}
                  onChange={(e) => setInvalid(e.target.checked)}
                  data-testid="studio-input-focus-animations-invalid"
                />
                Invalid
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(e) => setDisabled(e.target.checked)}
                  data-testid="studio-input-focus-animations-disabled"
                />
                Disabled
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={readOnly}
                  onChange={(e) => setReadOnly(e.target.checked)}
                  data-testid="studio-input-focus-animations-readonly"
                />
                Read-only
              </label>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Accessibility">
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="studio-input-focus-animations-reduced"
              onClick={() =>
                controls.setReducedMotionPreview(!controls.reducedMotionPreview)
              }
            >
              Reduced motion: {controls.reducedMotionPreview ? "On" : "Off"}
            </Button>
          </StudioPropGroup>
        </>
      }
      jsx={jsx}
    />
  );
}
