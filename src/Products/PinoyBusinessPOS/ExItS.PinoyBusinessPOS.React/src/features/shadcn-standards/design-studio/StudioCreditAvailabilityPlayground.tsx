import { useMemo, useState } from "react";
import { ExitsCreditAvailability } from "@/components/exits/ExitsCreditAvailability";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { copyUiSnippet } from "@/features/ui-standards/copyUiSnippet";
import {
  CREDIT_AVAILABILITY_GLOBAL_DEFAULT_COMMAND,
  projectCreditAvailability,
} from "@/features/ui-standards/credit-availability-global-default";

type CreditPreset = "normal" | "low" | "insufficient";

const PRESETS: Record<
  CreditPreset,
  {
    creditLimit: number;
    outstandingBalance: number;
    pendingOrders: number;
    orderTotal: number;
  }
> = {
  normal: {
    creditLimit: 10_000,
    outstandingBalance: 2_000,
    pendingOrders: 500,
    orderTotal: 1_250,
  },
  low: {
    creditLimit: 5_000,
    outstandingBalance: 3_800,
    pendingOrders: 400,
    orderTotal: 450,
  },
  insufficient: {
    creditLimit: 2_000,
    outstandingBalance: 1_200,
    pendingOrders: 300,
    orderTotal: 650,
  },
};

function availableFromParts(
  creditLimit: number,
  outstandingBalance: number,
  pendingOrders: number,
): number {
  return Math.round((creditLimit - outstandingBalance - pendingOrders) * 100) / 100;
}

const LABELS = {
  available: "Available credit",
  remainingPercent: "Remaining credit",
  creditLimit: "Credit limit",
  outstanding: "Outstanding",
  pending: "Pending orders",
  orderTotal: "This order",
  remainingAfterOrder: "Remaining after order",
  insufficientTitle: "Not enough credit",
  insufficientDetail: "Not enough available Utang credit for this order.",
} as const;

/**
 * Design Studio — Credit Availability (Utang projected remaining).
 */
export function StudioCreditAvailabilityPlayground() {
  const [preset, setPreset] = useState<CreditPreset>("normal");
  const [creditLimit, setCreditLimit] = useState(PRESETS.normal.creditLimit);
  const [outstandingBalance, setOutstandingBalance] = useState(
    PRESETS.normal.outstandingBalance,
  );
  const [pendingOrders, setPendingOrders] = useState(PRESETS.normal.pendingOrders);
  const [orderTotal, setOrderTotal] = useState(PRESETS.normal.orderTotal);

  const availableCredit = useMemo(
    () => availableFromParts(creditLimit, outstandingBalance, pendingOrders),
    [creditLimit, outstandingBalance, pendingOrders],
  );

  const model = useMemo(
    () =>
      projectCreditAvailability({
        creditLimit,
        availableCredit,
        outstandingBalance,
        pendingOrders,
        orderTotal,
      }),
    [availableCredit, creditLimit, orderTotal, outstandingBalance, pendingOrders],
  );

  function applyPreset(next: CreditPreset) {
    const values = PRESETS[next];
    setPreset(next);
    setCreditLimit(values.creditLimit);
    setOutstandingBalance(values.outstandingBalance);
    setPendingOrders(values.pendingOrders);
    setOrderTotal(values.orderTotal);
  }

  function reset() {
    applyPreset("normal");
  }

  function copyCommand() {
    void copyUiSnippet(
      [
        CREDIT_AVAILABILITY_GLOBAL_DEFAULT_COMMAND,
        `preset=${preset}`,
        `creditLimit=${creditLimit}`,
        `outstanding=${outstandingBalance}`,
        `pending=${pendingOrders}`,
        `available=${availableCredit}`,
        `orderTotal=${orderTotal}`,
        `remainingAfter=${model.remainingAfterOrder}`,
        `remainingPct=${model.progressPercent}`,
        `tone=${model.tone}`,
      ].join("\n"),
    );
  }

  return (
    <div className="space-y-6" data-testid="studio-credit-availability-playground">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={reset}
          data-testid="studio-credit-availability-reset"
        >
          Reset
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={copyCommand}
          data-testid="studio-credit-availability-copy"
        >
          Copy
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(PRESETS) as CreditPreset[]).map((id) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={preset === id ? "default" : "outline"}
            onClick={() => applyPreset(id)}
            data-testid={`studio-credit-preset-${id}`}
          >
            {id === "normal"
              ? "Normal"
              : id === "low"
                ? "Low"
                : "Insufficient"}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="studio-credit-limit">Credit limit</Label>
          <Input
            id="studio-credit-limit"
            type="number"
            inputMode="decimal"
            value={creditLimit}
            onChange={(e) => {
              setPreset("normal");
              setCreditLimit(Number(e.target.value));
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="studio-credit-outstanding">Outstanding balance</Label>
          <Input
            id="studio-credit-outstanding"
            type="number"
            inputMode="decimal"
            value={outstandingBalance}
            onChange={(e) => {
              setPreset("normal");
              setOutstandingBalance(Number(e.target.value));
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="studio-credit-pending">Pending orders</Label>
          <Input
            id="studio-credit-pending"
            type="number"
            inputMode="decimal"
            value={pendingOrders}
            onChange={(e) => {
              setPreset("normal");
              setPendingOrders(Number(e.target.value));
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="studio-credit-order">Order amount (incl. delivery)</Label>
          <Input
            id="studio-credit-order"
            type="number"
            inputMode="decimal"
            value={orderTotal}
            onChange={(e) => {
              setPreset("normal");
              setOrderTotal(Number(e.target.value));
            }}
          />
        </div>
      </div>

      <p className="m-0 text-xs text-muted-foreground">
        Derived available credit {availableCredit.toFixed(2)} · projected remaining{" "}
        {model.remainingAfterOrder.toFixed(2)} · {model.progressPercent.toFixed(1)}% · tone{" "}
        {model.tone}. Light/Dark and dynamic primary inherit Preferences / Studio Appearance.
      </p>

      <div className="max-w-md rounded-[1rem] border border-border/60 bg-card p-4">
        <ExitsCreditAvailability
          creditLimit={creditLimit}
          availableCredit={availableCredit}
          outstandingBalance={outstandingBalance}
          pendingOrders={pendingOrders}
          orderTotal={orderTotal}
          labels={LABELS}
          data-testid="studio-credit-availability-sample"
        />
      </div>
    </div>
  );
}
