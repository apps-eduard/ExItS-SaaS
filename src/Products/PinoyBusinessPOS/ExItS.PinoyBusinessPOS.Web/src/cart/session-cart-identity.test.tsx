import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import type { PosCatalogProductDto } from "@/api/pos/pos-catalog-types";
import { SessionCartProvider, useSessionCart } from "@/cart/SessionCartProvider";

/**
 * B6.1.1: the live cart has an identity (instance + revision) that a late checkout completion
 * must match before it may clear the cart.
 */

const product = (id: string, price: number): PosCatalogProductDto => ({
  productId: id,
  organizationId: "11111111-1111-1111-1111-111111111111",
  name: id,
  unitOfMeasure: "Piece",
  sellingMode: "PerItem",
  sellingPrice: price,
  status: "Active",
  createdAtUtc: "2026-01-01T00:00:00Z",
  updatedAtUtc: "2026-01-01T00:00:00Z",
});

const wrapper = ({ children }: { children: ReactNode }) => (
  <SessionCartProvider>{children}</SessionCartProvider>
);

describe("session cart identity", () => {
  it("every change moves the revision; a cart emptied and rebuilt is a new instance", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper });
    act(() => result.current.addProduct(product("coke", 25)));
    const first = result.current.identity();
    act(() => result.current.addProduct(product("coke", 25)));
    const second = result.current.identity();
    expect(second.instanceId).toBe(first.instanceId);
    expect(second.revision).toBeGreaterThan(first.revision);

    act(() => result.current.clear());
    act(() => {
      result.current.addProduct(product("coke", 25));
      result.current.addProduct(product("coke", 25));
    });
    // Identical lines, but a separate cart.
    expect(result.current.identity().instanceId).not.toBe(first.instanceId);
  });

  it("clearIfCurrent clears only the exact cart instance and revision it was given", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper });
    act(() => result.current.addProduct(product("coke", 25)));
    const submitted = result.current.identity();
    act(() => result.current.addProduct(product("chips", 15)));

    let cleared = true;
    act(() => {
      cleared = result.current.clearIfCurrent(submitted);
    });
    expect(cleared).toBe(false);
    expect(result.current.lineCount).toBe(2);

    const current = result.current.identity();
    act(() => {
      cleared = result.current.clearIfCurrent(current);
    });
    expect(cleared).toBe(true);
    expect(result.current.lineCount).toBe(0);
  });

  it("a cart confirmed under one user, organization or branch is not cleared under another", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper });
    act(() => result.current.bindScope("user-a|org-1|br-1"));
    act(() => result.current.addProduct(product("coke", 25)));
    const submitted = result.current.identity();
    expect(submitted.scopeKey).toBe("user-a|org-1|br-1");

    act(() => result.current.bindScope("user-b|org-1|br-1"));
    let cleared = true;
    act(() => {
      cleared = result.current.clearIfCurrent(submitted);
    });
    expect(cleared).toBe(false);
    expect(result.current.lineCount).toBe(1);
  });

  it("the identity is read live, not from a captured render", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper });
    act(() => result.current.addProduct(product("coke", 25)));
    const captured = result.current;
    const submitted = captured.identity();
    act(() => result.current.removeLine(result.current.lines[0]!.lineKey));
    act(() => result.current.addProduct(product("coke", 25)));
    // A callback holding the old render still sees the current cart.
    expect(captured.identity()).toEqual(result.current.identity());
    expect(captured.identity().instanceId).not.toBe(submitted.instanceId);
  });
});
