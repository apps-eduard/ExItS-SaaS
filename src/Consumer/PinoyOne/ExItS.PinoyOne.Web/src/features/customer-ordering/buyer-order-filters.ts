/** Buyer My Orders filter buckets (Filter Tabs). */

export type BuyerOrderFilter = "all" | "open" | "completed" | "issues";

function isStatus(value: string, expected: string): boolean {
  return value.localeCompare(expected, undefined, { sensitivity: "accent" }) === 0;
}

export function matchesBuyerOrderFilter(
  order: { status: string },
  filter: BuyerOrderFilter,
): boolean {
  switch (filter) {
    case "issues":
      return isStatus(order.status, "Rejected") || isStatus(order.status, "Cancelled");
    case "completed":
      return isStatus(order.status, "Completed");
    case "open":
      return (
        !isStatus(order.status, "Completed") &&
        !isStatus(order.status, "Rejected") &&
        !isStatus(order.status, "Cancelled")
      );
    default:
      return true;
  }
}

export function countBuyerOrderFilters<T extends { status: string }>(
  items: T[],
): Record<BuyerOrderFilter, number> {
  const counts: Record<BuyerOrderFilter, number> = {
    all: items.length,
    open: 0,
    completed: 0,
    issues: 0,
  };
  for (const order of items) {
    if (matchesBuyerOrderFilter(order, "open")) counts.open += 1;
    if (matchesBuyerOrderFilter(order, "completed")) counts.completed += 1;
    if (matchesBuyerOrderFilter(order, "issues")) counts.issues += 1;
  }
  return counts;
}
