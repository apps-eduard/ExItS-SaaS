import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ArrowDownLeft, ArrowUpRight, ShoppingBag } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ChartColumn } from "@/components/shadcn/icons/chart-column";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { MoneyDisplay } from "@/components/exits/MoneyQuantity";
import {
  utilizationBarWidthPercent,
  utilizationPresentationBand,
} from "@/features/personal/stores-to-pay-financial";
import { cn } from "@/lib/utils";
import "@/components/exits/signature-financial/exits-signature-financial-carousel.css";

export type SignatureFinancialSide = "lent" | "owe" | "store";

export type SignatureFinancialAmounts = {
  total: number;
  myRecords: number;
  sharedWithMe: number;
};

/** Store card amounts — null fields mean unavailable (not zero). */
export type SignatureStoreFinancialAmounts = {
  total: number;
  unpaidOrders: number | null;
  creditLimit: number | null;
  creditUsed: number | null;
  availableCredit: number | null;
  utilizationPercent: number | null;
  panel:
    | "no-credit"
    | "unused-credit"
    | "consumed-credit"
    | "debt-without-credit"
    | "unavailable";
};

export type SignatureCardDataState = "ok" | "unavailable";

export type ExitsSignatureFinancialCarouselProps = {
  lent: SignatureFinancialAmounts;
  owe: SignatureFinancialAmounts;
  store?: SignatureStoreFinancialAmounts;
  /** Section heading — default "Financial Overview". */
  title?: string;
  lentLabel?: string;
  oweLabel?: string;
  storeLabel?: string;
  totalLentLabel?: string;
  totalOweLabel?: string;
  totalStoreLabel?: string;
  myRecordsLabel?: string;
  sharedLabel?: string;
  unpaidOrdersLabel?: string;
  creditLimitLabel?: string;
  creditUsedLabel?: string;
  availableCreditLabel?: string;
  noCreditTitle?: string;
  noCreditDetail?: string;
  lentEmptyTitle?: string;
  lentEmptyDetail?: string;
  oweEmptyTitle?: string;
  oweEmptyDetail?: string;
  debtNoCreditTitle?: string;
  debtNoCreditDetail?: string;
  unavailableTitle?: string;
  unavailableDetail?: string;
  ordersUnavailableLabel?: string;
  segmentAriaLabel?: string;
  lentDotLabel?: string;
  oweDotLabel?: string;
  storeDotLabel?: string;
  loading?: boolean;
  /** Store-only loading — does not skeleton Lent/Owe. */
  storeLoading?: boolean;
  lentState?: SignatureCardDataState;
  oweState?: SignatureCardDataState;
  storeState?: SignatureCardDataState;
  /**
   * Controlled privacy mask. Heading eye toggle removed — privacy remains via this prop
   * / saved preferences elsewhere.
   */
  amountsHidden?: boolean;
  defaultAmountsHidden?: boolean;
  onAmountsHiddenChange?: (hidden: boolean) => void;
  /** Controlled side — omit for uncontrolled (default lent). */
  side?: SignatureFinancialSide;
  defaultSide?: SignatureFinancialSide;
  onSideChange?: (side: SignatureFinancialSide) => void;
  className?: string;
  testId?: string;
  /** When true, force reduced-motion behavior (Studio preview). */
  forceReducedMotion?: boolean;
};

const HIDDEN_MASK = "••••••••";
const SIDES: SignatureFinancialSide[] = ["lent", "owe", "store"];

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
      <g
        stroke="white"
        strokeOpacity="0.12"
        strokeWidth="1"
        transform="rotate(-40 333 20)"
      >
        <ellipse cx="333" cy="20" rx="65" ry="48" />
        <ellipse cx="333" cy="20" rx="82" ry="63" />
        <ellipse cx="333" cy="20" rx="99" ry="78" />
        <ellipse cx="333" cy="20" rx="116" ry="93" />
        <ellipse cx="333" cy="20" rx="133" ry="108" />
        <ellipse cx="333" cy="20" rx="150" ry="123" />
        <ellipse cx="333" cy="20" rx="167" ry="138" />
      </g>
    </svg>
  );
}

function AmountOrMask({
  amount,
  hidden,
  loading,
  className,
  testId,
  skeletonClass,
}: {
  amount: number;
  hidden: boolean;
  loading?: boolean;
  className?: string;
  testId?: string;
  skeletonClass?: string;
}) {
  if (loading) {
    return (
      <span
        className={cn("exits-sig-fin__skeleton", skeletonClass)}
        data-testid={testId}
        aria-hidden
      />
    );
  }
  if (hidden) {
    return (
      <span className={cn("exits-sig-fin__masked tabular-nums", className)} data-testid={testId}>
        {HIDDEN_MASK}
      </span>
    );
  }
  return <MoneyDisplay amount={amount} className={className} testId={testId} />;
}

function EmptyPanel({
  icon,
  title,
  detail,
  testId,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  testId?: string;
}) {
  return (
    <div className="exits-sig-fin__empty" data-testid={testId}>
      <span className="exits-sig-fin__empty-icon" aria-hidden>
        {icon}
      </span>
      <p className="exits-sig-fin__empty-title">{title}</p>
      <p className="exits-sig-fin__empty-detail">{detail}</p>
    </div>
  );
}

/** Single-direction Signature Financial card (Money I Lent / Money I Owe summary). */
export function ExitsSignatureFinancialDirectionCard({
  side,
  amounts,
  totalLabel,
  myRecordsLabel,
  sharedLabel,
  emptyTitle,
  emptyDetail,
  unavailableTitle,
  unavailableDetail,
  dataState,
  hidden,
  loading,
  testIdPrefix,
}: {
  side: "lent" | "owe";
  amounts: SignatureFinancialAmounts;
  totalLabel: string;
  myRecordsLabel: string;
  sharedLabel: string;
  emptyTitle: string;
  emptyDetail: string;
  unavailableTitle: string;
  unavailableDetail: string;
  dataState: SignatureCardDataState;
  hidden: boolean;
  loading?: boolean;
  testIdPrefix: string;
}) {
  const Icon = side === "lent" ? ArrowUpRight : ArrowDownLeft;
  const isUnavailable = dataState === "unavailable" && !loading;
  const isEmpty = !loading && !isUnavailable && amounts.total === 0;

  return (
    <article
      className={cn(
        "exits-sig-fin__card",
        side === "lent" ? "exits-sig-fin__card--lent" : "exits-sig-fin__card--owe",
      )}
      data-side={side}
      data-state={loading ? "loading" : isUnavailable ? "unavailable" : isEmpty ? "empty" : "populated"}
      data-testid={testIdPrefix}
      aria-label={totalLabel}
    >
      <ContourArtwork />
      <div className="exits-sig-fin__body">
        <div className="exits-sig-fin__top">
          <div className="min-w-0">
            <p className="exits-sig-fin__main-label">{totalLabel}</p>
            <p className="exits-sig-fin__main-amount">
              {isUnavailable ? (
                <span className="exits-sig-fin__unavailable-amt" data-testid={`${testIdPrefix}-total`}>
                  —
                </span>
              ) : (
                <AmountOrMask
                  amount={amounts.total}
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
            <EmptyPanel
              icon={<span className="exits-sig-fin__empty-glyph">!</span>}
              title={unavailableTitle}
              detail={unavailableDetail}
              testId={`${testIdPrefix}-unavailable`}
            />
          ) : isEmpty ? (
            <EmptyPanel
              icon={<span className="exits-sig-fin__empty-glyph">{side === "lent" ? "◇" : "○"}</span>}
              title={emptyTitle}
              detail={emptyDetail}
              testId={`${testIdPrefix}-empty`}
            />
          ) : (
            <>
              <div className="exits-sig-fin__col">
                <p className="exits-sig-fin__breakdown-label">{myRecordsLabel}</p>
                <p className="exits-sig-fin__breakdown-amt">
                  <AmountOrMask
                    amount={amounts.myRecords}
                    hidden={hidden}
                    loading={loading}
                    testId={`${testIdPrefix}-my`}
                    skeletonClass="exits-sig-fin__skeleton--sm"
                  />
                </p>
              </div>
              <div className="exits-sig-fin__divider" aria-hidden />
              <div className="exits-sig-fin__col exits-sig-fin__col--end">
                <p className="exits-sig-fin__breakdown-label">{sharedLabel}</p>
                <p className="exits-sig-fin__breakdown-amt">
                  <AmountOrMask
                    amount={amounts.sharedWithMe}
                    hidden={hidden}
                    loading={loading}
                    testId={`${testIdPrefix}-shared`}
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

function formatUtilization(percent: number | null): string {
  if (percent == null || !Number.isFinite(percent)) return "—";
  const rounded = Math.round(percent * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

function StoreSignatureCard({
  amounts,
  totalLabel,
  unpaidOrdersLabel,
  creditLimitLabel,
  creditUsedLabel,
  availableCreditLabel,
  noCreditTitle,
  noCreditDetail,
  debtNoCreditTitle,
  debtNoCreditDetail,
  unavailableTitle,
  unavailableDetail,
  ordersUnavailableLabel,
  dataState,
  hidden,
  loading,
  testIdPrefix,
}: {
  amounts: SignatureStoreFinancialAmounts;
  totalLabel: string;
  unpaidOrdersLabel: string;
  creditLimitLabel: string;
  creditUsedLabel: string;
  availableCreditLabel: string;
  noCreditTitle: string;
  noCreditDetail: string;
  debtNoCreditTitle: string;
  debtNoCreditDetail: string;
  unavailableTitle: string;
  unavailableDetail: string;
  ordersUnavailableLabel: string;
  dataState: SignatureCardDataState;
  hidden: boolean;
  loading?: boolean;
  testIdPrefix: string;
}) {
  const isUnavailable =
    (dataState === "unavailable" || amounts.panel === "unavailable") && !loading;
  const panel = amounts.panel;
  const band = utilizationPresentationBand(amounts.utilizationPercent);
  const barWidth = utilizationBarWidthPercent(amounts.utilizationPercent);

  return (
    <article
      className="exits-sig-fin__card exits-sig-fin__card--store"
      data-side="store"
      data-panel={panel}
      data-state={loading ? "loading" : isUnavailable ? "unavailable" : panel}
      data-testid={testIdPrefix}
      aria-label={totalLabel}
    >
      <ContourArtwork />
      <div className="exits-sig-fin__body">
        <div className="exits-sig-fin__top">
          <div className="min-w-0">
            <p className="exits-sig-fin__main-label">{totalLabel}</p>
            <p className="exits-sig-fin__main-amount">
              {isUnavailable ? (
                <span className="exits-sig-fin__unavailable-amt" data-testid={`${testIdPrefix}-total`}>
                  —
                </span>
              ) : (
                <AmountOrMask
                  amount={amounts.total}
                  hidden={hidden}
                  loading={loading}
                  testId={`${testIdPrefix}-total`}
                  skeletonClass="exits-sig-fin__skeleton--lg"
                />
              )}
            </p>
          </div>
          <span className="exits-sig-fin__dir" aria-hidden>
            <ShoppingBag strokeWidth={2.25} />
          </span>
        </div>

        <div className="exits-sig-fin__panel exits-sig-fin__panel--store">
          {loading ? (
            <div className="exits-sig-fin__store-loading" aria-hidden>
              <span className="exits-sig-fin__skeleton exits-sig-fin__skeleton--sm" />
              <span className="exits-sig-fin__skeleton exits-sig-fin__skeleton--sm" />
              <span className="exits-sig-fin__skeleton exits-sig-fin__skeleton--bar" />
            </div>
          ) : isUnavailable ? (
            <EmptyPanel
              icon={<span className="exits-sig-fin__empty-glyph">!</span>}
              title={unavailableTitle}
              detail={unavailableDetail}
              testId={`${testIdPrefix}-unavailable`}
            />
          ) : panel === "no-credit" ? (
            <EmptyPanel
              icon={<span className="exits-sig-fin__empty-glyph">▣</span>}
              title={noCreditTitle}
              detail={noCreditDetail}
              testId={`${testIdPrefix}-no-credit`}
            />
          ) : panel === "debt-without-credit" ? (
            <>
              <div className="exits-sig-fin__store-grid">
                <div className="exits-sig-fin__col">
                  <p className="exits-sig-fin__breakdown-label">{unpaidOrdersLabel}</p>
                  <p className="exits-sig-fin__breakdown-amt" data-testid={`${testIdPrefix}-orders`}>
                    {amounts.unpaidOrders == null
                      ? ordersUnavailableLabel
                      : hidden
                        ? HIDDEN_MASK
                        : `${amounts.unpaidOrders} ${amounts.unpaidOrders === 1 ? "order" : "orders"}`}
                  </p>
                </div>
                <div className="exits-sig-fin__divider" aria-hidden />
                <div className="exits-sig-fin__col exits-sig-fin__col--end">
                  <p className="exits-sig-fin__breakdown-label">{creditLimitLabel}</p>
                  <p className="exits-sig-fin__breakdown-amt" data-testid={`${testIdPrefix}-limit`}>
                    —
                  </p>
                </div>
              </div>
              <EmptyPanel
                icon={<span className="exits-sig-fin__empty-glyph">▣</span>}
                title={debtNoCreditTitle}
                detail={debtNoCreditDetail}
                testId={`${testIdPrefix}-debt-no-credit`}
              />
            </>
          ) : (
            <>
              <div className="exits-sig-fin__store-grid">
                <div className="exits-sig-fin__col">
                  <p className="exits-sig-fin__breakdown-label">{unpaidOrdersLabel}</p>
                  <p className="exits-sig-fin__breakdown-amt" data-testid={`${testIdPrefix}-orders`}>
                    {amounts.unpaidOrders == null
                      ? ordersUnavailableLabel
                      : hidden
                        ? HIDDEN_MASK
                        : `${amounts.unpaidOrders} ${amounts.unpaidOrders === 1 ? "order" : "orders"}`}
                  </p>
                </div>
                <div className="exits-sig-fin__divider" aria-hidden />
                <div className="exits-sig-fin__col exits-sig-fin__col--end">
                  <p className="exits-sig-fin__breakdown-label">{creditLimitLabel}</p>
                  <p className="exits-sig-fin__breakdown-amt">
                    {amounts.creditLimit == null ? (
                      <span data-testid={`${testIdPrefix}-limit`}>—</span>
                    ) : (
                      <AmountOrMask
                        amount={amounts.creditLimit}
                        hidden={hidden}
                        testId={`${testIdPrefix}-limit`}
                        skeletonClass="exits-sig-fin__skeleton--sm"
                      />
                    )}
                  </p>
                </div>
              </div>

              <div className="exits-sig-fin__credit" data-testid={`${testIdPrefix}-credit`}>
                <div className="exits-sig-fin__credit-head">
                  <span className="exits-sig-fin__breakdown-label">{creditUsedLabel}</span>
                  <span
                    className="exits-sig-fin__credit-pct"
                    data-utilization={band}
                    data-testid={`${testIdPrefix}-utilization`}
                  >
                    {hidden ? HIDDEN_MASK : formatUtilization(amounts.utilizationPercent)}
                  </span>
                </div>
                <div
                  className="exits-sig-fin__progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(barWidth)}
                  aria-label={creditUsedLabel}
                  data-utilization={band}
                >
                  <span
                    className="exits-sig-fin__progress-fill"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <p className="exits-sig-fin__credit-avail">
                  {amounts.availableCredit == null ? (
                    <span data-testid={`${testIdPrefix}-available`}>—</span>
                  ) : (
                    <>
                      <AmountOrMask
                        amount={amounts.availableCredit}
                        hidden={hidden}
                        testId={`${testIdPrefix}-available`}
                        skeletonClass="exits-sig-fin__skeleton--sm"
                      />{" "}
                      <span className="exits-sig-fin__credit-avail-label">{availableCreditLabel}</span>
                    </>
                  )}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

const DEFAULT_STORE: SignatureStoreFinancialAmounts = {
  total: 0,
  unpaidOrders: null,
  creditLimit: null,
  creditUsed: null,
  availableCredit: null,
  utilizationPercent: null,
  panel: "no-credit",
};

/**
 * Signature Gradient Financial Carousel — Lent / Owe / Store swipeable cards.
 * Production owner for Personal Home Financial Overview (port 2030).
 */
export function ExitsSignatureFinancialCarousel({
  lent,
  owe,
  store = DEFAULT_STORE,
  title = "Financial Overview",
  lentLabel = "Lent",
  oweLabel = "Owe",
  storeLabel = "Store",
  totalLentLabel = "Total I Lent",
  totalOweLabel = "Total I Owe",
  totalStoreLabel = "Total Store to Pay",
  myRecordsLabel = "My Records",
  sharedLabel = "Shared with Me",
  unpaidOrdersLabel = "Unpaid Orders",
  creditLimitLabel = "Credit Limit",
  creditUsedLabel = "Credit used",
  availableCreditLabel = "available credit",
  noCreditTitle = "No store credit assigned",
  noCreditDetail = "None of your stores have granted you a credit limit.",
  lentEmptyTitle = "No outstanding lent balances",
  lentEmptyDetail = "Your outstanding receivables will appear here.",
  oweEmptyTitle = "No outstanding debts",
  oweEmptyDetail = "Your outstanding personal debts will appear here.",
  debtNoCreditTitle = "Credit facility unavailable",
  debtNoCreditDetail = "Outstanding store balances remain payable. Active credit is not available.",
  unavailableTitle = "Financial data unavailable",
  unavailableDetail = "We could not load this balance. Try again later.",
  ordersUnavailableLabel = "—",
  segmentAriaLabel = "Financial category",
  lentDotLabel = "Show I Lent",
  oweDotLabel = "Show I Owe",
  storeDotLabel = "Show Store to Pay",
  loading = false,
  storeLoading = false,
  lentState = "ok",
  oweState = "ok",
  storeState = "ok",
  amountsHidden: amountsHiddenProp,
  defaultAmountsHidden = false,
  side: sideProp,
  defaultSide = "lent",
  onSideChange,
  className,
  testId = "exits-signature-financial-carousel",
  forceReducedMotion,
}: ExitsSignatureFinancialCarouselProps) {
  const reactId = useId();
  const reduceMotionHook = useReducedMotion();
  const reduceMotion = Boolean(forceReducedMotion || reduceMotionHook);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollingProgrammatically = useRef(false);

  const [uncontrolledSide, setUncontrolledSide] = useState<SignatureFinancialSide>(defaultSide);

  const side = sideProp ?? uncontrolledSide;
  const amountsHidden = amountsHiddenProp ?? defaultAmountsHidden;

  const setSide = useCallback(
    (next: SignatureFinancialSide) => {
      if (sideProp === undefined) setUncontrolledSide(next);
      onSideChange?.(next);
    },
    [onSideChange, sideProp],
  );

  const sideIndex = (s: SignatureFinancialSide) => Math.max(0, SIDES.indexOf(s));

  const scrollToSide = useCallback(
    (next: SignatureFinancialSide) => {
      const track = trackRef.current;
      if (!track) return;
      const index = sideIndex(next);
      const width = track.clientWidth || 0;
      if (width <= 0) return;
      const left = index * width;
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
          left,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      } else {
        track.scrollLeft = left;
        clearFlag();
      }
    },
    [reduceMotion],
  );

  const selectSide = useCallback(
    (next: SignatureFinancialSide) => {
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
      const index = Math.min(2, Math.max(0, Math.round(track.scrollLeft / width)));
      setSide(SIDES[index] ?? "lent");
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
      selectSide(SIDES[Math.min(2, idx + 1)] ?? "store");
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectSide(SIDES[Math.max(0, idx - 1)] ?? "lent");
    } else if (event.key === "Home") {
      event.preventDefault();
      selectSide("lent");
    } else if (event.key === "End") {
      event.preventDefault();
      selectSide("store");
    }
  }

  const titleId = `${reactId}-title`;

  return (
    <section
      className={cn("exits-sig-fin", className)}
      data-testid={testId}
      data-side={side}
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
          <ExitsSegmentedControl
            id={`${reactId}-seg`}
            label={segmentAriaLabel}
            hideLabel
            appearance="solid"
            shape="pill"
            size="sm"
            fitContent
            overflowChevrons={false}
            value={side}
            onChange={(value) => selectSide(value as SignatureFinancialSide)}
            className="exits-sig-fin__segment"
            options={[
              { value: "lent", label: lentLabel },
              { value: "owe", label: oweLabel },
              { value: "store", label: storeLabel },
            ]}
          />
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
        <div className="exits-sig-fin__slide" data-testid={`${testId}-slide-lent`}>
          <ExitsSignatureFinancialDirectionCard
            side="lent"
            amounts={lent}
            totalLabel={totalLentLabel}
            myRecordsLabel={myRecordsLabel}
            sharedLabel={sharedLabel}
            emptyTitle={lentEmptyTitle}
            emptyDetail={lentEmptyDetail}
            unavailableTitle={unavailableTitle}
            unavailableDetail={unavailableDetail}
            dataState={lentState}
            hidden={amountsHidden}
            loading={loading}
            testIdPrefix={`${testId}-lent`}
          />
        </div>
        <div className="exits-sig-fin__slide" data-testid={`${testId}-slide-owe`}>
          <ExitsSignatureFinancialDirectionCard
            side="owe"
            amounts={owe}
            totalLabel={totalOweLabel}
            myRecordsLabel={myRecordsLabel}
            sharedLabel={sharedLabel}
            emptyTitle={oweEmptyTitle}
            emptyDetail={oweEmptyDetail}
            unavailableTitle={unavailableTitle}
            unavailableDetail={unavailableDetail}
            dataState={oweState}
            hidden={amountsHidden}
            loading={loading}
            testIdPrefix={`${testId}-owe`}
          />
        </div>
        <div className="exits-sig-fin__slide" data-testid={`${testId}-slide-store`}>
          <StoreSignatureCard
            amounts={store}
            totalLabel={totalStoreLabel}
            unpaidOrdersLabel={unpaidOrdersLabel}
            creditLimitLabel={creditLimitLabel}
            creditUsedLabel={creditUsedLabel}
            availableCreditLabel={availableCreditLabel}
            noCreditTitle={noCreditTitle}
            noCreditDetail={noCreditDetail}
            debtNoCreditTitle={debtNoCreditTitle}
            debtNoCreditDetail={debtNoCreditDetail}
            unavailableTitle={unavailableTitle}
            unavailableDetail={unavailableDetail}
            ordersUnavailableLabel={ordersUnavailableLabel}
            dataState={storeState}
            hidden={amountsHidden}
            loading={loading || storeLoading}
            testIdPrefix={`${testId}-store`}
          />
        </div>
      </div>

      <div className="exits-sig-fin__pager" data-testid={`${testId}-pager`}>
        <span className="exits-sig-fin__pager-line" aria-hidden="true" />
        <ul className="exits-sig-fin__dots" aria-label="Carousel pagination">
          {(
            [
              ["lent", lentDotLabel],
              ["owe", oweDotLabel],
              ["store", storeDotLabel],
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

/** Studio / test helpers — deterministic fixtures only (never production Home). */
export const SIGNATURE_FIN_FIXTURE_REFERENCE = {
  lent: { total: 7_768_000, myRecords: 7_765_000, sharedWithMe: 3_000 },
  owe: { total: 75_000, myRecords: 75_000, sharedWithMe: 0 },
  store: {
    total: 8_450,
    unpaidOrders: 3,
    creditLimit: 25_000,
    creditUsed: 8_450,
    availableCredit: 16_550,
    utilizationPercent: 33.8,
    panel: "consumed-credit" as const,
  },
} as const;

export const SIGNATURE_FIN_FIXTURE_ZERO = {
  lent: { total: 0, myRecords: 0, sharedWithMe: 0 },
  owe: { total: 0, myRecords: 0, sharedWithMe: 0 },
  store: {
    total: 0,
    unpaidOrders: null,
    creditLimit: null,
    creditUsed: null,
    availableCredit: null,
    utilizationPercent: null,
    panel: "no-credit" as const,
  },
} as const;

export const SIGNATURE_FIN_FIXTURE_LARGE = {
  lent: { total: 999_999_999.99, myRecords: 500_000_000.5, sharedWithMe: 499_999_999.49 },
  owe: { total: 123_456_789.01, myRecords: 100_000_000, sharedWithMe: 23_456_789.01 },
  store: {
    total: 88_888.88,
    unpaidOrders: 12,
    creditLimit: 100_000,
    creditUsed: 88_888.88,
    availableCredit: 11_111.12,
    utilizationPercent: 88.88888,
    panel: "consumed-credit" as const,
  },
} as const;

export const SIGNATURE_FIN_FIXTURE_STORE_UNUSED = {
  ...SIGNATURE_FIN_FIXTURE_ZERO,
  store: {
    total: 0,
    unpaidOrders: 0,
    creditLimit: 25_000,
    creditUsed: 0,
    availableCredit: 25_000,
    utilizationPercent: 0,
    panel: "unused-credit" as const,
  },
} as const;

export const SIGNATURE_FIN_FIXTURE_STORE_FULL = {
  ...SIGNATURE_FIN_FIXTURE_ZERO,
  store: {
    total: 25_000,
    unpaidOrders: 5,
    creditLimit: 25_000,
    creditUsed: 25_000,
    availableCredit: 0,
    utilizationPercent: 100,
    panel: "consumed-credit" as const,
  },
} as const;

export const SIGNATURE_FIN_FIXTURE_STORE_EXCEEDED = {
  ...SIGNATURE_FIN_FIXTURE_ZERO,
  store: {
    total: 28_500,
    unpaidOrders: 6,
    creditLimit: 25_000,
    creditUsed: 28_500,
    availableCredit: 0,
    utilizationPercent: 114,
    panel: "consumed-credit" as const,
  },
} as const;

export const SIGNATURE_FIN_FIXTURE_STORE_DEBT_NO_CREDIT = {
  ...SIGNATURE_FIN_FIXTURE_ZERO,
  store: {
    total: 8_450,
    unpaidOrders: 2,
    creditLimit: null,
    creditUsed: null,
    availableCredit: null,
    utilizationPercent: null,
    panel: "debt-without-credit" as const,
  },
} as const;

export type SignatureFinFixture = {
  lent: SignatureFinancialAmounts;
  owe: SignatureFinancialAmounts;
  store?: SignatureStoreFinancialAmounts;
};

export function SignatureFinancialCarouselDemo(
  props: { fixture?: SignatureFinFixture } & Partial<ExitsSignatureFinancialCarouselProps>,
) {
  const { fixture = SIGNATURE_FIN_FIXTURE_REFERENCE, ...rest } = props;
  return (
    <ExitsSignatureFinancialCarousel
      lent={fixture.lent}
      owe={fixture.owe}
      store={fixture.store}
      {...rest}
    />
  );
}
