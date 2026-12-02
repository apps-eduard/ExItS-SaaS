/** Start of today in the user's local timezone (for date-only pickers). */
export function localCalendarToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** `yyyy-MM-dd` for platform date-only fields (no timezone shift). */
export function formatApiDateOnly(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}