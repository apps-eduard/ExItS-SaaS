import { Wallet } from "lucide-react";
import {
  STUDIO_CARD_SURFACES,
  STUDIO_CARD_SURFACE_SAMPLE,
  type StudioCardSurfaceId,
} from "@/features/shadcn-standards/design-studio/studio-card-surfaces";
import "@/features/shadcn-standards/design-studio/studio-card-surfaces.css";

function SurfaceSample({ id }: { id: StudioCardSurfaceId }) {
  const sample = STUDIO_CARD_SURFACE_SAMPLE;
  return (
    <article
      className="studio-card-surface-sample"
      data-card-surface={id}
      data-testid={`studio-card-surface-${id}`}
      aria-label={`${sample.title} · ${id}`}
    >
      <div className="studio-card-surface-sample__row">
        <p className="studio-card-surface-sample__title">{sample.title}</p>
        <Wallet className="studio-card-surface-sample__icon" strokeWidth={1.75} aria-hidden />
      </div>
      <p className="studio-card-surface-sample__amount">{sample.amountLabel}</p>
      <div className="studio-card-surface-sample__foot">
        <p className="studio-card-surface-sample__delta">{sample.delta}</p>
        <p className="studio-card-surface-sample__caption">{sample.caption}</p>
      </div>
    </article>
  );
}

/**
 * Design Studio evaluation grid — seven card surface treatments, identical content.
 * Samples only; does not change Global Preferences or production pages.
 */
export function StudioCardSurfaceShowcase() {
  return (
    <div className="studio-card-surfaces" data-testid="studio-card-surfaces">
      <p className="studio-card-surfaces__intro">
        Surface comparison only. Content, radius (--exs-radius-card), padding, and type are
        identical. Existing = Plain / Gradient / Chrome baseline. Proposed = Soft Solid, Mesh
        Gradient, Accent Edge, Elevated. Not wired to Global Preferences.
      </p>
      <div className="studio-card-surfaces__grid">
        {STUDIO_CARD_SURFACES.map((surface) => (
          <div key={surface.id} className="studio-card-surfaces__cell">
            <div className="studio-card-surfaces__meta">
              <h3 className="studio-card-surfaces__name">{surface.name}</h3>
              <span
                className={
                  surface.status === "existing"
                    ? "studio-card-surfaces__badge studio-card-surfaces__badge--existing"
                    : "studio-card-surfaces__badge studio-card-surfaces__badge--proposed"
                }
              >
                {surface.status === "existing" ? "Existing" : "Proposed"}
              </span>
            </div>
            <SurfaceSample id={surface.id} />
            <p className="studio-card-surfaces__desc">{surface.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
