import { useNavigate } from "react-router-dom";
import { Link2, Receipt, Store } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

export type PersonalCommerceSegment = "stores" | "orders" | "requests";

type PersonalCommerceSegmentNavProps = {
  active: PersonalCommerceSegment;
  className?: string;
  /** Stable test id for the tabs host (Stores page default). */
  testId?: string;
};

const ROUTES: Record<PersonalCommerceSegment, string> = {
  stores: "/personal/linked-merchants",
  orders: "/personal/orders",
  requests: "/personal/customer-links",
};

/**
 * Personal commerce Navigation Tabs — Stores · Orders · Requests.
 * Route-based sections → shared Underline Tabs (not Segmented Control).
 * Active tab follows the current route; navigate() preserves Back/Forward history.
 */
export function PersonalCommerceSegmentNav({
  active,
  className,
  testId = "linked-merchants-commerce-tabs",
}: PersonalCommerceSegmentNavProps) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <div
      className={cn("personal-commerce-route-tabs min-w-0 w-full", className)}
      data-testid={testId}
    >
      <Tabs
        value={active}
        onValueChange={(next) => {
          const key = next as PersonalCommerceSegment;
          if (key === active) return;
          const to = ROUTES[key];
          if (to) navigate(to);
        }}
        className="w-full min-w-0"
      >
        <TabsList
          appearance="underline"
          align="equal"
          indicatorPlacement="bottom"
          selectionMotion="sliding"
          aria-label={t("personal.more.group.commerce")}
          className="w-full min-w-0"
        >
          <TabsTrigger
            value="stores"
            iconPlacement="left"
            data-testid="linked-merchants-tab-stores"
            className="gap-1.5"
          >
            <Store className="size-3.5 shrink-0" aria-hidden />
            {t("personal.more.stores")}
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            iconPlacement="left"
            data-testid="open-my-orders"
            className="gap-1.5"
          >
            <Receipt className="size-3.5 shrink-0" aria-hidden />
            {t("personal.nav.orders")}
          </TabsTrigger>
          <TabsTrigger
            value="requests"
            iconPlacement="left"
            data-testid="open-customer-links"
            className="gap-1.5"
          >
            <Link2 className="size-3.5 shrink-0" aria-hidden />
            {t("personal.customerLinks.navShort")}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
