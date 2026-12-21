import { ExitsOutlineInput, ExitsOutlineSelect } from "@/components/exits/ExitsOutlineField";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Input as LegacyInput } from "@/components/ui/input";
import { useBarangays } from "@/platform/geography/useGeography";

export function BarangaySelect({
  cityCode,
  barangay,
  onChange,
  label,
  requiredLabel,
  disabled = false,
  testId = "barangay-select",
  placeholder = "Select",
  searchPlaceholder = "Search barangay",
  emptyLabel = "No matches",
  outline = false,
  premium = false,
}: {
  cityCode: string;
  barangay: string;
  onChange: (barangay: string) => void;
  label: string;
  requiredLabel: string;
  disabled?: boolean;
  testId?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  outline?: boolean;
  premium?: boolean;
}) {
  const barangays = useBarangays(cityCode);
  const rows = barangays.data ?? [];
  const textMode = barangays.isSuccess && rows.length === 0 && cityCode.trim().length > 0;
  const fieldDisabled = disabled || cityCode.trim().length === 0;
  const options = rows.map((row) => ({ value: row.code, label: row.name }));
  const selected = options.find(
    (option) => option.label.localeCompare(barangay, undefined, { sensitivity: "accent" }) === 0,
  );
  if (barangay.trim() && !selected) {
    options.unshift({ value: barangay, label: barangay });
  }
  const selectedValue = selected?.value ?? (barangay.trim() && !selected ? barangay : "");

  if (premium) {
    if (textMode) {
      return (
        <div className="personal-address-field flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={testId}>{label}</Label>
          <Input
            id={testId}
            value={barangay}
            disabled={fieldDisabled}
            shape="auto"
            size="md"
            focusMotion="auto"
            data-testid={testId}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      );
    }
    return (
      <div className="personal-address-field flex min-w-0 flex-col gap-1.5">
        <Label htmlFor={testId}>{label}</Label>
        <ExitsSelect
          id={testId}
          value={selectedValue}
          options={options}
          disabled={fieldDisabled}
          searchable
          searchPlaceholder={searchPlaceholder}
          emptyLabel={emptyLabel}
          placeholder={placeholder}
          testId={testId}
          menuLabel={label}
          onChange={(next) => {
            const match = rows.find((row) => row.code === next);
            onChange(match?.name ?? next);
          }}
        />
      </div>
    );
  }

  if (textMode) {
    return outline ? (
      <ExitsOutlineInput
        label={label}
        value={barangay}
        required
        disabled={fieldDisabled}
        onChange={onChange}
        testId={testId}
      />
    ) : (
      <LegacyInput
        label={`${label} · ${requiredLabel}`}
        value={barangay}
        disabled={fieldDisabled}
        onChange={(event) => onChange(event.target.value)}
        data-testid={testId}
      />
    );
  }

  if (outline) {
    return (
      <ExitsOutlineSelect
        label={label}
        required
        value={selectedValue}
        options={options}
        disabled={fieldDisabled}
        searchable
        searchPlaceholder={searchPlaceholder}
        emptyLabel={emptyLabel}
        placeholder={placeholder}
        testId={testId}
        onChange={(next) => {
          const match = rows.find((row) => row.code === next);
          onChange(match?.name ?? next);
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
        value={selectedValue}
        options={options}
        disabled={fieldDisabled}
        searchable
        searchPlaceholder={searchPlaceholder}
        emptyLabel={emptyLabel}
        placeholder={placeholder}
        testId={testId}
        onChange={(next) => {
          const match = rows.find((row) => row.code === next);
          onChange(match?.name ?? next);
        }}
      />
    </label>
  );
}
