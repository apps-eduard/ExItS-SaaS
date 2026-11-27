import { type ReactNode } from "react";
import {
  ExitsSignatureFinancialCarousel,
  SIGNATURE_FIN_FIXTURE_LARGE,
  SIGNATURE_FIN_FIXTURE_REFERENCE,
  SIGNATURE_FIN_FIXTURE_STORE_DEBT_NO_CREDIT,
  SIGNATURE_FIN_FIXTURE_STORE_EXCEEDED,
  SIGNATURE_FIN_FIXTURE_STORE_FULL,
  SIGNATURE_FIN_FIXTURE_STORE_UNUSED,
  SIGNATURE_FIN_FIXTURE_ZERO,
} from "@/components/exits/signature-financial";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";

function StudioCard({
  title,
  description,
  children,
  wide,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={`studio-card${wide ? " md:col-span-2 xl:col-span-3" : ""}`}>
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

/**
 * Design Studio — live production Signature Gradient Financial Carousel.
 * Fixtures only — never invent live money on production Home.
 */
export function StudioSignatureFinancialSection() {
  const controls = useOptionalDesignStudioControls();
  const reduceMotion = Boolean(controls?.reducedMotionPreview);

  return (
    <div data-testid="studio-signature-financial">
      <div className="exits-design-studio__section-head">
        <h1>Signature Financial Carousel</h1>
        <p>
          Production <code>ExitsSignatureFinancialCarousel</code> — Lent / Owe / Store Signature
          Gradient cards, three-position pagination, native scroll-snap. Studio uses deterministic
          fixtures only. Heading privacy eye removed; amountsHidden remains for preferences.
          Reduced-motion preview: {reduceMotion ? "on" : "off"}.
        </p>
      </div>

      <div className="exits-design-studio__grid exits-design-studio__grid--wide">
        <StudioCard
          title="Interactive reference"
          description="Lent / Owe / Store swipeable carousel — visual reference fixtures."
          wide
        >
          <div className="mx-auto w-full max-w-[22.5rem]" data-testid="studio-sig-fin-interactive">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin"
            />
          </div>
        </StudioCard>

        <StudioCard title="Lent populated" description="Green Signature Gradient.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
              side="lent"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-lent"
            />
          </div>
        </StudioCard>

        <StudioCard title="Owe populated" description="Red Signature Gradient.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
              side="owe"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-owe"
            />
          </div>
        </StudioCard>

        <StudioCard title="Store populated" description="Signature Blue — credit consumed.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-populated"
            />
          </div>
        </StudioCard>

        <StudioCard title="Lent empty" description="Zero total — empty panel, not fabricated debt.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_ZERO.store}
              side="lent"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-lent-empty"
            />
          </div>
        </StudioCard>

        <StudioCard title="Owe empty" description="No outstanding personal debts.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
              store={SIGNATURE_FIN_FIXTURE_ZERO.store}
              side="owe"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-owe-empty"
            />
          </div>
        </StudioCard>

        <StudioCard title="Lent one-side zero" description="My Records zero · Shared populated.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={{ total: 3_000, myRecords: 0, sharedWithMe: 3_000 }}
              owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
              store={SIGNATURE_FIN_FIXTURE_ZERO.store}
              side="lent"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-lent-partial"
            />
          </div>
        </StudioCard>

        <StudioCard title="Store — no credit" description="Normal empty credit facility state.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
              owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
              store={SIGNATURE_FIN_FIXTURE_ZERO.store}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-none"
            />
          </div>
        </StudioCard>

        <StudioCard title="Store — unused credit" description="Assigned limit · zero payable.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_STORE_UNUSED.lent}
              owe={SIGNATURE_FIN_FIXTURE_STORE_UNUSED.owe}
              store={SIGNATURE_FIN_FIXTURE_STORE_UNUSED.store}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-unused"
            />
          </div>
        </StudioCard>

        <StudioCard title="Store — fully consumed" description="100% utilization.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_STORE_FULL.lent}
              owe={SIGNATURE_FIN_FIXTURE_STORE_FULL.owe}
              store={SIGNATURE_FIN_FIXTURE_STORE_FULL.store}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-full"
            />
          </div>
        </StudioCard>

        <StudioCard title="Store — exceeded" description="Bar capped · percent shows excess.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_STORE_EXCEEDED.lent}
              owe={SIGNATURE_FIN_FIXTURE_STORE_EXCEEDED.owe}
              store={SIGNATURE_FIN_FIXTURE_STORE_EXCEEDED.store}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-exceeded"
            />
          </div>
        </StudioCard>

        <StudioCard
          title="Store — debt without active credit"
          description="Outstanding remains after facility pause/disable."
        >
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_STORE_DEBT_NO_CREDIT.lent}
              owe={SIGNATURE_FIN_FIXTURE_STORE_DEBT_NO_CREDIT.owe}
              store={SIGNATURE_FIN_FIXTURE_STORE_DEBT_NO_CREDIT.store}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-debt"
            />
          </div>
        </StudioCard>

        <StudioCard title="Near limit (70–90%)" description="Approaching utilization band.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
              owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
              store={{
                total: 18_000,
                unpaidOrders: 4,
                creditLimit: 25_000,
                creditUsed: 18_000,
                availableCredit: 7_000,
                utilizationPercent: 72,
                panel: "consumed-credit",
              }}
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-store-near"
            />
          </div>
        </StudioCard>

        <StudioCard title="Large amounts" description="Responsive typography — no truncation.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_LARGE.lent}
              owe={SIGNATURE_FIN_FIXTURE_LARGE.owe}
              store={SIGNATURE_FIN_FIXTURE_LARGE.store}
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-large"
            />
          </div>
        </StudioCard>

        <StudioCard title="Hidden amounts" description="Controlled amountsHidden (no heading eye).">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
              amountsHidden
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-hidden"
            />
          </div>
        </StudioCard>

        <StudioCard title="Loading" description="Skeleton placeholders inside Signature cards.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
              owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
              store={SIGNATURE_FIN_FIXTURE_ZERO.store}
              loading
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-loading"
            />
          </div>
        </StudioCard>

        <StudioCard title="Unavailable" description="Failed retrieval — not shown as ₱0.00.">
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
              owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
              store={{ ...SIGNATURE_FIN_FIXTURE_ZERO.store, panel: "unavailable" }}
              lentState="unavailable"
              oweState="unavailable"
              storeState="unavailable"
              side="store"
              forceReducedMotion={reduceMotion}
              testId="studio-sig-fin-unavailable"
            />
          </div>
        </StudioCard>

        <StudioCard
          title="Reduced motion"
          description="Instant segment / pagination / scroll (no smooth animation)."
        >
          <div className="mx-auto w-full max-w-[22.5rem]">
            <ExitsSignatureFinancialCarousel
              lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
              owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
              store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
              forceReducedMotion
              testId="studio-sig-fin-reduced"
            />
          </div>
        </StudioCard>
      </div>
    </div>
  );
}
