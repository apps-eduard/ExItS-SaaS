import { useExitsToast } from "@/components/exits/ToastProvider";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { ExitsStatusIndicator } from "@/components/exits/ExitsStatusIndicator";
import {
  EXITS_SEMANTIC_APPEARANCES,
  EXITS_SEMANTIC_TONE_META,
  type ExitsSemanticAppearance,
  type ExitsSemanticTone,
} from "@/lib/design-system/exits-semantic-tones";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";

function Swatch({
  label,
  cssVar,
  hex,
}: {
  label: string;
  /** When set, chip uses the CSS token; otherwise the documented hex. */
  cssVar?: string;
  hex: string;
}) {
  return (
    <div className="exits-semantic-swatch" data-testid={`studio-semantic-swatch-${label}`}>
      <div
        className="exits-semantic-swatch__chip"
        style={{ background: cssVar ? `var(${cssVar})` : hex }}
        title={hex}
      />
      <div className="exits-semantic-swatch__meta">
        <span className="exits-semantic-swatch__label">{label}</span>
        <code className="exits-semantic-swatch__hex">{hex}</code>
      </div>
    </div>
  );
}

function ToneCard({
  tone,
  label,
  usage,
  light,
  dark,
}: (typeof EXITS_SEMANTIC_TONE_META)[number]) {
  const controls = useDesignStudioControls();
  const exitsToast = useExitsToast();
  const isDark = controls.theme === "dark";
  const hexes = isDark ? dark : light;

  const fireToast = (t: ExitsSemanticTone) => {
    const message = `${label} toast`;
    if (t === "success") exitsToast.success(message, usage);
    else if (t === "warning") exitsToast.warning(message, usage);
    else if (t === "danger") exitsToast.error(message, usage);
    else if (t === "info") exitsToast.info(message, usage);
    else exitsToast.info(message, usage);
  };

  return (
    <Card data-testid={`studio-semantic-tone-${tone}`} className="exits-semantic-tone-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{label}</CardTitle>
        <CardDescription>{usage}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Swatch
            label="Accent"
            cssVar={tone === "info" ? "--exs-info-accent" : undefined}
            hex={hexes.accent}
          />
          <Swatch
            label="Solid action"
            cssVar={`--exs-${tone}-solid`}
            hex={hexes.solid}
          />
          <Swatch
            label="Ink / FG"
            cssVar={`--exs-${tone}-foreground`}
            hex={hexes.foreground}
          />
          <Swatch
            label="Soft BG"
            cssVar={`--exs-${tone}-bg`}
            hex={hexes.background}
          />
        </div>
        {hexes.accent.toLowerCase() !== hexes.solid.toLowerCase() ? (
          <p className="m-0 text-[0.7rem] text-muted-foreground">
            Accent is the approved brand chrome; Solid action is the AA fill for
            white foreground (Solid / Raised / Vibrant).
          </p>
        ) : null}

        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Appearances</p>
          <div className="flex flex-wrap gap-2">
            {EXITS_SEMANTIC_APPEARANCES.map((appearance: ExitsSemanticAppearance) => (
              <Badge key={appearance} tone={tone} appearance={appearance}>
                {appearance}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Badge · Status</p>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={tone} appearance="soft">
              {label}
            </Badge>
            <ExitsStatusIndicator tone={tone} label={`${label} status`} />
          </div>
        </div>

        <Alert tone={tone} appearance="soft">
          <AlertTitle>{label} alert</AlertTitle>
          <AlertDescription>
            Shared Alert using --exs-{tone}-* tokens. Icon + text — not color alone.
          </AlertDescription>
        </Alert>

        <Button
          size="sm"
          variant="outline"
          data-testid={`studio-semantic-toast-${tone}`}
          onClick={() => fireToast(tone)}
        >
          Show {label} toast
        </Button>
      </CardContent>
    </Card>
  );
}

export function StudioSemanticColorsSection() {
  const controls = useDesignStudioControls();

  return (
    <div data-testid="studio-semantic-colors" className="exits-semantic-colors">
      <div className="mb-4 space-y-1">
        <h2 className="text-base font-semibold tracking-tight">Semantic Colors</h2>
        <p className="text-sm text-muted-foreground">
          Five status families independent of primary ({controls.palette}). Theme:{" "}
          {controls.theme}. Soft / solid / outline consume shared --exs-* tokens.
          Accent = approved chrome; Solid action = accessible fill for white FG.
          Info is cyan (#00C0E8), not Primary Blue (#0088FF).
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {EXITS_SEMANTIC_TONE_META.map((meta) => (
          <ToneCard key={meta.tone} {...meta} />
        ))}
      </div>
    </div>
  );
}
