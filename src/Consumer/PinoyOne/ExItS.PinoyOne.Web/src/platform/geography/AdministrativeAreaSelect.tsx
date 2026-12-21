import { ExitsOutlineInput, ExitsOutlineSelect } from "@/components/exits/ExitsOutlineField";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Input as LegacyInput } from "@/components/ui/input";
import { useAdministrativeAreas } from "@/platform/geography/useGeography";

export function AdministrativeAreaSelect({
  countryCode,
  areaCode,
  areaName,
  onChange,
  label,
  requiredLabel,
  disabled = false,
  testId = "administrative-area-select",
  placeholder = "Select",
  searchPlaceholder = "Search",
  emptyLabel = "No matches",
  outline = false,
  premium = false,
}: {
  countryCode: string;
  areaCode: string;
  areaName: string;
  onChange: (areaCode: string, areaName: string) => void;
  label: string;
  requiredLabel: string;
  disabled?: boolean;
  testId?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  outline?: boolean;
  /** Personal / premium stacked Label + ExitsSelect (no Outline, no Required suffix). */
  premium?: boolean;
}) {
  const areas = useAdministrativeAreas(countryCode);
  const textMode = areas.isSuccess && areas.data.length === 0;
  const fieldDisabled = disabled || countryCode.trim().length === 0;

  if (premium) {
    if (textMode) {
      return (
        <div className="personal-address-field flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={testId}>{label}</Label>
          <Input
            id={testId}
            value={areaName}
            disabled={disabled}
            shape="auto"
            size="md"
            focusMotion="auto"
            data-testid={testId}
            onChange={(event) => onChange("", event.target.value)}
          />
        </div>
      );
    }
    return (
      <div className="personal-address-field flex min-w-0 flex-col gap-1.5">
        <Label htmlFor={testId}>{label}</Label>
        <ExitsSelect
          id={testId}
          value={areaCode}
          options={(areas.data ?? []).map((area) => ({ value: area.id, label: area.name }))}
          disabled={fieldDisabled}
          searchable
          searchPlaceholder={searchPlaceholder}
          emptyLabel={emptyLabel}
          placeholder={placeholder}
          testId={testId}
          menuLabel={label}
          onChange={(nextCode) => {
            const area = areas.data?.find((item) => item.id === nextCode);
            onChange(nextCode, area?.name ?? "");
          }}
        />
      </div>
    );
  }

  if (textMode) {
    return outline ? (
      <ExitsOutlineInput
        label={label}
        value={areaName}
        required
        disabled={disabled}
        onChange={(next) => onChange("", next)}
        testId={testId}
      />
    ) : (
      <LegacyInput
        label={`${label} · ${requiredLabel}`}
        value={areaName}
        disabled={disabled}
        onChange={(event) => onChange("", event.target.value)}
        data-testid={testId}
      />
    );
  }

  if (outline) {
    return (
      <ExitsOutlineSelect
        label={label}
        required
        value={areaCode}
        options={(areas.data ?? []).map((area) => ({ value: area.id, label: area.name }))}
        disabled={fieldDisabled}
        searchable
        searchPlaceholder={searchPlaceholder}
        emptyLabel={emptyLabel}
        placeholder={placeholder}
        testId={testId}
        onChange={(nextCode) => {
          const area = areas.data?.find((item) => item.id === nextCode);
          onChange(nextCode, area?.name ?? "");
        }}
      />
    );
  }

  return (
    <label className="flex min-w-0 flex-col gap-1 text-[length:var(--exits-text-sm)]">
      <span className="font-semibold">
        {label} · {requiredLabel}
      </span>
      <ExitsSelect
        value={areaCode}
        options={(areas.data ?? []).map((area) => ({ value: area.id, label: area.name }))}
        disabled={fieldDisabled}
        searchable
        searchPlaceholder={searchPlaceholder}
        emptyLabel={emptyLabel}
        placeholder={placeholder}
        testId={testId}
        onChange={(nextCode) => {
          const area = areas.data?.find((item) => item.id === nextCode);
          onChange(nextCode, area?.name ?? "");
        }}
      />
    </label>
  );
}
