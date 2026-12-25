import type { InputHTMLAttributes } from "react";

export function Checkbox({
  label,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className" | "style"> & { label: string }) {
  return (
    <label className="ds-check">
      <span className="ds-check-mark">
        <input {...props} type="checkbox" />
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6.5 12.5 10.5 16.5 17.5 8" pathLength="100" />
        </svg>
      </span>
      <span>{label}</span>
    </label>
  );
}
