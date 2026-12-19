import { type CSSProperties, type ReactNode } from "react";
import { RotateCcw, X, type LucideIcon } from "lucide-react";
import { SEARCH_CLEAR_GLOBAL_STROKE } from "@/features/ui-standards/search-clear-global-default";

/** Product Soft Glass / outlined field. Galleries re-export this as UiStandardsQinput. */
export type InputAppearance =
  | "standard"
  | "soft"
  | "soft-outline"
  | "filled"
  | "outlined"
  | "standout"
  | "stacked";
export type InputShape = "square" | "standard" | "soft" | "pill";

export function UiStandardsQinput({
  sampleId,
  label,
  value,
  onChange,
  accent,
  fill,
  ink,
  appearance,
  shape = "standard",
  disabled = false,
  invalid = false,
  clearable = false,
  clearMark = "x",
  required = false,
  readOnly = false,
  onClear,
  icon,
  placeholder,
  placeholderOnly = false,
  type = "text",
  suffix,
  hint,
  errorMessage,
  testId,
  inputTestId,
}: {
  sampleId?: string;
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  accent: string;
  fill?: string;
  ink?: string;
  appearance: InputAppearance;
  shape?: InputShape;
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  /** Soft Glass Roll date fields use the playground reset mark. */
  clearMark?: "x" | "reset";
  required?: boolean;
  /** Pick-only Soft Glass date triggers: no caret / no typing. */
  readOnly?: boolean;
  onClear?: () => void;
  icon?: LucideIcon | null;
  placeholder?: string;
  /** Show placeholder text; keep label for assistive tech only. */
  placeholderOnly?: boolean;
  type?: string;
  suffix?: ReactNode;
  hint?: string;
  errorMessage?: string;
  testId?: string;
  inputTestId?: string;
}) {
  const Icon = icon ?? null;
  const picker = type === "date" || type === "time";
  const area = type === "textarea";
  const darkInk = sampleId === "standard" || sampleId === "black";
  const style: CSSProperties & { "--qinput-accent"?: string; "--qinput-fill"?: string; "--qinput-ink"?: string } = {
    "--qinput-accent": accent,
    "--qinput-fill": fill ?? accent,
    "--qinput-ink": ink ?? "#ffffff",
  };
  const shown = value ?? "";
  return (
    <div
      className={
        "ui-standards-qinput" +
        ` ui-standards-qinput--${appearance}` +
        (shape === "pill" ? " ui-standards-qinput--pill" : "") +
        (shape === "soft" ? " ui-standards-qinput--shape-soft" : "") +
        (shape === "square" ? " ui-standards-qinput--square" : "") +
        (invalid ? " ui-standards-qinput--error" : "") +
        (disabled ? " ui-standards-qinput--disabled" : "") +
        (darkInk ? " ui-standards-qinput--dark-ink" : "") +
        (Icon ? " ui-standards-qinput--has-icon" : "") +
        (clearable ? " ui-standards-qinput--clearable" : "") +
        (required ? " ui-standards-qinput--required" : "") +
        (placeholderOnly ? " ui-standards-qinput--placeholder" : "") +
        (picker ? " ui-standards-qinput--picker" : "") +
        (area ? " ui-standards-qinput--area" : "")
      }
      style={style}
      data-testid={testId}
      data-appearance={appearance}
      data-shape={shape}
      data-placeholder-only={placeholderOnly ? "true" : undefined}
    >
      <span className="ui-standards-qinput__box">
        {Icon ? <Icon className="ui-standards-qinput__icon" aria-hidden strokeWidth={2} /> : null}
        {type === "textarea" ? (
          <textarea
            className="ui-standards-qinput__control ui-standards-qinput__control--area"
            value={onChange || readOnly ? shown : undefined}
            defaultValue={onChange || readOnly ? undefined : ""}
            placeholder={placeholderOnly ? (placeholder ?? label) : (placeholder ?? " ")}
            disabled={disabled}
            readOnly={readOnly || undefined}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-label={label}
            data-testid={inputTestId}
            rows={3}
            onChange={onChange && !readOnly ? (event) => onChange(event.target.value) : undefined}
          />
        ) : (
          <input
            className="ui-standards-qinput__control"
            type={type}
            value={onChange || readOnly ? shown : undefined}
            defaultValue={onChange || readOnly ? undefined : ""}
            placeholder={placeholderOnly ? (placeholder ?? label) : (placeholder ?? " ")}
            disabled={disabled}
            readOnly={readOnly || undefined}
            tabIndex={readOnly ? -1 : undefined}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-label={label}
            data-testid={inputTestId}
            onMouseDown={
              readOnly
                ? (event) => {
                    event.preventDefault();
                  }
                : undefined
            }
            onChange={onChange && !readOnly ? (event) => onChange(event.target.value) : undefined}
          />
        )}
        {placeholderOnly ? null : (
          <span className="ui-standards-qinput__label">
            {label}
            {required ? (
              <span className="ui-standards-qinput__required" aria-hidden>
                *
              </span>
            ) : null}
          </span>
        )}
        {clearable && shown.trim() && !disabled ? (
          <button
            type="button"
            className={
              "ui-standards-qinput__clear" + (clearMark === "reset" ? " ui-standards-qinput__clear--reset" : "")
            }
            aria-label={clearMark === "reset" ? `Reset ${label}` : `Clear ${label}`}
            data-testid={testId ? `${testId}-clear` : undefined}
            onClick={(event) => {
              event.stopPropagation();
              onClear?.();
            }}
          >
            {clearMark === "reset" ? (
              <RotateCcw className="size-4" strokeWidth={2} aria-hidden />
            ) : (
              <X className="size-4" strokeWidth={SEARCH_CLEAR_GLOBAL_STROKE} aria-hidden />
            )}
          </button>
        ) : null}
        {suffix}
      </span>
      {invalid ? (
        <span className="ui-standards-qinput__error">{errorMessage ?? "Enter a valid value."}</span>
      ) : hint ? (
        <span className="ui-standards-qinput__hint">{hint}</span>
      ) : null}
    </div>
  );
}
