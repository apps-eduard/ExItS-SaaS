import { useMemo, useState } from "react";
import {
  ClipboardList,
  Package,
  Wallet,
  Activity,
} from "lucide-react";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsCompactOrderSummary } from "@/components/exits/ExitsCompactOrderSummary";
import { ExitsOrderProgress } from "@/components/exits/ExitsOrderProgress";
import { Button } from "@/components/shadcn/button";
import { resolveBuyerOrderProgress } from "@/features/customer-ordering/buyer-order-progress";
import { copyUiSnippet } from "@/features/ui-standards/copyUiSnippet";
import {
  CARD_TITLE_ICON_GLOBAL_DEFAULT_COMMAND,
  CARD_TITLE_ICON_SECTION_TONE,
  CARD_TITLE_ICON_TONES,
  type CardTitleIconTone,
} from "@/features/ui-standards/card-title-icon-global-default";
import { COMPACT_ORDER_SUMMARY_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/compact-order-summary-global-default";

const SAMPLE_LINES_REGULAR = [
  { id: "1", quantity: 2, name: "Pancit Canton", unit: "pc", amount: 50 },
  { id: "2", quantity: 1, name: "Bottled Water", unit: "pc", amount: 20 },
  {
    id: "3",
    quantity: 1,
    name: "Extra-long specialty name with chili garlic and toasted sesame",
    unit: "pc",
    amount: 85.5,
  },
] as const;

const SAMPLE_LINES_WEIGHTED = [
  { id: "w1", quantity: 1.25, name: "Fresh Tilapia", unit: "kg", amount: 225 },
  { id: "w2", quantity: 0.5, name: "Ground Pork", unit: "kg", amount: 140 },
] as const;

const PROGRESS_PRESETS = [
  {
    id: "submitted",
    label: "Submitted",
    order: { status: "Submitted", fulfillmentStatus: "Pending", fulfillmentType: "Pickup" },
  },
  {
    id: "preparing",
    label: "Preparing",
    order: { status: "Accepted", fulfillmentStatus: "Preparing", fulfillmentType: "Pickup" },
  },
  {
    id: "ready-pickup",
    label: "Ready (pickup)",
    order: {
      status: "Accepted",
      fulfillmentStatus: "ReadyForPickup",
      fulfillmentType: "Pickup",
    },
  },
  {
    id: "out",
    label: "Out for delivery",
    order: {
      status: "Accepted",
      fulfillmentStatus: "OutForDelivery",
      fulfillmentType: "Delivery",
    },
  },
  {
    id: "cancelled",
    label: "Cancelled",
    order: { status: "Cancelled", fulfillmentStatus: "Pending", fulfillmentType: "Pickup" },
  },
] as const;

const TITLE_ICON_SAMPLES: ReadonlyArray<{
  tone: CardTitleIconTone;
  label: string;
  icon: typeof Package;
}> = [
  { tone: "orange", label: "Order Status", icon: Activity },
  { tone: "teal", label: "Fulfillment & Schedule", icon: Package },
  { tone: "violet", label: "Payment", icon: Wallet },
  { tone: "blue", label: "Order Summary", icon: ClipboardList },
];

/**
 * Design Studio — Card Title Icon · Compact Order Summary · Order Progress.
 */
export function StudioOrderCommercePlayground() {
  const [tone, setTone] = useState<CardTitleIconTone>("teal");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("delivery");
  const [weighted, setWeighted] = useState(false);
  const [progressId, setProgressId] = useState<string>("preparing");

  const lines = weighted ? SAMPLE_LINES_WEIGHTED : SAMPLE_LINES_REGULAR;
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const deliveryFee = fulfillment === "delivery" ? 49 : null;
  const total = subtotal + (deliveryFee ?? 0);

  const progressPreset =
    PROGRESS_PRESETS.find((p) => p.id === progressId) ?? PROGRESS_PRESETS[1];
  const progressModel = useMemo(
    () => resolveBuyerOrderProgress(progressPreset.order),
    [progressPreset],
  );

  function reset() {
    setTone("teal");
    setFulfillment("delivery");
    setWeighted(false);
    setProgressId("preparing");
  }

  function copyCommand() {
    void copyUiSnippet(
      [
        CARD_TITLE_ICON_GLOBAL_DEFAULT_COMMAND,
        COMPACT_ORDER_SUMMARY_GLOBAL_DEFAULT_COMMAND,
        `tone=${tone}`,
        `fulfillment=${fulfillment}`,
        `weighted=${weighted}`,
        `progress=${progressId}`,
      ].join("\n"),
    );
  }

  return (
    <div className="space-y-8" data-testid="studio-order-commerce-playground">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={reset} data-testid="studio-order-commerce-reset">
          Reset
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={copyCommand} data-testid="studio-order-commerce-copy">
          Copy
        </Button>
      </div>

      <section className="space-y-3" data-testid="studio-card-title-icon">
        <h3 className="m-0 text-sm font-semibold">Card Title Icon</h3>
        <p className="m-0 text-xs text-muted-foreground">
          Solid vibrant 32 · radius 12 · glyph 21 · white mark · fixed section colors.
        </p>
        <div className="flex flex-wrap gap-2">
          {CARD_TITLE_ICON_TONES.map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={tone === value ? "default" : "outline"}
              onClick={() => setTone(value)}
            >
              {value}
            </Button>
          ))}
        </div>
        <div className="flex flex-col gap-3 rounded-[1rem] border border-border/60 bg-card p-4">
          {TITLE_ICON_SAMPLES.map((sample) => (
            <h2 key={sample.tone} className="exits-card-title m-0 text-base font-semibold">
              <ExitsCardTitleIcon
                icon={sample.icon}
                tone={sample.tone === tone ? tone : sample.tone}
              />
              <span>{sample.label}</span>
            </h2>
          ))}
          <p className="m-0 text-xs text-muted-foreground">
            Section map: status {CARD_TITLE_ICON_SECTION_TONE.orderStatus} · fulfillment{" "}
            {CARD_TITLE_ICON_SECTION_TONE.fulfillment} · payment{" "}
            {CARD_TITLE_ICON_SECTION_TONE.payment} · summary{" "}
            {CARD_TITLE_ICON_SECTION_TONE.orderSummary}
          </p>
        </div>
      </section>

      <section className="space-y-3" data-testid="studio-compact-order-summary">
        <h3 className="m-0 text-sm font-semibold">Compact Order Summary</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={fulfillment === "pickup" ? "default" : "outline"}
            onClick={() => setFulfillment("pickup")}
          >
            Pickup
          </Button>
          <Button
            type="button"
            size="sm"
            variant={fulfillment === "delivery" ? "default" : "outline"}
            onClick={() => setFulfillment("delivery")}
          >
            Delivery
          </Button>
          <Button
            type="button"
            size="sm"
            variant={weighted ? "default" : "outline"}
            onClick={() => setWeighted((v) => !v)}
          >
            Weighted products
          </Button>
        </div>
        <div className="rounded-[1rem] border border-border/60 bg-card p-4">
          <ExitsCompactOrderSummary
            title="Order summary"
            productCountLabel={`${lines.length} products`}
            lines={[...lines]}
            subtotalLabel="Subtotal"
            subtotal={subtotal}
            deliveryFeeLabel="Delivery fee"
            deliveryFee={deliveryFee}
            totalLabel="Total"
            total={total}
            showTotal
            data-testid="studio-compact-summary-sample"
          />
        </div>
      </section>

      <section className="space-y-3" data-testid="studio-order-progress">
        <h3 className="m-0 text-sm font-semibold">Order Progress</h3>
        <div className="flex flex-wrap gap-2">
          {PROGRESS_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              type="button"
              size="sm"
              variant={progressId === preset.id ? "default" : "outline"}
              onClick={() => setProgressId(preset.id)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <div className="rounded-[1rem] border border-border/60 bg-card p-4">
          <ExitsOrderProgress
            order={progressPreset.order}
            model={progressModel}
            guidance="Studio sample — server-confirmed lifecycle only."
            data-testid="studio-order-progress-sample"
          />
        </div>
      </section>
    </div>
  );
}
