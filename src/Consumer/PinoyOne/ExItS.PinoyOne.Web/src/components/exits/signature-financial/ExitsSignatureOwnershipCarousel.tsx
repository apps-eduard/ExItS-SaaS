import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { HandCoins, Wallet } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ChartColumn } from "@/components/shadcn/icons/chart-column";
import { MoneyDisplay } from "@/components/exits/MoneyQuantity";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import "@/components/exits/signature-financial/exits-signature-financial-carousel.css";

export type SignatureOwnershipAmounts = {
  /** Net balance = I Lent − I Owe (outstanding). */
  total: number;
  lent: number;
  owe: number;
};

export type SignatureOwnershipSide = "mine" | "shared";

export type ExitsSignatureOwnershipCarouselProps = {
  mine: SignatureOwnershipAmounts;
  shared: SignatureOwnershipAmounts;
  title?: string;
  mineLabel?: string;
  sharedLabel?: string;
  totalMineLabel?: string;
  totalSharedLabel?: string;
  /** Visible primary amount label — Net balance (I Lent − I Owe). */
  netBalanceLabel?: string;
  lentLabel?: string;
  oweLabel?: string;
  mineEmptyTitle?: string;
  mineEmptyDetail?: string;
  sharedEmptyTitle?: string;
  sharedEmptyDetail?: string;
  unavailableTitle?: string;
  unavailableDetail?: string;
  segmentAriaLabel?: string;
  mineDotLabel?: string;
  sharedDotLabel?: string;
  loading?: boolean;
  mineState?: "ok" | "unavailable";
  sharedState?: "ok" | "unavailable";
  amountsHidden?: boolean;
  side?: SignatureOwnershipSide;
  defaultSide?: SignatureOwnershipSide;
  onSideChange?: (side: SignatureOwnershipSide) => void;
  className?: string;
  testId?: string;
  forceReducedMotion?: boolean;
};

const HIDDEN_MASK = "••••••••";
const SIDES: SignatureOwnershipSide[] = ["mine", "shared"];

function ContourArtwork() {
  return (
    <svg
      className="exits-sig-fin__contours"
      viewBox="0 0 340 190"
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
    >
      <g stroke="white" strokeOpacity="0.12" strokeWidth="1">
        <path d="M-20 40 C60 10, 120 70, 200 45 S320 20, 380 55" />
        <path d="M-30 90 C50 60, 140 120, 220 95 S340 70, 400 100" />
        <path d="M-10 140 C70 110, 150 160, 240 135 S350 120, 390 150" />
      </g>
    </svg>
  );
}

function AmountOrMask({
  amount,
  hidden,
  loading,
  testId,
  skeletonClass,
}: {
  amount: number;
  hidden: boolean;
  loading?: boolean;
  testId: string;
  skeletonClass: string;
}) {
  if (loading) {
    return <span className={cn("exits-sig-fin__skeleton", skeletonClass)} data-testid={testId} />;
  }
  if (hidden) {
    return (
      <span data-testid={testId} aria-label="Hidden amount">
        {HIDDEN_MASK}
      </span>
    );
  }
  return <MoneyDisplay amount={amount} testId={testId} />;
}

function OwnershipCard({
  side,
  amounts,
  ownershipLabel,
  netBalanceLabel,
  lentLabel,
  oweLabel,
  emptyTitle,
  emptyDetail,
  unavailableTitle,
  unavailableDetail,
  dataState,
  hidden,
  loading,
  testIdPrefix,
}: {
  side: SignatureOwnershipSide;
  amounts: SignatureOwnershipAmounts;
  ownershipLabel: string;
  netBalanceLabel: string;
  lentLabel: string;
  oweLabel: string;
  emptyTitle: string;
  emptyDetail: string;
  unavailableTitle: string;
  unavailableDetail: string;
  dataState: "ok" | "unavailable";
  hidden: boolean;
  loading?: boolean;
  testIdPrefix: string;
}) {
  const isUnavailable = dataState === "unavailable" && !loading;
  const isEmpty = !loading && !isUnavailable && amounts.lent === 0 && amounts.owe === 0;
  const netBalance = amounts.lent - amounts.owe;
  const Icon = side === "mine" ? HandCoins : Wallet;

  return (
    <article
      className={cn(
        "exits-sig-fin__card",
        side === "mine" ? "exits-sig-fin__card--lent" : "exits-sig-fin__card--store",
      )}
      data-side={side}
      data-ownership={side}
      data-state={loading ? "loading" : isUnavailable ? "unavailable" : isEmpty ? "empty" : "populated"}
      data-testid={testIdPrefix}
      aria-label={`${ownershipLabel}: ${netBalanceLabel}`}
    >
      <ContourArtwork />
      <div className="exits-sig-fin__body">
        <div className="exits-sig-fin__top">
          <div className="min-w-0">
            <p className="exits-sig-fin__ownership-caption">{ownershipLabel}</p>
            <p className="exits-sig-fin__main-label">{netBalanceLabel}</p>
            <p className="exits-sig-fin__main-amount">
              {isUnavailable ? (
                <span className="exits-sig-fin__unavailable-amt" data-testid={`${testIdPrefix}-total`}>
                  —
                </span>
              ) : (
                <AmountOrMask
                  amount={netBalance}
                  hidden={hidden}
                  loading={loading}
                  testId={`${testIdPrefix}-total`}
                  skeletonClass="exits-sig-fin__skeleton--lg"
                />
              )}
            </p>
          </div>
          <span className="exits-sig-fin__dir" aria-hidden>
            <Icon strokeWidth={2.25} />
          </span>
        </div>

        <div className="exits-sig-fin__panel">
          {isUnavailable ? (
            <div className="exits-sig-fin__empty" data-testid={`${testIdPrefix}-unavailable`}>
              <p className="exits-sig-fin__empty-title">{unavailableTitle}</p>
              <p className="exits-sig-fin__empty-detail">{unavailableDetail}</p>
            </div>
          ) : isEmpty ? (
            <div className="exits-sig-fin__empty" data-testid={`${testIdPrefix}-empty`}>
              <p className="exits-sig-fin__empty-title">{emptyTitle}</p>
              <p className="exits-sig-fin__empty-detail">{emptyDetail}</p>
            </div>
          ) : (
            <>
              <div className="exits-sig-fin__col">
                <p className="exits-sig-fin__breakdown-label">{lentLabel}</p>
                <p className="exits-sig-fin__breakdown-amt">
                  <AmountOrMask
                    amount={amounts.lent}
                    hidden={hidden}
                    loading={loading}
                    testId={`${testIdPrefix}-lent`}
                    skeletonClass="exits-sig-fin__skeleton--sm"
                  />
                </p>
              </div>
              <div className="exits-sig-fin__divider" aria-hidden />
              <div className="exits-sig-fin__col exits-sig-fin__col--end">
                <p className="exits-sig-fin__breakdown-label">{oweLabel}</p>
                <p className="exits-sig-fin__breakdown-amt">
                  <AmountOrMask
                    amount={amounts.owe}
                    hidden={hidden}
                    loading={loading}
                    testId={`${testIdPrefix}-owe`}
                    skeletonClass="exits-sig-fin__skeleton--sm"
                  />
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * Signature ownership carousel — My Records (teal) / Shared with Me (blue).
 * Reuses Signature Financial Card chrome; I Lent / I Owe side-by-side in each card.
 */
export function ExitsSignatureOwnershipCarousel({
  mine,
  shared,
  title = "Financial Overview",
  mineLabel = "Mine",
  sharedLabel = "Shared",
  totalMineLabel = "My Records",
  totalSharedLabel = "Shared with Me",
  netBalanceLabel = "Net balance",
  lentLabel = "I Lent",
  oweLabel = "I Owe",
  mineEmptyTitle = "No balances in your records",
  mineEmptyDetail = "Amounts you record yourself will appear here.",
  sharedEmptyTitle = "Nothing shared with you yet",
  sharedEmptyDetail = "Shared ledgers will appear here when you have access.",
  unavailableTitle = "Financial data unavailable",
  unavailableDetail = "We could not load this balance. Try again later.",
  segmentAriaLabel = "Ownership scope",
  mineDotLabel = "Show My Records",
  sharedDotLabel = "Show Shared with Me",
  loading = false,
  mineState = "ok",
  sharedState = "ok",
  amountsHidden = false,
  side: sideProp,
  defaultSide = "mine",
  onSideChange,
  className,
  testId = "exits-signature-ownership-carousel",
  forceReducedMotion,
}: ExitsSignatureOwnershipCarouselProps) {
  const reactId = useId();
  const reduceMotionHook = useReducedMotion();
  const reduceMotion = Boolean(forceReducedMotion || reduceMotionHook);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollingProgrammatically = useRef(false);
  const [uncontrolledSide, setUncontrolledSide] = useState<SignatureOwnershipSide>(defaultSide);
  const side = sideProp ?? uncontrolledSide;

  const setSide = useCallback(
    (next: SignatureOwnershipSide) => {
      if (sideProp === undefined) setUncontrolledSide(next);
      onSideChange?.(next);
    },
    [onSideChange, sideProp],
  );

  const sideIndex = (s: SignatureOwnershipSide) => Math.max(0, SIDES.indexOf(s));

  const scrollToSide = useCallback(
    (next: SignatureOwnershipSide) => {
      const track = trackRef.current;
      if (!track) return;
      const width = track.clientWidth || 0;
      if (width <= 0) return;
      scrollingProgrammatically.current = true;
      let cleared = false;
      const clearFlag = () => {
        if (cleared) return;
        cleared = true;
        scrollingProgrammatically.current = false;
        track.removeEventListener("scrollend", clearFlag);
        window.clearTimeout(fallbackTimer);
      };
      track.addEventListener("scrollend", clearFlag);
      const fallbackTimer = window.setTimeout(clearFlag, reduceMotion ? 50 : 420);
      if (typeof track.scrollTo === "function") {
        track.scrollTo({
          left: sideIndex(next) * width,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      } else {
        track.scrollLeft = sideIndex(next) * width;
        clearFlag();
      }
    },
    [reduceMotion],
  );

  const selectSide = useCallback(
    (next: SignatureOwnershipSide) => {
      setSide(next);
      scrollToSide(next);
    },
    [scrollToSide, setSide],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const syncFromScroll = () => {
      if (scrollingProgrammatically.current) return;
      const width = track.clientWidth || 1;
      const index = Math.min(1, Math.max(0, Math.round(track.scrollLeft / width)));
      setSide(SIDES[index] ?? "mine");
    };
    track.addEventListener("scroll", syncFromScroll, { passive: true });
    track.addEventListener("scrollend", syncFromScroll);
    return () => {
      track.removeEventListener("scroll", syncFromScroll);
      track.removeEventListener("scrollend", syncFromScroll);
    };
  }, [setSide]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const width = track.clientWidth || 1;
    const expected = sideIndex(side) * width;
    if (Math.abs(track.scrollLeft - expected) > width * 0.15) {
      scrollToSide(side);
    }
  }, [scrollToSide, side]);

  function onTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const idx = sideIndex(side);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectSide(SIDES[Math.min(1, idx + 1)] ?? "shared");
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectSide(SIDES[Math.max(0, idx - 1)] ?? "mine");
    } else if (event.key === "Home") {
      event.preventDefault();
      selectSide("mine");
    } else if (event.key === "End") {
      event.preventDefault();
      selectSide("shared");
    }
  }

  const titleId = `${reactId}-title`;

  return (
    <section
      className={cn("exits-sig-fin exits-sig-fin--ownership", className)}
      data-testid={testId}
      data-side={side}
      data-variant="ownership"
      data-amounts-hidden={amountsHidden ? "true" : "false"}
      data-reduced-motion={reduceMotion ? "true" : undefined}
      aria-labelledby={titleId}
    >
      <div className="exits-sig-fin__head">
        <h2 className="exits-sig-fin__title" id={titleId}>
          <ChartColumn className="exits-sig-fin__title-icon" size={16} aria-hidden />
          {title}
        </h2>
        <div className="exits-sig-fin__head-actions">
          <Tabs
            value={side}
            onValueChange={(value) => selectSide(value as SignatureOwnershipSide)}
            className="exits-sig-fin__ownership-tabs"
          >
            <TabsList
              appearance="filled-pill"
              aria-label={segmentAriaLabel}
              data-testid={`${testId}-segment`}
              transition={reduceMotion ? { duration: 0 } : exitsTween.nav}
              className="exits-sig-fin__ownership-tabs-list"
            >
              <TabsTrigger value="mine" data-testid={`${testId}-segment-mine`}>
                {mineLabel}
              </TabsTrigger>
              <TabsTrigger value="shared" data-testid={`${testId}-segment-shared`}>
                {sharedLabel}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div
        ref={trackRef}
        className="exits-sig-fin__track"
        data-testid={`${testId}-track`}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={title}
        onKeyDown={onTrackKeyDown}
      >
        <div className="exits-sig-fin__slide" data-testid={`${testId}-slide-mine`}>
          <OwnershipCard
            side="mine"
            amounts={mine}
            ownershipLabel={totalMineLabel}
            netBalanceLabel={netBalanceLabel}
            lentLabel={lentLabel}
            oweLabel={oweLabel}
            emptyTitle={mineEmptyTitle}
            emptyDetail={mineEmptyDetail}
            unavailableTitle={unavailableTitle}
            unavailableDetail={unavailableDetail}
            dataState={mineState}
            hidden={amountsHidden}
            loading={loading}
            testIdPrefix={`${testId}-mine`}
          />
        </div>
        <div className="exits-sig-fin__slide" data-testid={`${testId}-slide-shared`}>
          <OwnershipCard
            side="shared"
            amounts={shared}
            ownershipLabel={totalSharedLabel}
            netBalanceLabel={netBalanceLabel}
            lentLabel={lentLabel}
            oweLabel={oweLabel}
            emptyTitle={sharedEmptyTitle}
            emptyDetail={sharedEmptyDetail}
            unavailableTitle={unavailableTitle}
            unavailableDetail={unavailableDetail}
            dataState={sharedState}
            hidden={amountsHidden}
            loading={loading}
            testIdPrefix={`${testId}-shared`}
          />
        </div>
      </div>

      <div className="exits-sig-fin__pager" data-testid={`${testId}-pager`}>
        <span className="exits-sig-fin__pager-line" aria-hidden="true" />
        <ul className="exits-sig-fin__dots" aria-label="Carousel pagination">
          {(
            [
              ["mine", mineDotLabel],
              ["shared", sharedDotLabel],
            ] as const
          ).map(([id, label]) => (
            <li key={id}>
              <button
                type="button"
                className="exits-sig-fin__dot-btn"
                aria-label={label}
                aria-current={side === id ? "true" : undefined}
                data-testid={`${testId}-dot-${id}`}
                onClick={() => selectSide(id)}
              >
                <span className={cn("exits-sig-fin__dot", side === id && "is-active")} />
              </button>
            </li>
          ))}
        </ul>
        <span className="exits-sig-fin__pager-line" aria-hidden="true" />
      </div>
    </section>
  );
}

/** Build ownership amounts from dashboard monetary series (no double-count). */
export function buildOwnershipFinancialFromDashboard(dashboard: {
  totalLentBalance: number;
  totalBorrowedBalance: number;
  sharedWithMeLentBalance?: number;
  sharedWithMeBorrowedBalance?: number;
}): { mine: SignatureOwnershipAmounts; shared: SignatureOwnershipAmounts } {
  const mineLent = dashboard.totalLentBalance;
  const mineOwe = dashboard.totalBorrowedBalance;
  const sharedLent = dashboard.sharedWithMeLentBalance ?? 0;
  const sharedOwe = dashboard.sharedWithMeBorrowedBalance ?? 0;
  return {
    mine: { lent: mineLent, owe: mineOwe, total: mineLent - mineOwe },
    shared: { lent: sharedLent, owe: sharedOwe, total: sharedLent - sharedOwe },
  };
}
