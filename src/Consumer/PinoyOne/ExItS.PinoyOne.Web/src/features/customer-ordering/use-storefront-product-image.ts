import { useEffect, useState } from "react";
import { getCustomerStorefrontProductImage } from "@/api/products/pos/pos-customer-orders-client";
import type { PosWorkspaceScope } from "@/api/products/pos/pos-http";

/**
 * Loads a storefront product thumb from the seller org customer-order API.
 * Revokes the object URL on unmount / product change. Never invents image paths.
 */
export function useStorefrontProductImageUrl(
  workspace: PosWorkspaceScope | null,
  sellerOrganizationId: string | null | undefined,
  productId: string | null | undefined,
  hasImage: boolean | undefined,
  imageVersion?: number | null,
): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const organizationId = workspace?.organizationId ?? null;
  const branchId = workspace?.branchId ?? null;

  useEffect(() => {
    if (!organizationId || !branchId || !sellerOrganizationId || !productId || !hasImage) {
      setUrl(null);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();
    const scope: PosWorkspaceScope = { organizationId, branchId };

    void getCustomerStorefrontProductImage(
      scope,
      sellerOrganizationId,
      productId,
      "thumb",
      controller.signal,
    )
      .then((blob) => {
        if (cancelled) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          objectUrl = null;
          return;
        }
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) {
          setUrl(null);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [organizationId, branchId, sellerOrganizationId, productId, hasImage, imageVersion]);

  return url;
}
