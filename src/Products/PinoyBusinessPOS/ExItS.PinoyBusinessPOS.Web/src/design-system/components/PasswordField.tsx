import { useLayoutEffect, useRef, type Ref } from "react";
import { TextField, type TextFieldProps } from "./TextField";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "action"> & {
  shown: boolean;
  onShownChange: (shown: boolean) => void;
  /** The name of the eye button. Its pressed state says whether the password shows. */
  toggleLabel: string;
  /** Two fields can share one eye. */
  withToggle?: boolean;
};

export function PasswordField({
  shown,
  onShownChange,
  toggleLabel,
  withToggle = true,
  ref,
  ...props
}: PasswordFieldProps) {
  const input = useRef<HTMLInputElement | null>(null);
  const caret = useRef<[number, number] | null>(null);

  function connect(node: HTMLInputElement | null) {
    input.current = node;
    assign(ref, node);
  }

  // Browsers move the caret to the start when the type changes. Put it back where the person was typing.
  useLayoutEffect(() => {
    const at = caret.current;
    caret.current = null;
    if (!at) return;
    // Chrome moves it once more after this frame's layout, so it is put back after that.
    const frame = requestAnimationFrame(() => {
      const node = input.current;
      if (node && document.activeElement === node) node.setSelectionRange(at[0], at[1]);
    });
    return () => cancelAnimationFrame(frame);
  }, [shown]);

  return (
    <TextField
      {...props}
      ref={connect}
      type={shown ? "text" : "password"}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      action={
        withToggle ? (
          <button
            type="button"
            className="ds-field-action"
            aria-label={toggleLabel}
            aria-pressed={shown}
            disabled={props.disabled}
            // Keeps the caret, and the keyboard of a phone, in the field.
            onPointerDown={(event) => {
              if (document.activeElement === input.current) event.preventDefault();
            }}
            onMouseDown={(event) => {
              if (document.activeElement === input.current) event.preventDefault();
            }}
            onClick={() => {
              const node = input.current;
              if (node && document.activeElement === node) {
                caret.current = [node.selectionStart ?? node.value.length, node.selectionEnd ?? node.value.length];
              }
              onShownChange(!shown);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
              <circle className="ds-eye-pupil" cx="12" cy="12" r="3" />
              <path className="ds-eye-line" d="M4 20 20 4" pathLength="100" />
            </svg>
          </button>
        ) : null
      }
    />
  );
}

function assign(ref: Ref<HTMLInputElement> | undefined, node: HTMLInputElement | null) {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
}
