import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Handshake,
  PackageCheck,
  UserPlus,
  Wallet,
  XCircle,
} from "lucide-react";

/**
 * Notification row leading accent — maps to existing Accent / semantic tokens in CSS.
 * Prefer CSS vars (`--exs-*` / card-title identity), never freehand hex in components.
 */
export type NotificationAccent =
  | "blue"
  | "success"
  | "violet"
  | "teal"
  | "warning"
  | "danger"
  | "neutral";

export type NotificationVisual = {
  icon: LucideIcon;
  accent: NotificationAccent;
};

function relatedTypeEquals(actual: string, expected: string): boolean {
  return actual.localeCompare(expected, undefined, { sensitivity: "accent" }) === 0;
}

/**
 * Icon + accent identity for Personal in-app notifications.
 * Resolved vs read are separate concerns — this only styles type identity.
 */
export function resolveNotificationVisual(
  relatedType: string,
  options?: { title?: string; preview?: string },
): NotificationVisual {
  const type = relatedType.trim();
  const haystack = `${options?.title ?? ""} ${options?.preview ?? ""}`.toLowerCase();
  const urgent = /\burgent\b|\basap\b|\bimmediate\b/.test(haystack);

  if (urgent) {
    return { icon: AlertTriangle, accent: "danger" };
  }

  if (relatedTypeEquals(type, "CustomerOrderAccepted")) {
    return { icon: PackageCheck, accent: "blue" };
  }
  if (
    relatedTypeEquals(type, "CustomerOrderCompleted")
    || relatedTypeEquals(type, "CustomerOrderCollected")
    || relatedTypeEquals(type, "CustomerOrderDelivered")
  ) {
    return { icon: CheckCircle2, accent: "success" };
  }
  if (
    relatedTypeEquals(type, "CustomerOrderRejected")
    || relatedTypeEquals(type, "CustomerOrderCancelled")
  ) {
    return { icon: XCircle, accent: "danger" };
  }
  if (type.startsWith("CustomerOrder")) {
    return { icon: PackageCheck, accent: "blue" };
  }

  if (relatedTypeEquals(type, "PersonalUtangInvitation")) {
    return { icon: Handshake, accent: "violet" };
  }
  if (relatedTypeEquals(type, "PersonalConnectionRequest")) {
    return { icon: UserPlus, accent: "teal" };
  }
  if (relatedTypeEquals(type, "PersonalDebtRelationship")) {
    return { icon: Wallet, accent: "warning" };
  }
  if (relatedTypeEquals(type, "PersonalTodo")) {
    return { icon: Bell, accent: "warning" };
  }
  if (relatedTypeEquals(type, "CustomerLinkRequest")) {
    return { icon: UserPlus, accent: "teal" };
  }
  if (relatedTypeEquals(type, "OrganizationOwnershipTransfer")) {
    return { icon: Handshake, accent: "violet" };
  }

  return { icon: Bell, accent: "neutral" };
}

/** Short reference line when relatedId is present and useful as a display ref. */
export function formatNotificationReference(
  relatedId: string | null | undefined,
): string | null {
  if (!relatedId?.trim()) {
    return null;
  }
  const id = relatedId.trim();
  if (id.length > 36) {
    return `${id.slice(0, 8)}…${id.slice(-4)}`;
  }
  return id;
}
