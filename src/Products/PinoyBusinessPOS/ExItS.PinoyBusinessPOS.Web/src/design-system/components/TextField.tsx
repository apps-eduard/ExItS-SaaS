import { CircleAlert } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { Reveal } from "./Reveal";

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "style"> & {
  label: string;
  /** What is wrong, in words. Marks the field as invalid and is read with it. */
  error?: string | null;
  /** The field is wrong, and a message elsewhere on the page says why. */
  invalid?: boolean;
  /** Shown beside the label, for example a help button. */
  labelAction?: ReactNode;
  /** Shown inside the field, at its end. */
  action?: ReactNode;
  /** Shown under the field when there is no error. */
  note?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({
  label,
  error,
  invalid,
  labelAction,
  action,
  note,
  id,
  required,
  ref,
  ...props
}: TextFieldProps) {
  const made = useId();
  const fieldId = id ?? props.name ?? made;
  const errorId = `${fieldId}-error`;
  const isWrong = Boolean(error) || invalid === true;
  return (
    <div className="ds-field" data-state={isWrong ? "error" : undefined}>
      <div className="ds-field-head">
        <label htmlFor={fieldId} className="ds-field-label" data-required={required || undefined}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className="ds-field-box">
        <input
          {...props}
          ref={ref}
          id={fieldId}
          required={required}
          className="ds-field-input"
          aria-invalid={isWrong || undefined}
          aria-describedby={error ? errorId : props["aria-describedby"]}
        />
        {action}
      </div>
      <Reveal show={Boolean(error)}>
        <p id={errorId} className="ds-field-error" role="alert">
          <CircleAlert aria-hidden />
          <span>{error}</span>
        </p>
      </Reveal>
      {note}
    </div>
  );
}
