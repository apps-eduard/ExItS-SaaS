import { platformApiUrl } from "@/api/platform/browser-session";

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function profilePhotoSrc(url: string | null | undefined): string | null {
  const value = url?.trim() ?? "";
  if (!value) {
    return null;
  }
  if (value.startsWith("/api/")) {
    return platformApiUrl(value);
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  return null;
}

export function formatUnreadNotificationBadge(unreadCount: number): string | null {
  if (unreadCount <= 0) {
    return null;
  }
  if (unreadCount > 9) {
    return "9+";
  }
  return String(unreadCount);
}
