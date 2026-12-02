import { useMemo, useState } from "react";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { ExitsMultiSelectField } from "@/components/exits/ExitsMultiSelectField";
import { ExitsSelectField } from "@/components/exits/ExitsSelectField";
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
import type { StudioComponentPanel } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import {
  mapAppearanceToControlSize,
  type ExitsSizeToken,
} from "@/lib/design/exits-token-inheritance";

const SIZE_OPTIONS: { value: ExitsSizeToken; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "default", label: "Default" },
  { value: "lg", label: "Large" },
];

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "settled", label: "Settled" },
  { value: "shared", label: "Shared" },
  { value: "overdue", label: "Overdue" },
] as const;

type StatusValue = (typeof STATUS_OPTIONS)[number]["value"];

function triggerSize(
  size: ExitsSizeToken | "auto",
): "sm" | "default" | "lg" {
  if (size === "sm" || size === "lg") return size;
  return "default";
}

export function StudioSelectPlaygroundPage({
  panel,
}: {
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const [value, setValue] = useState<string>("open");
  const [multiValue, setMultiValue] = useState<StatusValue[]>(["open"]);
  const [searchable, setSearchable] = useState(false);
  const [multi, setMulti] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [required, setRequired] = useState(false);
  const [sizeSource, setSizeSource] = useState<InheritSource>("auto");
  const [customSize, setCustomSize] = useState<ExitsSizeToken>("default");

  const resolvedGlobalSize = mapAppearanceToControlSize({
    size: controls.size,
    density: controls.density,
  });
  const resolvedSize = triggerSize(
    sizeSource === "auto" ? resolvedGlobalSize : customSize,
  );

  const sizeProp =
    sizeSource === "auto" || customSize === "default" ? undefined : customSize;

  const jsx = useMemo(() => {
    if (multi) {
      const props = formatJsxProps({
        size: sizeProp,
        searchable: searchable || undefined,
        disabled: disabled || undefined,
        invalid: invalid || undefined,
      });
      return `<ExitsMultiSelectField\n  value={["open"]}\n  onChange={...}\n${props ? `${props}\n` : ""}  options={[…]}\n/>`;
    }
    if (searchable) {
      const props = formatJsxProps({
        size: sizeProp,
        disabled: disabled || undefined,
        invalid: invalid || undefined,
      });
      return `<ExitsSelectField\n  value="open"\n  onChange={...}\n${props ? `${props}\n` : ""}  options={[…]}\n/>`;
    }
    const props = formatJsxProps({
      size: sizeProp,
      disabled: disabled || undefined,
      "aria-invalid": invalid || undefined,
    });
    const trigger = props
      ? `<SelectTrigger\n${props}\n>`
      : "<SelectTrigger>";
    return `<Select value="open" onValueChange={...}>\n  ${trigger}\n    <SelectValue placeholder="Status" />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="open">Open</SelectItem>\n  </SelectContent>\n</Select>`;
  }, [disabled, invalid, multi, searchable, sizeProp]);

  const hintParts = [
    sizeSource === "auto" ? "size auto" : `size ${customSize}`,
    searchable ? "search" : null,
    multi ? "multi" : null,
    required ? "required" : null,
  ].filter(Boolean);

  const livePreview = multi ? (
    <div className="studio-cp__preview-field space-y-1.5">
      <Label htmlFor="studio-select-live-multi" required={required}>
        Status
      </Label>
      <ExitsMultiSelectField
        id="studio-select-live-multi"
        value={multiValue}
        onChange={(next) => setMultiValue(next as StatusValue[])}
        options={[...STATUS_OPTIONS]}
        size={resolvedSize}
        searchable={searchable}
        searchPlaceholder="Search status…"
        disabled={disabled}
        invalid={invalid}
        aria-label="Status filters"
        data-testid="studio-select-live"
      />
      {invalid ? (
        <p className="m-0 text-xs text-destructive">Choose at least one status.</p>
      ) : (
        <p className="m-0 text-xs text-muted-foreground">{hintParts.join(" · ")}</p>
      )}
    </div>
  ) : searchable ? (
    <div className="studio-cp__preview-field space-y-1.5">
      <Label htmlFor="studio-select-live-search" required={required}>
        Status
      </Label>
      <ExitsSelectField
        id="studio-select-live-search"
        value={value}
        onChange={(next) => setValue(next ?? "")}
        options={[...STATUS_OPTIONS]}
        size={resolvedSize}
        searchPlaceholder="Search status…"
        disabled={disabled}
        invalid={invalid}
        aria-label="Status"
        data-testid="studio-select-live"
      />
      {invalid ? (
        <p className="m-0 text-xs text-destructive">Choose a valid status.</p>
      ) : (
        <p className="m-0 text-xs text-muted-foreground">{hintParts.join(" · ")}</p>
      )}
    </div>
  ) : (
    <div className="studio-cp__preview-field space-y-1.5">
      <Label htmlFor="studio-select-live" required={required}>
        Status
      </Label>
      <Select value={value} onValueChange={setValue} disabled={disabled}>
        <SelectTrigger
          id="studio-select-live"
          size={resolvedSize}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          data-testid="studio-select-live"
        >
          <SelectValue placeholder="Choose status…" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {invalid ? (
        <p className="m-0 text-xs text-destructive">Choose a valid status.</p>
      ) : (
        <p className="m-0 text-xs text-muted-foreground">{hintParts.join(" · ")}</p>
      )}
    </div>
  );

  return (
    <StudioComponentPlayground
      testId="studio-select-page"
      usageTestId="studio-select-usage"
      title="Select"
      description="Shared Field Foundation trigger (opaque solid · 40px · 14px · Auto shape). Search / Multi are functional only. Menu: Animate UI · Hover Glide · trailing check · multi leading checkbox · 12px shell · 8px options."
      meta="select · ExitsFieldTrigger · opaque solid · integrated field search · ExitsDropdownHoverGlide · 2px panel"
      panel={panel}
      previewAlign="start"
      gallery={[
        {
          id: "basic",
          caption: "Single",
          span: 2,
          node: (
            <Select defaultValue="open">
              <SelectTrigger size={resolvedSize} aria-label="Status basic">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ),
        },
        {
          id: "placeholder",
          caption: "Placeholder",
          span: 2,
          node: (
            <Select>
              <SelectTrigger size={resolvedSize} aria-label="Status empty">
                <SelectValue placeholder="Choose status…" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ),
        },
        {
          id: "required",
          caption: "Required *",
          node: (
            <div className="studio-cp__preview-field space-y-1.5">
              <Label htmlFor="studio-select-gallery-required" required>
                Status
              </Label>
              <Select defaultValue="open">
                <SelectTrigger
                  id="studio-select-gallery-required"
                  size={resolvedSize}
                  aria-required
                >
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ),
        },
        {
          id: "disabled",
          caption: "Disabled",
          node: (
            <Select defaultValue="open" disabled>
              <SelectTrigger size={resolvedSize} aria-label="Status disabled">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ),
        },
      ]}
      preview={livePreview}
      controls={
        <>
          <StudioPropGroup title="Inheritance">
            <StudioInheritControl
              title="Size"
              source={sizeSource}
              onSourceChange={setSizeSource}
              resolvedLabel={resolvedGlobalSize}
              customValue={customSize}
              onCustomValueChange={setCustomSize}
              options={SIZE_OPTIONS}
              testId="studio-select-size-inherit"
            />
          </StudioPropGroup>
          <StudioPropGroup title="Variant">
            <div className="studio-cp__prop-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={searchable}
                  onChange={(e) => setSearchable(e.target.checked)}
                  data-testid="studio-select-search"
                />
                  Integrated search
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={multi}
                  onChange={(e) => setMulti(e.target.checked)}
                  data-testid="studio-select-multi"
                />
                Multi
              </label>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="States">
            <div className="studio-cp__prop-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={required}
                  onChange={(e) => setRequired(e.target.checked)}
                  data-testid="studio-select-required"
                />
                Required *
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={invalid}
                  onChange={(e) => setInvalid(e.target.checked)}
                  data-testid="studio-select-invalid"
                />
                Invalid
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(e) => setDisabled(e.target.checked)}
                  data-testid="studio-select-disabled"
                />
                Disabled
              </label>
            </div>
          </StudioPropGroup>
        </>
      }
      jsx={jsx}
    />
  );
}
