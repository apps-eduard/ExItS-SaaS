import { useEffect, useLayoutEffect } from "react";
import { useSessionCartOptional } from "@/cart/SessionCartProvider";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

/**
 * Clears the in-memory session cart when the browser session ends, and keeps the cart's identity
 * bound to the signed-in user, organization and branch it is being used in.
 */
export function SessionCartLifecycle() {
  const { status, session } = useSession();
  const { boundWorkspace } = useWorkspace();
  const cart = useSessionCartOptional();
  const clearCart = cart?.clear;
  const bindScope = cart?.bindScope;
  const userId = status === "authenticated" ? (session?.userId ?? null) : null;
  const scopeKey =
    userId && boundWorkspace?.branchId
      ? `${userId}|${boundWorkspace.organizationId}|${boundWorkspace.branchId}`
      : null;

  useLayoutEffect(() => {
    bindScope?.(scopeKey);
  }, [bindScope, scopeKey]);

  useEffect(() => {
    if (status === "unauthenticated" || status === "expired") {
      clearCart?.();
    }
  }, [clearCart, status]);

  return null;
}
