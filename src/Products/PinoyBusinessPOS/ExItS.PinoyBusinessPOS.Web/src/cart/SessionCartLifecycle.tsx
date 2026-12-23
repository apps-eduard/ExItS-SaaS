import { useEffect, useLayoutEffect, useRef } from "react";
import { clearPendingQuotationConvert } from "@/api/pos/pos-quotations-client";
import { useSessionCartOptional } from "@/cart/SessionCartProvider";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

/**
 * Clears the in-memory session cart and pending quotation conversion state when the browser
 * session ends or when the bound `{ userId, organizationId, branchId }` workspace changes, so
 * items, buyers and quotation links never cross organizations, branches or accounts.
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
  const prevScopeKeyRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    const prevScopeKey = prevScopeKeyRef.current;
    prevScopeKeyRef.current = scopeKey;
    if (prevScopeKey !== null && prevScopeKey !== scopeKey) {
      clearPendingQuotationConvert();
      clearCart?.();
    }
    bindScope?.(scopeKey);
  }, [bindScope, clearCart, scopeKey]);

  useEffect(() => {
    if (status === "unauthenticated" || status === "expired") {
      clearPendingQuotationConvert();
      clearCart?.();
    }
  }, [clearCart, status]);

  return null;
}
