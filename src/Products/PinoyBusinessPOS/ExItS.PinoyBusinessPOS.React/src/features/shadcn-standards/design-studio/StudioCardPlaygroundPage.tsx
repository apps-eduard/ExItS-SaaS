import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardExpandPanel,
  CardFace,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import {
  CARD_MOTION_PRESETS,
  type CardMotion,
} from "@/components/shadcn/card-motion";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Button } from "@/components/shadcn/button";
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
import {
  SEMANTIC_CARD_SHAPE,
  STUDIO_SHAPE_OPTIONS,
  type StudioShape,
} from "@/features/shadcn-standards/design-studio/studio-shapes";
import type { StudioComponentPanel } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import { labelStudioShape } from "@/lib/design/exits-token-inheritance";

export function StudioCardPlaygroundPage({
  panel,
}: {
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const [motion, setMotion] = useState<CardMotion>("lift");
  const [flipped, setFlipped] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [shapeSource, setShapeSource] = useState<InheritSource>("auto");
  const [customShape, setCustomShape] = useState<StudioShape>("soft");
  const shape = shapeSource === "auto" ? ("auto" as const) : customShape;

  const jsx = useMemo(() => {
    const props = formatJsxProps({
      shape: shapeSource === "auto" ? undefined : customShape,
      motion: motion === "none" ? undefined : motion,
      interactive:
        motion === "press" || motion === "flip" || motion === "expand"
          ? true
          : undefined,
    });
    if (!props) return "<Card>…</Card>";
    return `<Card\n${props}\n>\n  …\n</Card>`;
  }, [customShape, motion, shapeSource]);

  return (
    <StudioComponentPlayground
      testId="studio-card-page"
      usageTestId="studio-card-animations-usage"
      title="Card"
      description="Shared shadcn Card — static surfaces, KPI samples, and optional motion presets in one page."
      meta="components/shadcn/card"
      panel={panel}
      previewAlign="start"
      gallery={[
        {
          id: "basic",
          caption: "Static",
          span: 2,
          node: (
            <Card shape={shape} className="gap-2 py-3">
              <CardHeader className="px-3 pb-0">
                <CardTitle className="text-sm">Basic card</CardTitle>
                <CardDescription>Default motion none</CardDescription>
              </CardHeader>
              <CardContent className="px-3 text-xs text-muted-foreground">
                --exs-radius-card
              </CardContent>
            </Card>
          ),
        },
        {
          id: "kpi",
          caption: "Financial KPI",
          span: 2,
          node: (
            <Card shape={shape} className="gap-2 border-primary/25 py-3">
              <CardHeader className="px-3 pb-0">
                <CardTitle className="text-sm">Net sales</CardTitle>
              </CardHeader>
              <CardContent className="px-3">
                <div className="exits-shadcn-money text-lg font-semibold">
                  ₱12,450.00
                </div>
              </CardContent>
            </Card>
          ),
        },
        ...CARD_MOTION_PRESETS.map((preset) => ({
          id: `motion-${preset}`,
          caption: `motion="${preset}"`,
          span: 2 as const,
          node: (
            <Card
              shape={shape}
              motion={preset}
              interactive={
                preset === "press" || preset === "flip" || preset === "expand"
              }
              className="gap-2 py-3"
              data-testid={`studio-card-motion-${preset}`}
              aria-label={`Card ${preset}`}
            >
              <CardHeader className="px-3 pb-0">
                <CardTitle className="text-sm">{preset}</CardTitle>
              </CardHeader>
              <CardContent className="px-3 text-xs text-muted-foreground">
                Sample
              </CardContent>
            </Card>
          ),
        })),
      ]}
      preview={
        <Card
          shape={shape}
          motion={motion}
          interactive={
            motion === "press" || motion === "flip" || motion === "expand"
          }
          flipped={motion === "flip" ? flipped : undefined}
          onFlippedChange={motion === "flip" ? setFlipped : undefined}
          expanded={motion === "expand" ? expanded : undefined}
          onExpandedChange={motion === "expand" ? setExpanded : undefined}
          className="w-full max-w-sm gap-3 py-4"
          data-testid="studio-card-animations-live"
          aria-label={`Sample card ${motion}`}
        >
          {motion === "flip" ? (
            <>
              <CardFace face="front">
                <CardHeader className="px-4 pb-0">
                  <CardTitle className="text-base">Front · KPI</CardTitle>
                  <CardDescription>Tap to flip</CardDescription>
                </CardHeader>
                <CardContent className="px-4 text-2xl font-semibold tabular-nums">
                  ₱12,480.00
                </CardContent>
              </CardFace>
              <CardFace face="back">
                <CardHeader className="px-4 pb-0">
                  <CardTitle className="text-base">Back · detail</CardTitle>
                  <CardDescription>Tap to return</CardDescription>
                </CardHeader>
                <CardContent className="px-4 text-sm text-muted-foreground">
                  Settled today · 18 txns
                </CardContent>
              </CardFace>
            </>
          ) : (
            <>
              <CardHeader className="px-4 pb-0">
                <CardTitle className="text-base">
                  {motion === "expand" ? "Expandable summary" : "Sample card"}
                </CardTitle>
                <CardDescription>motion=&quot;{motion}&quot;</CardDescription>
              </CardHeader>
              <CardContent className="px-4 text-sm text-muted-foreground">
                Shared Card · radius from --exs-radius-card.
              </CardContent>
              {motion === "expand" ? (
                <CardExpandPanel className="px-4">
                  <p className="m-0 pb-1 text-sm text-muted-foreground">
                    Extra detail stays collapsed until activated.
                  </p>
                </CardExpandPanel>
              ) : null}
            </>
          )}
        </Card>
      }
      controls={
        <>
          <StudioPropGroup title="Inheritance">
            <StudioInheritControl
              title="Shape"
              source={shapeSource}
              onSourceChange={setShapeSource}
              resolvedLabel={labelStudioShape(SEMANTIC_CARD_SHAPE)}
              customValue={customShape}
              onCustomValueChange={setCustomShape}
              options={STUDIO_SHAPE_OPTIONS}
              testId="studio-card-shape-inherit"
            />
            <p className="text-xs text-muted-foreground">
              Auto uses semantic Soft (--exs-radius-card). Not linked to Appearance Button shape.
            </p>
          </StudioPropGroup>
          <StudioPropGroup title="Motion">
            <div className="space-y-1">
              <Label htmlFor="studio-card-motion">Preset</Label>
              <Select
                value={motion}
                onValueChange={(v) => {
                  setMotion(v as CardMotion);
                  setFlipped(false);
                  setExpanded(false);
                }}
              >
                <SelectTrigger
                  id="studio-card-motion"
                  size="sm"
                  data-testid="studio-card-animations-preset"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CARD_MOTION_PRESETS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Accessibility">
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="studio-card-animations-reduced"
              onClick={() =>
                controls.setReducedMotionPreview(!controls.reducedMotionPreview)
              }
            >
              Reduced motion: {controls.reducedMotionPreview ? "On" : "Off"}
            </Button>
          </StudioPropGroup>
        </>
      }
      jsx={jsx}
    />
  );
}
