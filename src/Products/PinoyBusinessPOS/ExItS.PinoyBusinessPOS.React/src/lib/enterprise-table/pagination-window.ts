/**
 * Compact numbered pagination window for Enterprise Table footer.
 * Up to 3 consecutive pages near the active page + first/last with honest ellipses.
 * Returns 0-based page indexes and "ellipsis" sentinels.
 */

export type EnterprisePageItem = number | "ellipsis";

/**
 * @param pageIndex — 0-based current page
 * @param pageCount — total pages (must be known; unknown totals omit numbered window upstream)
 * @param siblingCount — pages on each side of current (default 1 → window of 3)
 */
export function buildEnterprisePageItems(
  pageIndex: number,
  pageCount: number,
  siblingCount = 1,
): EnterprisePageItem[] {
  if (!Number.isFinite(pageCount) || pageCount <= 0) return [];
  const current = Math.min(Math.max(0, Math.trunc(pageIndex)), pageCount - 1);
  const siblings = Math.max(0, Math.trunc(siblingCount));

  // Small sets: list every page (no ellipsis noise)
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index);
  }

  let left = Math.max(current - siblings, 0);
  let right = Math.min(current + siblings, pageCount - 1);

  // Near start: grow the leading cluster to three consecutive pages (1 2 3 … n)
  if (left <= 1) {
    left = 0;
    right = Math.min(pageCount - 1, Math.max(right, siblings * 2));
  }

  // Near end: grow the trailing cluster (1 … n-2 n-1 n)
  if (right >= pageCount - 2) {
    right = pageCount - 1;
    left = Math.max(0, Math.min(left, pageCount - 1 - siblings * 2));
  }

  const showLeftEllipsis = left > 1;
  const showRightEllipsis = right < pageCount - 2;

  const items: EnterprisePageItem[] = [];

  if (!showLeftEllipsis) {
    for (let i = 0; i <= right; i += 1) items.push(i);
  } else {
    items.push(0);
    items.push("ellipsis");
    for (let i = left; i <= right; i += 1) items.push(i);
  }

  if (showRightEllipsis) {
    items.push("ellipsis");
    items.push(pageCount - 1);
  } else if (right < pageCount - 1) {
    for (let i = right + 1; i < pageCount; i += 1) items.push(i);
  }

  return items;
}

/** Locale-aware integer for footer range / totals (presentation only). */
export function formatEnterpriseCount(value: number, locale = "en-PH"): string {
  return new Intl.NumberFormat(locale).format(value);
}
