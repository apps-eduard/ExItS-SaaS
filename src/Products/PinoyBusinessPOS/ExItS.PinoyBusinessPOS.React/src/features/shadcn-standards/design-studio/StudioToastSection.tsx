import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { TOAST_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/toast-global-default";

/**
 * Live Design Studio sample — production Animate UI Toast via useExitsToast.
 * Success · Error · Warning · Info · Undo · stacking.
 */
export function StudioToastSection() {
  const toast = useExitsToast();

  return (
    <div
      className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4"
      data-testid="studio-toast-section"
    >
      <p className="text-sm text-muted-foreground">
        Production <code className="text-xs">ToastProvider</code> — Animate UI Base UI Toast (
        <code className="text-xs">{TOAST_GLOBAL_DEFAULT_COMMAND}</code>). Semantic surfaces · 2px
        remaining-time bar · swipe dismiss · Undo. Mobile bottom-center (above dock) · desktop
        bottom-right.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-success"
          onClick={() =>
            toast.success("Saved", "Changes are stored on this device.")
          }
        >
          Success
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="studio-toast-error"
          onClick={() => toast.error("Could not save", "Check your connection and try again.")}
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
          onClick={() =>
            toast.show({
              title: "Task completed",
              tone: "success",
              durationMs: 5000,
              action: {
                label: "Undo",
                onClick: () => toast.info("Undone", "Demo only — no data changed."),
              },
            })
          }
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
      </div>
    </div>
  );
}
