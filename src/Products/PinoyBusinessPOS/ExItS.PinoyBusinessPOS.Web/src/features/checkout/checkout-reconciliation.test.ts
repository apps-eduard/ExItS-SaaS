import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PosApiError } from "@/api/pos/pos-http";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  CheckoutRecoveryJournal,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
} from "@/features/checkout/checkout-recovery-journal";
import {
  classifyCheckoutFailure,
  lookupCheckoutSale,
  prepareCheckoutSubmission,
} from "@/features/checkout/checkout-reconciliation";

const scope: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 50,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-1",
};
const recordedSale = {
  saleId: "sale-1",
  saleNumber: "S-0001",
  total: 50,
  lines: [],
} as unknown as PosSaleDto;

const notFound = () =>
  new PosApiError(404, { title: "Not found", errorCode: "pos.sale.not_found" } as never);

let journal: CheckoutRecoveryJournal;

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  journal = new CheckoutRecoveryJournal({ tabId: "tab-1", locks: null });
});

afterEach(() => {
  journal.close();
});

async function leaveUnknownAttempt() {
  await journal.claim(scope, summary, "sale-1");
  await journal.markUnknown("sale-1");
}

describe("classifyCheckoutFailure", () => {
  it("treats a payload mismatch on the same sale id as an earlier recorded sale", () => {
    const error = new PosApiError(409, {
      title: "Conflict",
      outcomeCode: "conflict_payload_mismatch",
      serverReference: "sale-1",
    } as never);
    expect(classifyCheckoutFailure(error, "sale-1")).toEqual({
      kind: "recorded_elsewhere",
      saleId: "sale-1",
    });
  });

  it("treats server, timeout and network failures as ambiguous, never as rejected", () => {
    expect(classifyCheckoutFailure(new PosApiError(502, { title: "Bad gateway" }), "s")).toEqual({
      kind: "ambiguous",
    });
    expect(classifyCheckoutFailure(new PosApiError(408, { title: "Timeout" }), "s")).toEqual({
      kind: "ambiguous",
    });
    expect(classifyCheckoutFailure(new TypeError("Failed to fetch"), "s")).toEqual({
      kind: "ambiguous",
    });
    expect(classifyCheckoutFailure(new Error("unexpected"), "s")).toEqual({ kind: "ambiguous" });
  });

  it("treats other client errors as rejected", () => {
    expect(classifyCheckoutFailure(new PosApiError(422, { title: "Invalid" }), "s")).toEqual({
      kind: "rejected",
    });
    expect(classifyCheckoutFailure(new PosApiError(409, { title: "Shift closed" }), "s")).toEqual({
      kind: "rejected",
    });
  });
});

describe("lookupCheckoutSale", () => {
  it("maps the server's answers", async () => {
    await expect(lookupCheckoutSale(async () => recordedSale, "sale-1")).resolves.toEqual({
      kind: "recorded",
      sale: recordedSale,
    });
    await expect(lookupCheckoutSale(() => Promise.reject(notFound()), "sale-1")).resolves.toEqual({
      kind: "not_recorded",
    });
    await expect(
      lookupCheckoutSale(() => Promise.reject(new PosApiError(403, { title: "Forbidden" })), "s"),
    ).resolves.toEqual({ kind: "cannot_verify", status: 403 });
    await expect(
      lookupCheckoutSale(() => Promise.reject(new TypeError("Failed to fetch")), "s"),
    ).resolves.toEqual({ kind: "unreachable" });
  });

  it("does not take a 404 without the not-found code as proof of absence", async () => {
    await expect(
      lookupCheckoutSale(() => Promise.reject(new PosApiError(404, { title: "Route" })), "s"),
    ).resolves.toEqual({ kind: "cannot_verify", status: 404 });
  });
});

describe("prepareCheckoutSubmission", () => {
  it("submits with a fresh sale id when nothing is open", async () => {
    const lookup = vi.fn();
    const plan = await prepareCheckoutSubmission({
      journal,
      scope,
      summary,
      newSaleId: "sale-1",
      lookup,
    });
    expect(plan).toMatchObject({ kind: "submit", reused: false, attempt: { saleId: "sale-1" } });
    expect(lookup).not.toHaveBeenCalled();
  });

  it("reconciles a recorded earlier attempt and never resubmits it", async () => {
    await leaveUnknownAttempt();
    const lookup = vi.fn(async () => recordedSale);
    const plan = await prepareCheckoutSubmission({
      journal,
      scope,
      summary,
      newSaleId: "sale-2",
      lookup,
    });
    expect(plan).toMatchObject({ kind: "reconciled", outcome: { kind: "recorded" } });
    expect(lookup).toHaveBeenCalledWith("sale-1");
    expect(await journal.findActiveAttempt(scope)).toBeNull();
  });

  it("resubmits with the same sale id once the server confirms it was not recorded", async () => {
    await leaveUnknownAttempt();
    const plan = await prepareCheckoutSubmission({
      journal,
      scope,
      summary,
      newSaleId: "sale-2",
      lookup: () => Promise.reject(notFound()),
    });
    expect(plan).toMatchObject({ kind: "submit", reused: true, attempt: { saleId: "sale-1" } });
  });

  it("only reuses the reserved sale id when the session cannot read sales", async () => {
    await leaveUnknownAttempt();
    const plan = await prepareCheckoutSubmission({
      journal,
      scope,
      summary,
      newSaleId: "sale-2",
      lookup: () => Promise.reject(new PosApiError(403, { title: "Forbidden" })),
    });
    expect(plan).toMatchObject({ kind: "submit", reused: true, attempt: { saleId: "sale-1" } });
  });

  it("blocks submission while the server cannot be reached", async () => {
    await leaveUnknownAttempt();
    const plan = await prepareCheckoutSubmission({
      journal,
      scope,
      summary,
      newSaleId: "sale-2",
      lookup: () => Promise.reject(new TypeError("Failed to fetch")),
    });
    expect(plan).toMatchObject({ kind: "reconciled", outcome: { kind: "unreachable" } });
    const stored = await journal.findActiveAttempt(scope);
    expect(stored).toMatchObject({ saleId: "sale-1", state: "unknown" });
    expect(stored?.lastCheckedAt).not.toBeNull();
  });

  it("does not submit when durable recovery is unavailable", async () => {
    const unavailable = new CheckoutRecoveryJournal({ available: false, locks: null });
    const lookup = vi.fn();
    const plan = await prepareCheckoutSubmission({
      journal: unavailable,
      scope,
      summary,
      newSaleId: "sale-1",
      lookup,
    });
    expect(plan).toEqual({ kind: "unavailable", reason: "unsupported" });
    expect(lookup).not.toHaveBeenCalled();
  });
});
