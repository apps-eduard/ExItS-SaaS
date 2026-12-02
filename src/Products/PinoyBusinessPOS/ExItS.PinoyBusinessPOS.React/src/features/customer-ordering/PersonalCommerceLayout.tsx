import { useMemo } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Info } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { PageHeader } from "@/components/exits/PageHeader";
import { Button } from "@/components/shadcn/button";
import { PersonalCommercePanelStateProvider } from "@/features/customer-ordering/PersonalCommercePanelState";
import {
  PersonalCommerceSegmentNav,
  type PersonalCommerceSegment,
} from "@/features/customer-ordering/PersonalCommerceSegmentNav";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { TABS_FAMILY_CONTENT_MS } from "@/features/ui-standards/tabs-family-animation-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import "@/features/customer-ordering/linked-merchants-records.css";

function resolveCommerceTab(pathname: string): PersonalCommerceSegment {
  if (pathname.includes("/personal/orders")) return "orders";
  if (pathname.includes("/personal/customer-links")) return "requests";
  return "stores";
}

/**
 * Persistent parent for Stores · Orders · Requests.
 * TopBar hosts Navigation Tabs + Search/Filter slots so they stay visible while
 * PersonalShell scrolls record content. Slots live in the TopBar fiber branch
 * (sibling of the Outlet) so child portals are safe.
 */
export function PersonalCommerceLayout() {
  const { t } = useI18n();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const active = useMemo(
    () => resolveCommerceTab(location.pathname),
    [location.pathname],
  );

  const info = t("personal.merchantsLede");

  const headerActions = useMemo(
    () => (
      <ExitsTooltip content={info} placement="bottom">
        <Button
          type="button"
          size="icon"
          shape="pill"
          variant="ghost"
          tone="neutral"
          aria-label={info}
          data-testid="linked-merchants-info"
        >
          <Info className="size-[1.125rem]" aria-hidden />
        </Button>
      </ExitsTooltip>
    ),
    [info],
  );

  const extension = useMemo(
    () => (
      <div className="linked-merchants-records__chrome linked-merchants-records__chrome--hosted">
        <PersonalCommerceSegmentNav active={active} />
        <div
          className="personal-commerce-chrome-slot personal-commerce-chrome-slot--search min-w-0"
          data-commerce-slot="search"
        />
        <div
          className="personal-commerce-chrome-slot personal-commerce-chrome-slot--filters min-w-0"
          data-commerce-slot="filters"
        />
      </div>
    ),
    [active],
  );

  return (
    <PersonalCommercePanelStateProvider>
      <section
        className="personal-page personal-commerce-layout exits-page flex min-w-0 flex-col"
        data-testid="personal-commerce-layout"
        data-commerce-tab={active}
      >
        <PageHeader
          variant="compact"
          contextual
          title={t("personal.more.group.commerce")}
          backTo={personalPageBackNav.home.to}
          backLabel={t(personalPageBackNav.home.labelKey)}
          backTestId="page-header-back-commerce"
          actions={headerActions}
        />

        <PersonalTopBarExtension
          className="personal-commerce-topbar-extension"
          data-testid="linked-merchants-toolbar"
        >
          {extension}
        </PersonalTopBarExtension>

        <motion.div
          key={active}
          className="personal-commerce-outlet min-w-0"
          data-testid="personal-commerce-outlet"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { ...exitsTween.normal, duration: TABS_FAMILY_CONTENT_MS.fade / 1000 }
          }
        >
          <Outlet />
        </motion.div>
      </section>
    </PersonalCommercePanelStateProvider>
  );
}
