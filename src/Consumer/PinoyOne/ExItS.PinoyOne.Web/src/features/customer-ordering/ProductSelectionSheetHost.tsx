import { useMemo } from "react";
import type { CustomerStorefrontProductDto } from "@/api/products/pos/pos-customer-orders-client";
import type { PosWorkspaceScope } from "@/api/products/pos/pos-http";
import { resolveStorefrontStock } from "@/features/customer-ordering/buyer-quantity";
import {
  ExitsProductSelectionSheet,
  type ExitsProductSelectionKind,
} from "@/components/exits/ExitsProductSelectionSheet";
import { storefrontStockCaption } from "@/features/customer-ordering/buyer-quantity";
import { formatShopCartUnitLabel } from "@/features/customer-ordering/shop-cart-line-meta";
import { isKiloStorefrontProduct } from "@/features/customer-ordering/storefront-availability";
import { useStorefrontProductImageUrl } from "@/features/customer-ordering/use-storefront-product-image";
import { useI18n } from "@/i18n/I18nProvider";

export type ProductSelectionTarget = {
  product: CustomerStorefrontProductDto;
  kind: ExitsProductSelectionKind;
};

type ProductSelectionSheetHostProps = {
  target: ProductSelectionTarget | null;
  workspace: PosWorkspaceScope | null;
  sellerOrganizationId: string;
  /** Current cart quantity for the product (0 when adding). */
  initialValue: number;
  onConfirm: (product: CustomerStorefrontProductDto, value: number) => void;
  onOpenChange: (open: boolean) => void;
};

/**
 * Personal shop / checkout host for shared ExitsProductSelectionSheet.
 * Resolves image URL + availability caption for the selected storefront product.
 */
export function ProductSelectionSheetHost({
  target,
  workspace,
  sellerOrganizationId,
  initialValue,
  onConfirm,
  onOpenChange,
}: ProductSelectionSheetHostProps) {
  const { t } = useI18n();
  const product = target?.product ?? null;
  const kind = target?.kind ?? "quantity";
  const imageUrl = useStorefrontProductImageUrl(
    workspace,
    sellerOrganizationId,
    product?.productId ?? "",
    product?.hasImage ?? false,
    product?.imageVersion ?? null,
  );

  const selectionProduct = useMemo(() => {
    if (!product) return null;
    const kilo = isKiloStorefrontProduct(product);
    const stock = resolveStorefrontStock({
      isTracked: product.tracksInventory,
      onHandQuantity: product.availableQuantity,
      unitOfMeasure: product.unitOfMeasure,
      stockStatus: product.availabilityStatus,
    });
    return {
      name: product.name,
      unitPrice: product.unitPrice,
      unitSuffix: kilo ? "kg" : formatShopCartUnitLabel(product.unitOfMeasure),
      availabilityLabel: storefrontStockCaption(t, stock),
      imageUrl,
      unitOfMeasure: product.unitOfMeasure,
      sellingMode: kilo ? "ByWeight" : "PerItem",
    };
  }, [imageUrl, product, t]);

  const editing = initialValue > 0;
  const title =
    kind === "weight"
      ? editing
        ? t("sell.weightEditTitle")
        : t("sell.weightAddTitle")
      : editing
        ? t("sell.quantityEditTitle")
        : t("sell.quantityAddTitle");
  const confirmLabel =
    kind === "weight"
      ? editing
        ? t("sell.weightUpdate")
        : t("sell.weightAdd")
      : editing
        ? t("sell.quantityUpdate")
        : t("sell.weightAdd");
  const quantityRowLabel =
    kind === "weight"
      ? t("sell.weightSummaryWeightLabel")
      : t("sell.quantitySummaryQtyLabel");

  return (
    <ExitsProductSelectionSheet
      open={target != null}
      onOpenChange={onOpenChange}
      kind={kind}
      product={selectionProduct}
      initialValue={editing ? initialValue : null}
      max={
        product?.tracksInventory ? (product.availableQuantity ?? null) : null
      }
      title={title}
      cancelLabel={t("sell.cancel")}
      confirmLabel={confirmLabel}
      priceRowLabel={t("sell.weightSummaryPriceLabel")}
      quantityRowLabel={quantityRowLabel}
      totalRowLabel={t("sell.weightSummaryTotalLabel")}
      priceUnitLabel={kind === "weight" ? t("sell.pricePerKg") : undefined}
      enterLabel={t("sell.inputModeEnter")}
      stepperLabel={t("sell.inputModeStepper")}
      decreaseLabel={t("sell.cartDecrease")}
      increaseLabel={t("sell.cartIncrease")}
      inputAriaLabel={
        kind === "weight" ? t("sell.weightQuantity") : t("sell.quantityLabel")
      }
      onConfirm={(value) => {
        if (product) onConfirm(product, value);
      }}
      testId="shop-product-selection"
    />
  );
}
