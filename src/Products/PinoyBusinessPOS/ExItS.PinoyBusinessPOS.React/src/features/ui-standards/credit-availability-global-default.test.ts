import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CREDIT_AVAILABILITY_AMOUNT_SIZE,
  CREDIT_AVAILABILITY_AMOUNT_WEIGHT,
  CREDIT_AVAILABILITY_BAR_HEIGHT_PX,
  CREDIT_AVAILABILITY_BAR_RADIUS,
  CREDIT_AVAILABILITY_GLOBAL_DEFAULT_COMMAND,
  CREDIT_AVAILABILITY_LOW_PERCENT,
  CREDIT_AVAILABILITY_PERCENT_SIZE,
  CREDIT_AVAILABILITY_PERCENT_WEIGHT,
  CREDIT_AVAILABILITY_PROGRESS_MS,
  clampCreditPercent,
  projectCreditAvailability,
  safeCreditMoney,
} from "@/features/ui-standards/credit-availability-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Credit availability global default", () => {
  it("locks projected bar recipe tokens", () => {
    expect(CREDIT_AVAILABILITY_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext credit-availability projected bar global-default",
    );
    expect(CREDIT_AVAILABILITY_AMOUNT_SIZE).toBe("1.5rem");
    expect(CREDIT_AVAILABILITY_AMOUNT_WEIGHT).toBe(600);
    expect(CREDIT_AVAILABILITY_PERCENT_SIZE).toBe("0.8125rem");
    expect(CREDIT_AVAILABILITY_PERCENT_WEIGHT).toBe(600);
    expect(CREDIT_AVAILABILITY_BAR_HEIGHT_PX).toBe(8);
    expect(CREDIT_AVAILABILITY_BAR_RADIUS).toBe("9999px");
    expect(CREDIT_AVAILABILITY_PROGRESS_MS).toBe(300);
    expect(CREDIT_AVAILABILITY_LOW_PERCENT).toBe(20);
  });

  it("wires shared component + CSS", () => {
    const component = read("components/exits/ExitsCreditAvailability.tsx");
    const css = read("components/exits/exits-credit-availability.css");
    expect(component).toContain("projectCreditAvailability");
    expect(component).toContain("MoneyDisplay");
    expect(css).toContain("exits-credit-availability__fill");
    expect(css).toContain("300ms");
  });
});

describe("projectCreditAvailability", () => {
  it("projects remaining credit including delivery in order total", () => {
    const model = projectCreditAvailability({
      creditLimit: 1000,
      availableCredit: 800,
      outstandingBalance: 150,
      pendingOrders: 50,
      orderTotal: 250,
    });
    expect(model.remainingAfterOrder).toBe(550);
    expect(model.progressPercent).toBe(55);
    expect(model.tone).toBe("primary");
    expect(model.insufficient).toBe(false);
  });

  it("uses warning when remaining is above 0 through 20%", () => {
    const model = projectCreditAvailability({
      creditLimit: 1000,
      availableCredit: 250,
      orderTotal: 100,
    });
    expect(model.remainingAfterOrder).toBe(150);
    expect(model.progressPercent).toBe(15);
    expect(model.tone).toBe("warning");
  });

  it("uses danger when remaining is zero or insufficient", () => {
    const zero = projectCreditAvailability({
      creditLimit: 500,
      availableCredit: 100,
      orderTotal: 100,
    });
    expect(zero.remainingAfterOrder).toBe(0);
    expect(zero.progressPercent).toBe(0);
    expect(zero.tone).toBe("danger");
    expect(zero.insufficient).toBe(false);

    const short = projectCreditAvailability({
      creditLimit: 500,
      availableCredit: 80,
      orderTotal: 100,
    });
    expect(short.remainingAfterOrder).toBe(-20);
    expect(short.progressPercent).toBe(0);
    expect(short.tone).toBe("danger");
    expect(short.insufficient).toBe(true);
  });

  it("handles zero limits, missing data and negative balances safely", () => {
    expect(safeCreditMoney(undefined)).toBe(0);
    expect(safeCreditMoney(Number.NaN)).toBe(0);
    expect(clampCreditPercent(140)).toBe(100);
    expect(clampCreditPercent(-8)).toBe(0);

    const missing = projectCreditAvailability({});
    expect(missing.creditLimit).toBe(0);
    expect(missing.availableCredit).toBe(0);
    expect(missing.progressPercent).toBe(0);
    expect(missing.tone).toBe("danger");

    const negativeAvail = projectCreditAvailability({
      creditLimit: 1000,
      availableCredit: -50,
      orderTotal: 10,
    });
    expect(negativeAvail.insufficient).toBe(true);
    expect(negativeAvail.progressPercent).toBe(0);
  });
});
