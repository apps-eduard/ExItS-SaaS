import type { ReactNode } from "react";
import { ExitsSignatureBackground } from "@/components/exits/signature-background";

function StudioCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="studio-card">
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

/**
 * Design Studio — live production Signature Silk Ribbon canvas.
 * Same component PersonalShell mounts on Personal Home.
 */
export function StudioSignatureBackgroundSection() {
  return (
    <div data-testid="studio-signature-background">
      <div className="exits-design-studio__section-head">
        <h1>Signature Silk Ribbon</h1>
        <p>
          Production <code>ExitsSignatureBackground</code> — upward diagonal silk ribbons. Owned by
          PersonalShell on Personal Home. DEV sample canvas only — not live money.
        </p>
      </div>

      <div className="exits-design-studio__grid">
        <StudioCard
          title="Light canvas"
          description="Primary wash + silk ribbons over signature base."
        >
          <div
            className="relative h-[280px] overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
            data-testid="studio-signature-background-light"
          >
            <ExitsSignatureBackground testId="studio-exits-signature-background-light" />
          </div>
        </StudioCard>

        <StudioCard
          title="Dark preview host"
          description="Host uses .dark so silk tokens switch to the dark recipe."
        >
          <div
            className="dark relative h-[280px] overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
            data-exs-theme="dark"
            data-testid="studio-signature-background-dark"
          >
            <ExitsSignatureBackground testId="studio-exits-signature-background-dark" />
          </div>
        </StudioCard>
      </div>
    </div>
  );
}
