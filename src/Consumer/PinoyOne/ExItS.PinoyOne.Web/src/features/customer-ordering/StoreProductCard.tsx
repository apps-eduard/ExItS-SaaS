import type { CustomerStorefrontProductDto } from "@/api/products/pos/pos-customer-orders-client";
import type { PosWorkspaceScope } from "@/api/products/pos/pos-http";
import { formatQuantityDisplay, resolveStorefrontStock } from "@/features/customer-ordering/buyer-quantity";
import { ExitsProductCard } from "@/components/exits/ExitsProductCard";
import { storefrontStockCaption } from "@/features/customer-ordering/buyer-quantity";
import { formatShopCartUnitLabel } from "@/features/customer-ordering/shop-cart-line-meta";
import { isKiloStorefrontProduct } from "@/features/customer-ordering/storefront-availability";
import { useStorefrontProductImageUrl } from "@/features/customer-ordering/use-storefront-product-image";
import type { MessageKey } from "@/i18n/messages";

type StoreProductCardProps = {
  product: CustomerStorefrontProductDto;
  workspace: PosWorkspaceScope | null;
  sellerOrganizationId: string;
  quantity: number;
  canAdd: boolean;
  onAdd: () => void;
  t: (key: MessageKey) => string;
};

export function StoreProductCard({
  product,
  workspace,
  sellerOrganizationId,
  quantity,
  canAdd,
  onAdd,
  t,
}: StoreProductCardProps) {
  const kilo = isKiloStorefrontProduct(product);
  const unavailable = !canAdd && quantity <= 0;
  const remaining =
    product.tracksInventory && product.availableQuantity != null
      ? Math.max(0, product.availableQuantity - quantity)
      : product.availableQuantity;
  const stock = resolveStorefrontStock({
    isTracked: product.tracksInventory,
    onHandQuantity: remaining,
    unitOfMeasure: product.unitOfMeasure,
    stockStatus: product.availabilityStatus,
  });
  const imageUrl = useStorefrontProductImageUrl(
    workspace,
    sellerOrganizationId,
    product.productId,
    product.hasImage,
    product.imageVersion,
  );

  return (
    <ExitsProductCard
      name={product.name}
      price={product.unitPrice}
      unitLabel={kilo ? t("sell.tileByWeight") : formatShopCartUnitLabel(product.unitOfMeasure)}
      unitMuted={!kilo}
      stockLabel={storefrontStockCaption(t, stock)}
      stockTone={stock.tone}
      imageUrl={imageUrl}
      quantity={quantity}
      unavailable={unavailable}
      onSelect={onAdd}
      quantityLabel={quantity > 0 ? formatQuantityDisplay(quantity) : null}
    />
  );
}
