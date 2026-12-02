import { useEffect, useState } from "react";
import {
  TOAST_APPEARANCE_PRODUCTION_DEFAULT,
  useExitsToast,
  useToastAppearancePreview,
  type ToastTone,
} from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import {
  TOAST_GLOBAL_DEFAULT_COMMAND,
  TOAST_GLOBAL_ERROR_MS,
  TOAST_GLOBAL_FUSE_THICKNESS_MAX_PX,
  TOAST_GLOBAL_FUSE_THICKNESS_MIN_PX,
  TOAST_GLOBAL_PROGRESS_APPEARANCES,
  TOAST_GLOBAL_SUCCESS_MS,
  TOAST_GLOBAL_UNDO_MS,
  type ToastProgressAppearance,
} from "@/features/ui-standards/toast-global-default";

const TONE_OPTIONS: { value: ToastTone; label: string }[] = [
  { value: "success", label: "Success" },
  { value: "error", label: "Error" },
  { value: "warning", label: "Warning" },
  { value: "info", label: "Info" },
];

const DURATION_OPTIONS = [
  { value: TOAST_GLOBAL_SUCCESS_MS, label: "4s (normal)" },
  { value: TOAST_GLOBAL_UNDO_MS, label: "5s (Undo)" },
  { value: TOAST_GLOBAL_ERROR_MS, label: "6s (error)" },
  { value: 8000, label: "8s" },
] as const;

const PROGRESS_LABELS: Record<ToastProgressAppearance, string> = {
  "gradient-fuse": "Gradient Fuse",
  solid: "Solid",
  none: "None",
};

/**
 * Live Design Studio sample — production Animate UI Toast via useExitsToast.
 * Preview controls mutate ToastProvider appearance only (never Preferences).
 */
export function StudioToastSection() {
  const toast = useExitsToast();
  const { appearance, setAppearancePreview } = useToastAppearancePreview();
  const [tone, setTone] = useState<ToastTone>("success");
  const [undoEnabled, setUndoEnabled] = useState(false);
  const [durationMs, setDurationMs] = useState<number>(TOAST_GLOBAL_SUCCESS_MS);

  useEffect(() => {
    return () => {
      setAppearancePreview(null);
    };
  }, [setAppearancePreview]);

  function fireToast() {
    const title =
      tone === "success"
        ? "Saved"
        : tone === "error"
          ? "Could not save"
          : tone === "warning"
            ? "Due soon"
            : "Tip";
    const description =
      tone === "success"
        ? "Changes are stored on this device."
        : tone === "error"
          ? "Check your connection and try again."
          : tone === "warning"
            ? "This task is due within 24 hours."
            : "Swipe down on a toast to dismiss it (when Close is shown).";

    if (undoEnabled) {
      toast.show({
        title: title === "Saved" ? "Task completed" : title,
        description,
        tone,
        durationMs: durationMs || TOAST_GLOBAL_UNDO_MS,
        action: {
          label: "Undo",
          onClick: () => toast.info("Undone", "Demo only — no data changed."),
        },
      });
      return;
    }

    toast.show({
      title,
      description,
      tone,
      durationMs,
    });
  }

  return (
    <div
      className="space-y-4 rounded-xl border border-border/60 bg-muted/20 p-4"
      data-testid="studio-toast-section"
    >
      <p className="text-sm text-muted-foreground">
        Production <code className="text-xs">ToastProvider</code> — Animate UI Base UI Toast (
        <code className="text-xs">{TOAST_GLOBAL_DEFAULT_COMMAND}</code>). Compact row Icon →
        Message → Outline Undo → Close · soft semantic fills · bottom{" "}
        <strong>Gradient Fuse</strong> (2px, subtle glow) · Undo hides Close and disables swipe.
        Mobile bottom-center (above dock) · desktop bottom-right. Studio overrides do not write
        Preferences.
      </p>

      <div
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        data-testid="studio-toast-controls"
      >
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Semantic color
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground"
            value={tone}
            data-testid="studio-toast-tone"
            onChange={(e) => setTone(e.target.value as ToastTone)}
          >
            {TONE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Duration
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground"
            value={durationMs}
            data-testid="studio-toast-duration"
            onChange={(e) => setDurationMs(Number(e.target.value))}
          >
            {DURATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Progress appearance
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground"
            value={appearance.progressAppearance}
            data-testid="studio-toast-progress"
            onChange={(e) =>
              setAppearancePreview({
                progressAppearance: e.target.value as ToastProgressAppearance,
              })
            }
          >
            {TOAST_GLOBAL_PROGRESS_APPEARANCES.map((value) => (
              <option key={value} value={value}>
                {PROGRESS_LABELS[value]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Fuse thickness · {appearance.fuseThicknessPx}px
          <input
            type="range"
            min={TOAST_GLOBAL_FUSE_THICKNESS_MIN_PX}
            max={TOAST_GLOBAL_FUSE_THICKNESS_MAX_PX}
            step={1}
            value={appearance.fuseThicknessPx}
            data-testid="studio-toast-fuse-thickness"
            className="mt-2"
            onChange={(e) =>
              setAppearancePreview({ fuseThicknessPx: Number(e.target.value) })
            }
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Glow intensity · {Math.round(appearance.glowIntensity * 100)}%
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(appearance.glowIntensity * 100)}
            data-testid="studio-toast-fuse-glow"
            className="mt-2"
            onChange={(e) =>
              setAppearancePreview({ glowIntensity: Number(e.target.value) / 100 })
            }
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-foreground pt-6">
          <input
            type="checkbox"
            checked={undoEnabled}
            data-testid="studio-toast-undo-toggle"
            onChange={(e) => {
              const next = e.target.checked;
              setUndoEnabled(next);
              if (next) setDurationMs(TOAST_GLOBAL_UNDO_MS);
            }}
          />
          Undo enabled (hides Close · no swipe)
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="solid"
          tone="primary"
          data-testid="studio-toast-fire"
          onClick={fireToast}
        >
          Show toast
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-success"
          onClick={() => {
            setTone("success");
            setUndoEnabled(false);
            toast.success("Saved", "Changes are stored on this device.");
          }}
        >
          Success
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-error"
          onClick={() => {
            setTone("error");
            setUndoEnabled(false);
            toast.error("Could not save", "Check your connection and try again.");
          }}
        >
          Error
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-warning"
          onClick={() => toast.warning("Due soon", "This task is due within 24 hours.")}
        >
          Warning
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-info"
          onClick={() => toast.info("Tip", "Swipe down on a toast to dismiss it.")}
        >
          Info
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-undo"
          onClick={() => {
            setUndoEnabled(true);
            setDurationMs(TOAST_GLOBAL_UNDO_MS);
            toast.show({
              title: "Task completed",
              tone: "success",
              durationMs: TOAST_GLOBAL_UNDO_MS,
              action: {
                label: "Undo",
                onClick: () => toast.info("Undone", "Demo only — no data changed."),
              },
            });
          }}
        >
          Undo
        </Button>
        <Button
          type="button"
          size="sm"
          variant="solid"
          tone="primary"
          data-testid="studio-toast-stack"
          onClick={() => {
            toast.info("First", "Stack sample 1");
            window.setTimeout(() => toast.success("Second", "Stack sample 2"), 120);
            window.setTimeout(() => toast.warning("Third", "Stack sample 3"), 240);
          }}
        >
          Stack
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-reset-appearance"
          onClick={() => setAppearancePreview(TOAST_APPEARANCE_PRODUCTION_DEFAULT)}
        >
          Reset fuse defaults
        </Button>
      </div>

      <p className="m-0 text-xs text-muted-foreground">
        Default fuse: {PROGRESS_LABELS[TOAST_APPEARANCE_PRODUCTION_DEFAULT.progressAppearance]} ·{" "}
        {TOAST_APPEARANCE_PRODUCTION_DEFAULT.fuseThicknessPx}px · glow{" "}
        {Math.round(TOAST_APPEARANCE_PRODUCTION_DEFAULT.glowIntensity * 100)}%. Live preview ·{" "}
        {PROGRESS_LABELS[appearance.progressAppearance]} · {appearance.fuseThicknessPx}px · glow{" "}
        {Math.round(appearance.glowIntensity * 100)}%.
      </p>
    </div>
  );
}
