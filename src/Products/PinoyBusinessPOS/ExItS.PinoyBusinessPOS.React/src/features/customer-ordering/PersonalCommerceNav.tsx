import type { ReactNode } from "react";
import { Link2, Receipt, Store } from "lucide-react";
import { ActionTileGrid } from "@/components/exits/ActionTileGrid";
import { ExitsChipBar } from "@/components/exits/ExitsChipBar";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

export type PersonalCommerceNavActive = "none" | "stores" | "orders" | "links";

type PersonalCommerceNavProps = {
  active: PersonalCommerceNavActive;
  /** Section card with heading (More page). Toolbar = chip tabs (child pages). */
  variant?: "section" | "toolbar";
  className?: string;
  /** Page body nested inside the Stores & orders Soft Glass card. */
  children?: ReactNode;
};

export function PersonalCommerceNav({
  active,
  variant = "toolbar",
  className,
  children,
}: PersonalCommerceNavProps) {
  const { t } = useI18n();

  const tiles = [
    {
      key: "stores",
      label: t("personal.more.stores"),
      icon: Store,
      to: "/personal/linked-merchants",
      testId:
        active === "none"
          ? "more-open-stores"
          : active === "stores"
            ? "linked-merchants-tab-stores"
            : active === "orders"
              ? "my-orders-open-stores"
              : "customer-links-open-stores",
      primary: active === "none",
      current: active === "stores",
    },
    {
      key: "orders",
      label: t("personal.nav.orders"),
      icon: Receipt,
      to: "/personal/orders",
      testId:
        active === "none"
          ? "more-open-orders"
          : active === "stores"
            ? "open-my-orders"
            : active === "orders"
              ? "my-orders-tab-orders"
              : "customer-links-open-orders",
      current: active === "orders",
    },
    {
      key: "links",
      label: t("personal.customerLinks.title"),
      icon: Link2,
      to: "/personal/customer-links",
      testId:
        active === "none"
          ? "more-open-customer-links"
          : active === "stores"
            ? "open-customer-links"
            : active === "orders"
              ? "my-orders-open-customer-links"
              : "customer-links-tab-links",
      current: active === "links",
    },
  ];

  const grid = <ActionTileGrid tiles={tiles} />;
  const chips = (
    <ExitsChipBar
      variant="filter"
      ariaLabel={t("personal.more.group.commerce")}
      items={tiles.map((tile) => {
        const Icon = tile.icon;
        return {
          key: tile.key,
          /* Toolbar: short “Requests”; More section keeps full title via tiles. */
          label:
            tile.key === "links"
              ? t("personal.customerLinks.navShort")
              : tile.label,
          icon: <Icon />,
          state: tile.current ? "active" : "idle",
          testId: tile.testId,
          href: tile.to,
        };
      })}
    />
  );

  if (variant === "section") {
    return (
      <section
        className={cn(
          "catalog-form-section pc-commerce-nav pc-commerce-nav--glass exits-animate-panel personal-section gap-3",
          className,
        )}
        data-testid="personal-more-commerce"
      >
        <h2 className="catalog-form-section__title pc-commerce-nav__heading text-muted">
          {t("personal.more.group.commerce")}
        </h2>
        {grid}
        {children ? <div className="pc-commerce-nav__body">{children}</div> : null}
      </section>
    );
  }

  return (
    <div
      className={cn("pc-commerce-nav pc-commerce-nav--glass exits-animate-toolbar", className)}
      data-testid={
        active === "stores"
          ? "linked-merchants-toolbar"
          : active === "orders"
            ? "my-orders-toolbar"
            : active === "links"
              ? "customer-links-toolbar"
              : undefined
      }
    >
      <h2 className="pc-commerce-nav__heading">{t("personal.more.group.commerce")}</h2>
      {chips}
      {children ? <div className="pc-commerce-nav__body">{children}</div> : null}
    </div>
  );
}
