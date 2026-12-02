import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  ArrowUpRight,
  ArrowDownLeft,
  Store,
  Users,
  TriangleAlert,
  Info,
  CircleCheck,
  ChevronRight,
} from "lucide-react";
import { ExitsIconSurface } from "@/components/exits/ExitsIconSurface";
import { Button } from "@/components/shadcn/button";
import {
  EXITS_ATTENTION_SEVERITY_META,
  EXITS_COLOR_TREATMENT_ELEVATIONS,
  EXITS_COLOR_TREATMENT_META,
  EXITS_COLOR_TREATMENT_SHOWCASE_FAMILIES,
  EXITS_HOME_QA_COLOR_MAP,
  EXITS_HOME_QA_PRODUCTION_ELEVATION,
  EXITS_HOME_QA_PRODUCTION_TREATMENT,
  type ExitsColorTreatment,
  type ExitsColorTreatmentElevation,
} from "@/lib/design-system/exits-color-treatments";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { cn } from "@/lib/utils";
import "@/styles/exits-color-treatments.css";
import "@/features/personal/home-v3/personal-home-v3-page.css";
import "@/components/exits/exits-quick-actions.css";

const QA_ICONS = {
  business: BriefcaseBusiness,
  lent: ArrowUpRight,
  owe: ArrowDownLeft,
  stores: Store,
  people: Users,
} as const;

/**
 * Design Studio — Color Treatments & Icon Surfaces (production ExitsIconSurface).
 * Preview treatment switching is local — does not write Preferences.
 */
export function StudioColorTreatmentsSection() {
  const studio = useOptionalDesignStudioControls();
  const [previewTreatment, setPreviewTreatment] = useState<ExitsColorTreatment>(
    EXITS_HOME_QA_PRODUCTION_TREATMENT,
  );
  const [previewElevation, setPreviewElevation] = useState<ExitsColorTreatmentElevation>(
    EXITS_HOME_QA_PRODUCTION_ELEVATION,
  );

  const shape = studio?.buttonShape ?? "soft";

  const qaItems = useMemo(
    () =>
      (Object.keys(EXITS_HOME_QA_COLOR_MAP) as Array<keyof typeof EXITS_HOME_QA_COLOR_MAP>).map(
        (id) => ({
          id,
          color: EXITS_HOME_QA_COLOR_MAP[id],
          Icon: QA_ICONS[id],
          label: id.charAt(0).toUpperCase() + id.slice(1),
          badge:
            id === "people"
              ? "4"
              : id === "stores"
                ? "2"
                : id === "lent"
                  ? "5"
                  : id === "owe"
                    ? "3"
                    : null,
        }),
      ),
    [],
  );

  return (
    <div className="flex flex-col gap-6" data-testid="studio-color-treatments">
      <p className="m-0 text-sm text-muted-foreground">
        Seven official color treatments. Elevation and Button Shape stay independent. Production Home
        Quick Actions use <strong>Vibrant Solid</strong> + slight elevation.
      </p>

      <div className="flex flex-wrap gap-2">
        {EXITS_COLOR_TREATMENT_META.map((meta) => (
          <Button
            key={meta.id}
            type="button"
            size="sm"
            variant={previewTreatment === meta.id ? "default" : "outline"}
            onClick={() => setPreviewTreatment(meta.id)}
            data-testid={`studio-ct-select-${meta.id}`}
          >
            {meta.label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {EXITS_COLOR_TREATMENT_ELEVATIONS.map((elev) => (
          <Button
            key={elev.id}
            type="button"
            size="sm"
            variant={previewElevation === elev.id ? "secondary" : "ghost"}
            onClick={() => setPreviewElevation(elev.id)}
            data-testid={`studio-ct-elev-${elev.id}`}
          >
            {elev.label}
          </Button>
        ))}
      </div>

      {EXITS_COLOR_TREATMENT_META.map((meta) => (
        <section
          key={meta.id}
          className="rounded-[var(--exs-radius-card,1rem)] border border-border p-4"
          data-testid={`studio-ct-row-${meta.id}`}
          data-active={previewTreatment === meta.id ? "true" : "false"}
        >
          <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="m-0 text-sm font-semibold">{meta.label}</h3>
              <p className="m-0 mt-0.5 text-xs text-muted-foreground">{meta.guidance}</p>
            </div>
            <code className="text-[0.7rem] text-muted-foreground">{meta.id}</code>
          </header>
          <div className="flex flex-wrap gap-3">
            {EXITS_COLOR_TREATMENT_SHOWCASE_FAMILIES.map((family) => (
              <div key={family} className="flex flex-col items-center gap-1.5">
                <ExitsIconSurface
                  color={family}
                  treatment={meta.id}
                  elevation={previewElevation}
                  shape={shape}
                  icon={BriefcaseBusiness}
                  testId={`studio-ct-chip-${meta.id}-${family}`}
                />
                <span className="text-[0.65rem] capitalize text-muted-foreground">{family}</span>
              </div>
            ))}
            <div className="flex flex-col items-center gap-1.5">
              <ExitsIconSurface
                color="primary"
                treatment={meta.id}
                elevation={previewElevation}
                shape={shape}
                icon={BriefcaseBusiness}
                testId={`studio-ct-chip-${meta.id}-primary`}
              />
              <span className="text-[0.65rem] text-muted-foreground">primary</span>
            </div>
          </div>
        </section>
      ))}

      <section
        className="rounded-[var(--exs-radius-card,1rem)] border border-border p-4"
        data-testid="studio-ct-qa-preview"
      >
        <h3 className="m-0 mb-1 text-sm font-semibold">Production Quick Actions preview</h3>
        <p className="m-0 mb-3 text-xs text-muted-foreground">
          Same geometry as Home — treatment switch is Studio-only (
          {previewTreatment} · {previewElevation}).
        </p>
        <div className="home-v3-qa" data-studio-qa-treatment={previewTreatment}>
          {qaItems.map((item) => (
            <div
              key={item.id}
              className={cn("home-v3-qa__item", `home-v3-qa__item--${item.id}`)}
              data-testid={`studio-ct-qa-${item.id}`}
            >
              <span className="relative inline-flex" aria-hidden>
                <ExitsIconSurface
                  color={item.color}
                  treatment={previewTreatment}
                  elevation={previewElevation}
                  shape={shape}
                  icon={item.Icon}
                />
                {item.badge ? (
                  <strong className="home-v3-qa__badge" aria-hidden>
                    {item.badge}
                  </strong>
                ) : null}
              </span>
              <span className="home-v3-qa__label">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section
        className="rounded-[var(--exs-radius-card,1rem)] border border-border p-4"
        data-testid="studio-ct-attention-preview"
      >
        <h3 className="m-0 mb-3 text-sm font-semibold">Needs Attention · Accent Edge severities</h3>
        <div className="home-v3-attention" data-testid="studio-ct-attention-card">
          <header className="home-v3-attention__head">
            <div className="home-v3-attention__lead">
              <span className="home-v3-attention__icon" aria-hidden>
                <TriangleAlert className="size-4" strokeWidth={2.25} />
              </span>
              <div className="home-v3-attention__titles">
                <h2 className="home-v3-attention__title">Needs Attention</h2>
                <p className="home-v3-attention__subtitle">Neutral outer card · semantic edges only</p>
              </div>
            </div>
            <Button type="button" variant="ghost" size="sm" className="home-v3-attention__view-all">
              View all
              <ChevronRight className="size-3.5 opacity-70" aria-hidden />
            </Button>
          </header>
          <ul className="home-v3-attention__rows">
            {EXITS_ATTENTION_SEVERITY_META.map((sev) => (
              <li key={sev.id}>
                <div
                  className={`home-v3-attention__row exits-accent-edge home-v3-attention__row--${sev.id}`}
                  data-severity={sev.id}
                  data-testid={`studio-ct-attention-${sev.id}`}
                >
                  <span className="home-v3-attention__row-icon" aria-hidden>
                    {sev.id === "success" ? (
                      <CircleCheck className="size-3.5" strokeWidth={2.25} />
                    ) : sev.id === "information" ? (
                      <Info className="size-3.5" strokeWidth={2.25} />
                    ) : (
                      <TriangleAlert className="size-3.5" strokeWidth={2.25} />
                    )}
                  </span>
                  <span className="home-v3-attention__row-copy">
                    <span className="home-v3-attention__row-title">{sev.label}</span>
                    <span className="home-v3-attention__row-meta">{sev.usage}</span>
                  </span>
                  <strong className="home-v3-attention__row-count tabular-nums">3</strong>
                  <ChevronRight className="home-v3-attention__row-chevron size-4" aria-hidden />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
