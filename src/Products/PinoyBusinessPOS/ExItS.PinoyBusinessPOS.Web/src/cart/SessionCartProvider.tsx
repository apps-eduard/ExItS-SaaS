import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { clearPendingQuotationConvert } from "@/api/pos/pos-quotations-client";
import type { PosCatalogProductDto, PosCatalogProductUnitDto } from "@/api/pos/pos-catalog-types";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  activeSellUnits,
  cartLineKey,
  isByWeightSellingMode,
  nextWeightCartQuantityKg,
  resolveSellUnitPrice,
  roundMoney,
  roundQuantity,
} from "@/cart/sell-cart-helpers";
import { registerCartLineCountGetter } from "@/pwa/apply-pwa-update";

export type SessionCartLinePriceOverride = {
  requestedUnitPrice: number;
  reason: string;
  /** Catalog unit price when the override was applied (ExpectedBaselineUnitPrice). */
  expectedBaselineUnitPrice: number;
};

export type SessionCartLine = {
  /** Stable key: productId + selected sell unit (or base). */
  lineKey: string;
  productId: string;
  sku: string | null;
  name: string;
  sellingMode: string;
  productUnitId: string | null;
  unitLabel: string;
  multiplierToBase: number;
  /** Catalog price for the selected sell unit (client preview / override baseline only). */
  unitPrice: number;
  /**
   * Cashier-entered quantity: count for PerItem / pack units, kilograms for ByWeight.
   * Line amount = quantity × effective unit price (override or catalog).
   */
  quantity: number;
  baseUnitOfMeasure: string;
  /** When false (and not ByWeight), quantity must be a whole number. */
  allowsCustomQuantity: boolean;
  /** Pending per-sale price override — never mutates catalog / Today's Price. */
  priceOverride?: SessionCartLinePriceOverride | null;
  /** Catalog thumb when the product was added — used for cart line imagery only. */
  hasImage?: boolean;
  imageVersion?: number | null;
};

export type AddCartLineOptions = {
  quantity?: number;
  unit?: PosCatalogProductUnitDto | null;
  /** When true, replace existing line quantity instead of adding. */
  replaceQuantity?: boolean;
};

type SessionCartContextValue = {
  lines: SessionCartLine[];
  /** Distinct cart lines (not summed pack quantities). */
  lineCount: number;
  /** Sum of entered quantities — used for legacy summary “N items” when all PerItem. */
  quantityTotal: number;
  subtotal: number;
  addProduct: (product: PosCatalogProductDto, quantity?: number) => void;
  addLine: (product: PosCatalogProductDto, options?: AddCartLineOptions) => void;
  setLineQuantity: (lineKey: string, quantity: number) => void;
  incrementLine: (lineKey: string) => void;
  decrementLine: (lineKey: string) => void;
  removeLine: (lineKey: string) => void;
  clear: () => void;
  /** The live cart's identity, read at call time (never from a captured render). */
  identity: () => SessionCartIdentity;
  /** Clears the cart only if it is still exactly `expected`; returns whether it matched. */
  clearIfCurrent: (expected: SessionCartIdentity) => boolean;
  /** Records the user, organization and branch the cart is used in (`SessionCartLifecycle`). */
  bindScope: (scopeKey: string | null) => void;
  /** This cart (as it was at `at`) was sent to the server under `saleId`. */
  noteSaleSent: (saleId: string, at: SessionCartIdentity, details: CartSaleSendDetails) => void;
  /**
   * The server definitively rejected a submission (`at`, `terms`) without recording `saleId`, or
   * the request was aborted before dispatch. Removes that send from `sends` so a historical
   * rejected revision never blocks ownership of a later valid purchase.
   */
  noteSaleRejected: (
    saleId: string,
    at: SessionCartIdentity,
    options: { terms: string; keepReserved: boolean },
  ) => void;
  /**
   * Authoritative HTTP 201 Created proof that `at` + `details.terms` created `saleId` on the
   * server (not an HTTP 200 idempotent replay of an earlier submission).
   */
  noteSaleCreated: (
    saleId: string,
    at: SessionCartIdentity,
    details: { terms: string; quotationId: string | null },
  ) => void;
  /**
   * The server confirmed that `saleId` is not recorded; the id stays this cart's to reuse. Applied
   * only to a link of `scopeKey`, the scope the answer was asked for.
   */
  noteSaleNotRecorded: (saleId: string, scopeKey: string | null) => void;
  /**
   * A recorded sale that may be this cart's purchase: the cart is held until the cashier decides.
   * Ignored unless `scopeKey` (the scope the answer was asked for) is the cart's scope now.
   */
  flagRecordedSale: (sale: PosSaleDto, scopeKey: string | null) => void;
  /** The cashier confirmed the cart is a separate purchase from `saleId`. */
  acknowledgeSale: (saleId: string) => void;
  /** This cart's link to `saleId`, or `null` if this cart (in this scope) never touched it. */
  saleLink: (saleId: string) => CartSaleLink | null;
  /**
   * Whether `saleId`'s recorded sale is this exact cart: it created the id, sent it only as it is
   * now (same instance, revision and scope) and, when `terms` is given, with the same checkout
   * terms each time.
   */
  ownsSale: (saleId: string, terms: string | null) => boolean;
  /** The sale id this cart was last sent under whose outcome is still unknown. */
  unresolvedSaleId: () => string | null;
  /** The sale id this cart must be sent under again (unknown outcome or confirmed absent). */
  reservedSaleId: () => string | null;
  /** A recorded sale the cashier must rule on before this cart may be charged. */
  saleNeedingConfirmation: () => { saleId: string; sale: PosSaleDto } | null;
  /** The lines as they are now, not as of the last render. */
  currentLines: () => SessionCartLine[];
  getLine: (lineKey: string) => SessionCartLine | undefined;
  getEnteredQuantity: (productId: string, productUnitId: string | null) => number;
  setLinePriceOverride: (lineKey: string, override: SessionCartLinePriceOverride | null) => void;
};

/**
 * Which cart this is. `instanceId` changes whenever an empty cart is filled again, so two carts
 * with identical lines are told apart; `revision` changes on every edit. `scopeKey` is the
 * signed-in user, organization and branch the cart is being used in right now.
 */
export type SessionCartIdentity = {
  instanceId: string;
  revision: number;
  scopeKey: string | null;
};

export type CartSaleSendDetails = {
  /** Checkout terms the cart was sent with (payment method, customer, discounts, quotation). */
  terms: string;
  /** The sale id was reserved by another cart before this one reused it. */
  inherited: boolean;
  quotationId: string | null;
};

/**
 * What this cart knows about a sale id it was sent under, or a recorded sale that may be its
 * purchase. Held in memory with the cart, so it lasts exactly as long as the cart does.
 */
export type CartSaleLink = {
  saleId: string;
  scopeKey: string | null;
  /** Every time this cart sent the id: the cart revision and the checkout terms. */
  sends: Array<{ revision: number; terms: string }>;
  inherited: boolean;
  quotationId: string | null;
  status: "sent" | "not_recorded" | "recorded" | "acknowledged";
  /** The recorded sale while the cashier must confirm a separate purchase. */
  sale: PosSaleDto | null;
};

let cartInstanceSequence = 0;

function newCartInstanceId(): string {
  cartInstanceSequence += 1;
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `cart-${cartInstanceSequence}-${random}`;
}

const SessionCartContext = createContext<SessionCartContextValue | null>(null);

function normalizeSellingMode(mode: string | null | undefined): string {
  const trimmed = (mode ?? "").trim();
  return trimmed.length > 0 ? trimmed : "PerItem";
}

function unitLabelFor(
  product: PosCatalogProductDto,
  unit: PosCatalogProductUnitDto | null | undefined,
): string {
  if (unit) {
    return unit.shortLabel?.trim() || unit.displayName;
  }
  if (isByWeightSellingMode(product.sellingMode)) {
    return "kg";
  }
  return product.unitOfMeasure;
}

function resolveAllowsCustomQuantity(
  product: PosCatalogProductDto,
  unit: PosCatalogProductUnitDto | null | undefined,
): boolean {
  if (isByWeightSellingMode(product.sellingMode)) {
    return true;
  }
  return unit?.allowsCustomQuantity === true;
}

function isWholeQuantityRequired(line: SessionCartLine): boolean {
  return !line.allowsCustomQuantity && !isByWeightSellingMode(line.sellingMode);
}

function toCartLine(
  product: PosCatalogProductDto,
  quantity: number,
  unit: PosCatalogProductUnitDto | null | undefined,
): SessionCartLine {
  const productUnitId = unit?.unitId ?? null;
  const multiplier = unit && unit.multiplierToBase > 0 ? unit.multiplierToBase : 1;
  return {
    lineKey: cartLineKey(product.productId, productUnitId),
    productId: product.productId,
    sku: product.sku ?? null,
    name: product.name,
    sellingMode: normalizeSellingMode(product.sellingMode),
    productUnitId,
    unitLabel: unitLabelFor(product, unit),
    multiplierToBase: multiplier,
    unitPrice: resolveSellUnitPrice(product, unit),
    quantity: roundQuantity(quantity),
    baseUnitOfMeasure: product.unitOfMeasure,
    allowsCustomQuantity: resolveAllowsCustomQuantity(product, unit),
    hasImage: product.hasImage === true,
    imageVersion: product.imageVersion ?? null,
  };
}

export function SessionCartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<SessionCartLine[]>([]);
  // The cart and its identity are kept in refs as well as state, so an async callback holding an
  // old render still reads the cart as it is now.
  const linesRef = useRef<SessionCartLine[]>([]);
  const identityRef = useRef<Omit<SessionCartIdentity, "scopeKey">>({
    instanceId: newCartInstanceId(),
    revision: 0,
  });
  const scopeKeyRef = useRef<string | null>(null);
  /** Sale links of the current cart instance only; a new instance starts with none. */
  const saleLinksRef = useRef<Map<string, CartSaleLink>>(new Map());
  const [saleLinksVersion, setSaleLinksVersion] = useState(0);
  const apply = useCallback((change: (current: SessionCartLine[]) => SessionCartLine[]) => {
    const current = linesRef.current;
    const next = change(current);
    if (next === current) {
      return;
    }
    const previous = identityRef.current;
    // An emptied cart that is filled again is a separate transaction.
    const refilled = current.length === 0 && next.length > 0;
    const emptied = current.length > 0 && next.length === 0;
    identityRef.current = {
      instanceId: refilled ? newCartInstanceId() : previous.instanceId,
      revision: previous.revision + 1,
    };
    if (refilled && saleLinksRef.current.size > 0) {
      saleLinksRef.current = new Map();
      setSaleLinksVersion((version) => version + 1);
    }
    if (emptied) {
      clearPendingQuotationConvert();
    }
    linesRef.current = next;
    setLines(next);
  }, []);

  const writeSaleLink = useCallback((link: CartSaleLink) => {
    const next = new Map(saleLinksRef.current);
    next.set(link.saleId, link);
    saleLinksRef.current = next;
    setSaleLinksVersion((version) => version + 1);
  }, []);

  const saleLink = useCallback((saleId: string): CartSaleLink | null => {
    const link = saleLinksRef.current.get(saleId);
    return link && link.scopeKey === scopeKeyRef.current ? link : null;
  }, []);

  const noteSaleSent = useCallback(
    (saleId: string, at: SessionCartIdentity, details: CartSaleSendDetails) => {
      if (at.instanceId !== identityRef.current.instanceId) {
        return;
      }
      const existing = saleLinksRef.current.get(saleId);
      writeSaleLink({
        saleId,
        scopeKey: at.scopeKey,
        sends: [...(existing?.sends ?? []), { revision: at.revision, terms: details.terms }],
        inherited: existing ? existing.inherited : details.inherited,
        quotationId: details.quotationId ?? existing?.quotationId ?? null,
        status: "sent",
        sale: null,
      });
    },
    [writeSaleLink],
  );

  const noteSaleRejected = useCallback(
    (
      saleId: string,
      at: SessionCartIdentity,
      options: { terms: string; keepReserved: boolean },
    ) => {
      if (at.instanceId !== identityRef.current.instanceId) {
        return;
      }
      const link = saleLinksRef.current.get(saleId);
      if (!link || link.scopeKey !== at.scopeKey) {
        return;
      }
      const nextSends = [...link.sends];
      let matchIdx = -1;
      for (let idx = nextSends.length - 1; idx >= 0; idx -= 1) {
        if (nextSends[idx]!.revision === at.revision && nextSends[idx]!.terms === options.terms) {
          matchIdx = idx;
          break;
        }
      }
      if (matchIdx >= 0) {
        nextSends.splice(matchIdx, 1);
      }
      if (nextSends.length === 0 && !options.keepReserved) {
        const next = new Map(saleLinksRef.current);
        next.delete(saleId);
        saleLinksRef.current = next;
        setSaleLinksVersion((version) => version + 1);
        return;
      }
      writeSaleLink({
        ...link,
        sends: nextSends,
        status: link.status === "recorded" ? "recorded" : "not_recorded",
      });
    },
    [writeSaleLink],
  );

  const noteSaleCreated = useCallback(
    (
      saleId: string,
      at: SessionCartIdentity,
      details: { terms: string; quotationId: string | null },
    ) => {
      if (at.instanceId !== identityRef.current.instanceId) {
        return;
      }
      const existing = saleLinksRef.current.get(saleId);
      writeSaleLink({
        saleId,
        scopeKey: at.scopeKey,
        sends: [{ revision: at.revision, terms: details.terms }],
        inherited: false,
        quotationId: details.quotationId ?? existing?.quotationId ?? null,
        status: "sent",
        sale: null,
      });
    },
    [writeSaleLink],
  );

  const noteSaleNotRecorded = useCallback(
    (saleId: string, scopeKey: string | null) => {
      const link = saleLinksRef.current.get(saleId);
      if (link?.status === "sent" && link.scopeKey === scopeKey) {
        writeSaleLink({ ...link, status: "not_recorded" });
      }
    },
    [writeSaleLink],
  );

  const flagRecordedSale = useCallback(
    (sale: PosSaleDto, scopeKey: string | null) => {
      if (scopeKey === null || scopeKey !== scopeKeyRef.current) {
        return;
      }
      const link = saleLinksRef.current.get(sale.saleId);
      const own = link?.scopeKey === scopeKey ? link : null;
      writeSaleLink({
        saleId: sale.saleId,
        scopeKey,
        sends: own?.sends ?? [],
        inherited: own?.inherited ?? false,
        quotationId: own?.quotationId ?? null,
        status: "recorded",
        sale,
      });
    },
    [writeSaleLink],
  );

  const acknowledgeSale = useCallback(
    (saleId: string) => {
      const link = saleLink(saleId);
      if (link) {
        writeSaleLink({ ...link, status: "acknowledged", sale: null });
      }
    },
    [saleLink, writeSaleLink],
  );

  const ownsSale = useCallback(
    (saleId: string, terms: string | null): boolean => {
      const link = saleLink(saleId);
      const revision = identityRef.current.revision;
      return (
        link !== null &&
        !link.inherited &&
        link.sends.length > 0 &&
        link.sends.every(
          (send) => send.revision === revision && (terms === null || send.terms === terms),
        )
      );
    },
    [saleLink],
  );

  const latestLink = useCallback(
    (statuses: ReadonlyArray<CartSaleLink["status"]>): CartSaleLink | null => {
      let latest: CartSaleLink | null = null;
      for (const link of saleLinksRef.current.values()) {
        if (link.scopeKey === scopeKeyRef.current && statuses.includes(link.status)) {
          latest = link;
        }
      }
      return latest;
    },
    [],
  );

  const unresolvedSaleId = useCallback(() => latestLink(["sent"])?.saleId ?? null, [latestLink]);
  const reservedSaleId = useCallback(
    () => latestLink(["sent", "not_recorded"])?.saleId ?? null,
    [latestLink],
  );
  const saleNeedingConfirmation = useCallback(() => {
    const link = latestLink(["recorded"]);
    return link?.sale ? { saleId: link.saleId, sale: link.sale } : null;
  }, [latestLink]);
  const currentLines = useCallback(() => linesRef.current, []);

  const identity = useCallback(
    (): SessionCartIdentity => ({ ...identityRef.current, scopeKey: scopeKeyRef.current }),
    [],
  );

  const bindScope = useCallback((scopeKey: string | null) => {
    scopeKeyRef.current = scopeKey;
  }, []);

  const addLine = useCallback((product: PosCatalogProductDto, options?: AddCartLineOptions) => {
    const delta = options?.quantity ?? 1;
    if (!(delta > 0)) {
      return;
    }
    const unit = options?.unit ?? null;
    const allowsCustom = resolveAllowsCustomQuantity(product, unit);
    if (
      !allowsCustom &&
      !isByWeightSellingMode(product.sellingMode) &&
      delta !== Math.trunc(delta)
    ) {
      return;
    }
    const key = cartLineKey(product.productId, unit?.unitId ?? null);
    const replace = options?.replaceQuantity === true;

    apply((current) => {
      const existingIndex = current.findIndex((line) => line.lineKey === key);
      if (existingIndex >= 0) {
        const nextQty = replace
          ? roundQuantity(delta)
          : roundQuantity(current[existingIndex]!.quantity + delta);
        if (nextQty <= 0) {
          return current.filter((_, index) => index !== existingIndex);
        }
        const refreshed = toCartLine(product, nextQty, unit);
        const preserved = current[existingIndex]!.priceOverride;
        return current.map((line, index) =>
          index === existingIndex ? { ...refreshed, priceOverride: preserved ?? null } : line,
        );
      }
      return [...current, toCartLine(product, delta, unit)];
    });
  }, [apply]);

  const addProduct = useCallback(
    (product: PosCatalogProductDto, quantity = 1) => {
      const sellUnits = activeSellUnits(product);
      const unit = sellUnits.length === 1 ? sellUnits[0]! : null;
      addLine(product, { quantity: Math.max(quantity, 1), unit });
    },
    [addLine],
  );

  const setLineQuantity = useCallback((lineKey: string, quantity: number) => {
    apply((current) => {
      if (!(quantity > 0)) {
        return current.filter((line) => line.lineKey !== lineKey);
      }
      const existing = current.find((line) => line.lineKey === lineKey);
      if (!existing) {
        return current;
      }
      if (isWholeQuantityRequired(existing) && quantity !== Math.trunc(quantity)) {
        return current;
      }
      const next = isWholeQuantityRequired(existing)
        ? Math.trunc(quantity)
        : roundQuantity(quantity);
      return current.map((line) => (line.lineKey === lineKey ? { ...line, quantity: next } : line));
    });
  }, [apply]);

  const incrementLine = useCallback((lineKey: string) => {
    apply((current) =>
      current.map((line) => {
        if (line.lineKey !== lineKey) {
          return line;
        }
        if (isByWeightSellingMode(line.sellingMode)) {
          return {
            ...line,
            quantity: nextWeightCartQuantityKg(line.quantity, 1),
          };
        }
        const step = isWholeQuantityRequired(line) ? 1 : 0.001;
        return { ...line, quantity: roundQuantity(line.quantity + step) };
      }),
    );
  }, [apply]);

  const decrementLine = useCallback((lineKey: string) => {
    apply((current) =>
      current
        .map((line) => {
          if (line.lineKey !== lineKey) {
            return line;
          }
          if (isByWeightSellingMode(line.sellingMode)) {
            return {
              ...line,
              quantity: nextWeightCartQuantityKg(line.quantity, -1),
            };
          }
          const step = isWholeQuantityRequired(line) ? 1 : 0.001;
          return { ...line, quantity: roundQuantity(line.quantity - step) };
        })
        .filter((line) => line.quantity > 0),
    );
  }, [apply]);

  const removeLine = useCallback((lineKey: string) => {
    apply((current) => current.filter((line) => line.lineKey !== lineKey));
  }, [apply]);

  const setLinePriceOverride = useCallback(
    (lineKey: string, override: SessionCartLinePriceOverride | null) => {
      apply((current) =>
        current.map((line) =>
          line.lineKey === lineKey ? { ...line, priceOverride: override } : line,
        ),
      );
    },
    [apply],
  );

  const clear = useCallback(() => {
    clearPendingQuotationConvert();
    apply((current) => (current.length === 0 ? current : []));
  }, [apply]);

  const clearIfCurrent = useCallback(
    (expected: SessionCartIdentity): boolean => {
      const live = identityRef.current;
      if (
        live.instanceId !== expected.instanceId ||
        live.revision !== expected.revision ||
        scopeKeyRef.current !== expected.scopeKey
      ) {
        return false;
      }
      apply((current) => (current.length === 0 ? current : []));
      return true;
    },
    [apply],
  );

  const getLine = useCallback(
    (lineKey: string) => lines.find((line) => line.lineKey === lineKey),
    [lines],
  );

  const getEnteredQuantity = useCallback(
    (productId: string, productUnitId: string | null) => {
      const key = cartLineKey(productId, productUnitId);
      return lines.find((line) => line.lineKey === key)?.quantity ?? 0;
    },
    [lines],
  );

  const lineCount = lines.length;
  const quantityTotal = useMemo(
    () => lines.reduce((total, line) => total + line.quantity, 0),
    [lines],
  );

  const subtotal = useMemo(
    () => roundMoney(lines.reduce((total, line) => total + lineAmount(line), 0)),
    [lines],
  );

  useEffect(() => {
    registerCartLineCountGetter(() => lineCount);
    return () => {
      registerCartLineCountGetter(null);
    };
  }, [lineCount]);

  const value = useMemo<SessionCartContextValue>(
    () => ({
      lines,
      lineCount,
      quantityTotal,
      subtotal,
      addProduct,
      addLine,
      setLineQuantity,
      incrementLine,
      decrementLine,
      removeLine,
      clear,
      identity,
      clearIfCurrent,
      bindScope,
      noteSaleSent,
      noteSaleRejected,
      noteSaleCreated,
      noteSaleNotRecorded,
      flagRecordedSale,
      acknowledgeSale,
      saleLink,
      ownsSale,
      unresolvedSaleId,
      reservedSaleId,
      saleNeedingConfirmation,
      currentLines,
      getLine,
      getEnteredQuantity,
      setLinePriceOverride,
    }),
    // saleLinksVersion re-renders consumers when the cart's sale links change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      acknowledgeSale,
      addLine,
      addProduct,
      bindScope,
      clear,
      clearIfCurrent,
      currentLines,
      flagRecordedSale,
      identity,
      noteSaleCreated,
      noteSaleNotRecorded,
      noteSaleRejected,
      noteSaleSent,
      ownsSale,
      reservedSaleId,
      saleLink,
      saleLinksVersion,
      saleNeedingConfirmation,
      unresolvedSaleId,
      decrementLine,
      getEnteredQuantity,
      getLine,
      incrementLine,
      lineCount,
      lines,
      quantityTotal,
      removeLine,
      setLinePriceOverride,
      setLineQuantity,
      subtotal,
    ],
  );

  return <SessionCartContext.Provider value={value}>{children}</SessionCartContext.Provider>;
}

export function useSessionCart(): SessionCartContextValue {
  const context = useContext(SessionCartContext);
  if (!context) {
    throw new Error("useSessionCart must be used within SessionCartProvider");
  }
  return context;
}

export function useSessionCartOptional(): SessionCartContextValue | null {
  return useContext(SessionCartContext);
}

export function effectiveUnitPrice(line: SessionCartLine): number {
  return line.priceOverride?.requestedUnitPrice ?? line.unitPrice;
}

export function lineAmount(line: SessionCartLine): number {
  return roundMoney(effectiveUnitPrice(line) * line.quantity);
}
