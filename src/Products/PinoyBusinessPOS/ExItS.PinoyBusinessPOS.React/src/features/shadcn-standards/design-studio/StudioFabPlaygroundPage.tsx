import { useMemo, useState } from "react";
import { Package, PersonStanding, ShoppingCart } from "lucide-react";
import { ExitsSpeedDial } from "@/components/exits/ExitsSpeedDial";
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
import { labelStudioShape } from "@/lib/design/exits-token-inheritance";
import { Button } from "@/components/shadcn/button";

export function StudioFabPlaygroundPage({
  panel,
}: {
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const [open, setOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shapeSource, setShapeSource] = useState<InheritSource>("custom");
  const [customShape, setCustomShape] = useState<StudioShape>("pill");
  const shape = shapeSource === "auto" ? ("auto" as const) : customShape;

  const actions = useMemo(
    () => [
      {
        id: "person",
        label: "Add person",
        icon: <PersonStanding className="size-4" aria-hidden />,
      },
      {
        id: "item",
        label: "Add item",
        icon: <Package className="size-4" aria-hidden />,
      },
      {
        id: "cart",
        label: "New sale",
        icon: <ShoppingCart className="size-4" aria-hidden />,
      },
    ],
    [],
  );

  const jsx = useMemo(() => {
    const props = formatJsxProps({
      label: "Quick actions",
      shape: shapeSource === "auto" ? undefined : customShape === "pill" ? undefined : customShape,
      disabled: disabled || undefined,
    });
    return `<ExitsSpeedDial\n${props || '  label="Quick actions"'}\n  actions={[/* … */]}\n/>`;
  }, [customShape, disabled, shapeSource]);

  return (
    <StudioComponentPlayground
      testId="studio-fab-page"
      title="FAB · Speed Dial"
      description="Shared ExItsSpeedDial — primary FAB with optional expandable actions. Not Org EHG glass."
      meta="components/exits/ExitsSpeedDial"
      panel={panel}
      previewAlign="start"
      gallery={[
        {
          id: "fab-only",
          caption: "Primary FAB",
          node: (
            <ExitsSpeedDial
              label="Primary action"
              shape={shape}
              data-testid="studio-fab-primary"
            />
          ),
        },
        {
          id: "speed-dial",
          caption: "Speed dial",
          span: 2,
          node: (
            <div className="relative min-h-[12rem] w-full rounded-lg border border-dashed border-border bg-muted/20">
              <ExitsSpeedDial
                className="exits-speed-dial--studio-fixed"
                label="Quick actions"
                shape={shape}
                actions={actions}
                open={galleryOpen}
                onOpenChange={setGalleryOpen}
                disabled={disabled}
                loading={loading}
                data-testid="studio-fab-speed-dial"
              />
            </div>
          ),
        },
      ]}
      preview={
        <div className="relative min-h-[14rem] w-full max-w-md rounded-lg border border-dashed border-border bg-muted/20">
          <ExitsSpeedDial
            className="exits-speed-dial--studio-fixed"
            label="Quick actions"
            shape={shape}
            actions={actions}
            open={open}
            onOpenChange={setOpen}
            disabled={disabled}
            loading={loading}
            data-testid="studio-fab-live"
          />
        </div>
      }
      controls={
        <>
          <StudioPropGroup title="Inheritance">
            <StudioInheritControl
              title="Shape"
              source={shapeSource}
              onSourceChange={setShapeSource}
              resolvedLabel={labelStudioShape(controls.buttonShape)}
              customValue={customShape}
              onCustomValueChange={setCustomShape}
              options={STUDIO_SHAPE_OPTIONS}
              testId="studio-fab-shape-inherit"
            />
          </StudioPropGroup>
          <StudioPropGroup title="States">
            <div className="studio-cp__prop-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={open}
                  onChange={(e) => setOpen(e.target.checked)}
                />
                Open
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(e) => setDisabled(e.target.checked)}
                />
                Disabled
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={loading}
                  onChange={(e) => setLoading(e.target.checked)}
                />
                Loading
              </label>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Accessibility">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                controls.setReducedMotionPreview(!controls.reducedMotionPreview)
              }
            >
              Reduced motion: {controls.reducedMotionPreview ? "On" : "Off"}
            </Button>
            <p className="m-0 text-[0.7rem] text-muted-foreground">
              Escape closes · outside press closes · actions have accessible names.
            </p>
          </StudioPropGroup>
        </>
      }
      jsx={jsx}
    />
  );
}
