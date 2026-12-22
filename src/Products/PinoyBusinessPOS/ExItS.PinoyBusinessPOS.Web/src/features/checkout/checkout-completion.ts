import type { PosSaleDto } from "@/api/pos/pos-sales-client";

type CartLineForMatch = { productId: string; quantity: number; multiplierToBase: number };

function quantityKey(quantity: number): string {
  return quantity.toFixed(3);
}

/**
 * Whether a recorded sale has the same products and quantities as the cart (in any order). Used
 * only to decide that the cart may be the same purchase and the cashier must confirm before it is
 * charged again; it never proves that the cart owns the sale. A cart line may be counted in its
 * sell unit or in base units by the server, so either quantity matches.
 */
export function saleMatchesCartLines(sale: PosSaleDto, lines: readonly CartLineForMatch[]): boolean {
  if (sale.lines.length !== lines.length || lines.length === 0) {
    return false;
  }
  const remaining = [...sale.lines];
  for (const line of lines) {
    const accepted = new Set([
      quantityKey(line.quantity),
      quantityKey(line.quantity * line.multiplierToBase),
    ]);
    const index = remaining.findIndex(
      (saleLine) =>
        saleLine.productId === line.productId && accepted.has(quantityKey(saleLine.quantity)),
    );
    if (index < 0) {
      return false;
    }
    remaining.splice(index, 1);
  }
  return true;
}
