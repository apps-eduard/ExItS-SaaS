import { ArrowUp, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { isFrontendLocalValidationMode } from "@/api/platform/local-validation-gate";
import { EmptyState } from "@/components/exits/EmptyState";
import { ExitsTabs } from "@/components/exits/ExitsTabs";
import { SearchField } from "@/components/exits/SearchField";
import { Button } from "@/components/ui/button";
import { UiStandardsTablesPanel } from "@/features/ui-standards/UiStandardsTablesPanel";
import { UiStandardLiveSamples } from "@/features/ui-standards/UiStandardLiveSamples";
import { UiStandardsPreferencePreview } from "@/features/ui-standards/UiStandardsPreferencePreview";
import { useUiStandardsDisclosure } from "@/features/ui-standards/useUiStandardsDisclosure";
import { useUiStandardsSidenav } from "@/features/ui-standards/UiStandardsSidenav";
import {
  filterLiveCards,
  isUiStandardNavGroup,
  isUiStandardNavSubgroup,
  parseUiStandardCategoryParam,
  parseUiStandardsProductParam,
  type UiStandardFilterCategory,
  type UiStandardNavChild,
  type UiStandardsProduct,
} from "@/features/ui-standards/ui-standard-catalog";
import {
  categoryRequiresOrganizationProduct,
  filterUiStandardsNav,
  parseUiStandardsExperienceParam,
  parseUiStandardsWorkspaceTab,
  UI_STANDARDS_EXPERIENCES,
  UI_STANDARDS_WORKSPACE_TABS,
  uiStandardsCategoryLabel,
  uiStandardsDefaultCategory,
  uiStandardsExperienceLabel,
  uiStandardsNavForExperience,
  type UiStandardsExperience,
  type UiStandardsWorkspaceTab,
} from "@/features/ui-standards/ui-standards-playground-ia";
import { OrgEhgFabGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgFabGlassGallery";
import { OrgEhgDateGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgDateGlassGallery";
import { OrgEhgQaBtnGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgQaBtnGlassGallery";
import { OrgEhgQaInputGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgQaInputGlassGallery";
import { OrgEhgQaSelectGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgQaSelectGlassGallery";
import { OrgEhgQuickActionGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgQuickActionGlassGallery";
import { OrgEhgCardGlassGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgCardGlassGallery";
import { OrgEhgGlassCardGallery } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgGlassCardGallery";
import { parseOrgEhgCardGlassKind } from "@/features/ui-standards/org-enterprise-hybrid-glass/OrgEhgCardGlassKinds";
import {
  isOrgEhgCategory,
  UiStandardsOrgHybridGlass,
} from "@/features/ui-standards/org-enterprise-hybrid-glass/UiStandardsOrgHybridGlass";
import {
  UiStandardsShellAppearanceProvider,
  UiStandardsShellRoot,
} from "@/features/ui-standards/UiStandardsShellAppearance";
import { UI_STANDARD_NAV_ICONS } from "@/features/ui-standards/ui-standards-product-icons";
import { cn } from "@/lib/cn";
import "@/features/ui-standards/ui-standards.css";
import "@/features/ui-standards/org-enterprise-hybrid-glass/org-enterprise-hybrid-glass.css";

function resolveSurface(searchParams: URLSearchParams): {
  product: UiStandardsProduct;
  experience: UiStandardsExperience;
  tab: UiStandardsWorkspaceTab;
} {
  const product = parseUiStandardsProductParam(searchParams.get("product"));
  const experience = parseUiStandardsExperienceParam(
    searchParams.get("experience"),
    product,
    searchParams.get("category"),
  );
  const resolvedProduct =
    experience === "legacy" &&
    (product === "organization" ||
      (searchParams.get("category") ?? "").trim().toLowerCase().startsWith("org-ehg-"))
      ? "organization"
      : experience === "legacy"
        ? "personal"
        : product === "organization"
          ? "personal"
          : product;
  return {
    product: resolvedProduct,
    experience,
    tab: parseUiStandardsWorkspaceTab(searchParams.get("tab")),
  };
}

/**
 * ExItS UI Standards (DEV only).
 * Personal shell shortcut -> classic playground.
 * Organization/business shell shortcut -> ?product=organization -> Hybrid Glass live pages.
 */
export function UiStandardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const surface = resolveSurface(searchParams);
  const { product, experience, tab } = surface;
  const [category, setCategory] = useState<UiStandardFilterCategory>(() => {
    const raw = searchParams.get("category");
    if (!raw) return uiStandardsDefaultCategory(experience, product);
    return parseUiStandardCategoryParam(raw, product);
  });
  const { isOpen, setOpen } = useUiStandardsDisclosure();
  const { open: sidenavOpen, setOpen: setSidenavOpen } = useUiStandardsSidenav();
  const mainRef = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [navQuery, setNavQuery] = useState("");
  const [groupOpen, setGroupOpen] = useState<Record<string, boolean>>({
    foundations: true,
    "form-components": true,
    "button-components": true,
    "glass-components": true,
    "card-glass": true,
    "data-display": true,
    cards: true,
    icons: true,
    "select-components": true,
    "navigation-components": true,
    "overlays-components": true,
    "feedback-components": true,
    retail: true,
    "legacy-organization": true,
    "org-enterprise-hybrid-glass": true,
  });

  const nav = uiStandardsNavForExperience(experience, product);
  const filteredNav = useMemo(() => filterUiStandardsNav(nav, navQuery), [nav, navQuery]);
  const defaultCategory = uiStandardsDefaultCategory(experience, product);
  const searching = navQuery.trim().length > 0;

  useEffect(() => {
    const next = resolveSurface(searchParams);
    const raw = searchParams.get("category");
    setCategory(
      raw
        ? parseUiStandardCategoryParam(raw, next.product)
        : uiStandardsDefaultCategory(next.experience, next.product),
    );
  }, [searchParams]);

  const syncParams = useCallback(
    (next: {
      category?: UiStandardFilterCategory;
      product?: UiStandardsProduct;
      experience?: UiStandardsExperience;
      tab?: UiStandardsWorkspaceTab;
    }) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          const nextExperience =
            next.experience ??
            parseUiStandardsExperienceParam(
              params.get("experience"),
              parseUiStandardsProductParam(params.get("product")),
              params.get("category"),
            );
          const nextProduct =
            next.product ??
            (nextExperience === "legacy"
              ? parseUiStandardsProductParam(params.get("product"))
              : "personal");
          const cat =
            next.category !== undefined
              ? next.category
              : parseUiStandardCategoryParam(params.get("category"), nextProduct);
          const nextTab = next.tab ?? parseUiStandardsWorkspaceTab(params.get("tab"));

          params.delete("q");
          params.delete("view");

          if (nextExperience === "personal") params.delete("experience");
          else params.set("experience", nextExperience);

          if (nextProduct === "organization") params.set("product", "organization");
          else params.delete("product");

          const productDefault = uiStandardsDefaultCategory(nextExperience, nextProduct);
          const personalDefault = uiStandardsDefaultCategory("personal", "personal");
          const omitCategory =
            cat === productDefault ||
            (nextExperience === "personal" && cat === personalDefault);
          if (!omitCategory) params.set("category", cat);
          else params.delete("category");

          if (nextTab === "playground") params.delete("tab");
          else params.set("tab", nextTab);

          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setCategoryFilter = useCallback(
    (next: UiStandardFilterCategory) => {
      setCategory(next);
      if (categoryRequiresOrganizationProduct(next)) {
        syncParams({ category: next, product: "organization", experience: "legacy" });
        return;
      }
      if (experience === "legacy") {
        syncParams({ category: next, product: "personal", experience: "legacy" });
        return;
      }
      syncParams({ category: next });
    },
    [experience, syncParams],
  );

  const clearFilters = useCallback(() => {
    setCategory(defaultCategory);
    syncParams({
      category: defaultCategory,
      product,
      experience,
    });
  }, [defaultCategory, experience, product, syncParams]);

  const showComponentGalleries = product === "personal";
  const visibleLiveCards = useMemo(
    () => (showComponentGalleries ? filterLiveCards(category, "") : []),
    [category, showComponentGalleries],
  );

  const visibleLiveIds = useMemo(
    () => new Set(visibleLiveCards.map((c) => c.id)),
    [visibleLiveCards],
  );

  useEffect(() => {
    if (!showComponentGalleries || category !== "data") {
      return;
    }
    setOpen("tables.demo", true);
  }, [category, setOpen, showComponentGalleries]);

  const showOrgEhg = product === "organization" && isOrgEhgCategory(category);
  const showButtonGlass = showComponentGalleries && category === "button-glass";
  const showFabGlass = showComponentGalleries && category === "fab-glass";
  const showInputGlass = showComponentGalleries && category === "input-glass";
  const showSelectGlass = showComponentGalleries && category === "select-glass";
  const showDateGlass = showComponentGalleries && category === "date-glass";
  const showQuickActionGlass = showComponentGalleries && category === "quick-action-glass";
  const showGlassCard = showComponentGalleries && category === "glass-card";
  const personalCardGlassKind = showComponentGalleries ? parseOrgEhgCardGlassKind(category) : null;
  const showCardGlass = personalCardGlassKind != null;
  const hasLive = showComponentGalleries && visibleLiveCards.length > 0;
  const showExitsTableReference = showComponentGalleries && category === "data";
  const showLucide = showComponentGalleries && category === "lucide";
  const hasAnyResult =
    showOrgEhg ||
    showButtonGlass ||
    showFabGlass ||
    showInputGlass ||
    showSelectGlass ||
    showDateGlass ||
    showQuickActionGlass ||
    showGlassCard ||
    showCardGlass ||
    hasLive ||
    showExitsTableReference ||
    showLucide;

  useEffect(() => {
    const node = mainRef.current;
    if (!node) return;
    const update = () => {
      setShowScrollTop(node.scrollTop > 48);
    };
    update();
    node.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(node);
    return () => {
      node.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [category, hasAnyResult, tab]);

  const scrollMainToTop = useCallback(() => {
    const node = mainRef.current;
    if (!node) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  const categoryLabel = uiStandardsCategoryLabel(nav, category);
  const experienceLabel = uiStandardsExperienceLabel(experience);
  const previewExperience = experience === "business" ? "business" : "personal";

  function groupExpanded(id: string): boolean {
    if (searching) return true;
    return groupOpen[id] ?? true;
  }

  function renderNavItem(item: UiStandardNavChild, child: boolean) {
    const className = "ui-standards-sidenav__item" + (child ? " ui-standards-sidenav__item--child" : "");
    if (isUiStandardNavSubgroup(item)) {
      const expanded = groupExpanded(item.id);
      return (
        <div key={item.id} className="ui-standards-sidenav__group">
          <button
            type="button"
            className={className}
            aria-expanded={expanded}
            data-testid={`ui-standards-filter-${item.id}`}
            onClick={() =>
              setGroupOpen((current) => ({
                ...current,
                [item.id]: !(current[item.id] ?? true),
              }))
            }
          >
            {item.label}
            <ChevronRight className="ui-standards-sidenav__chevron" aria-hidden />
          </button>
          {expanded ? (
            <div className="ui-standards-sidenav__sublist" role="group" aria-label={item.label}>
              {item.children.map((grandchild) => renderNavItem(grandchild, true))}
            </div>
          ) : null}
        </div>
      );
    }
    if ("href" in item) {
      return (
        <a
          key={item.id}
          className={className}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          data-testid={`ui-standards-filter-${item.id}`}
        >
          {item.label}
        </a>
      );
    }
    const selected = category === item.id;
    const ItemIcon = UI_STANDARD_NAV_ICONS[item.id];
    return (
      <button
        key={item.id}
        type="button"
        className={className}
        aria-pressed={selected}
        data-selected={selected ? "true" : "false"}
        data-testid={`ui-standards-filter-${item.id}`}
        onClick={() => setCategoryFilter(item.id)}
      >
        {product === "organization" ? (
          <span className="ui-standards-sidenav__item-indicator" aria-hidden="true" />
        ) : null}
        {ItemIcon ? (
          <ItemIcon className="ui-standards-sidenav__item-icon" aria-hidden strokeWidth={2.25} />
        ) : null}
        <span className="ui-standards-sidenav__item-label">{item.label}</span>
      </button>
    );
  }

  if (!isFrontendLocalValidationMode()) {
    return <Navigate to="/" replace />;
  }

  const playgroundBody = (
    <>
      {showComponentGalleries && category === "all" ? <UiStandardsPreferencePreview /> : null}

      {showOrgEhg ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-org-ehg-section">
          <UiStandardsOrgHybridGlass category={category} />
        </section>
      ) : showButtonGlass ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-button-glass-section">
          <OrgEhgQaBtnGlassGallery />
        </section>
      ) : showFabGlass ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-fab-glass-section">
          <OrgEhgFabGlassGallery />
        </section>
      ) : showInputGlass ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-input-glass-section">
          <OrgEhgQaInputGlassGallery />
        </section>
      ) : showSelectGlass ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-select-glass-section">
          <OrgEhgQaSelectGlassGallery />
        </section>
      ) : showDateGlass ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-date-glass-section">
          <OrgEhgDateGlassGallery />
        </section>
      ) : showQuickActionGlass ? (
        <section
          className="flex min-w-0 flex-col gap-2"
          data-testid="ui-standards-quick-action-glass-section"
        >
          <OrgEhgQuickActionGlassGallery />
        </section>
      ) : showGlassCard ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-glass-card-section">
          <OrgEhgGlassCardGallery />
        </section>
      ) : showCardGlass && personalCardGlassKind ? (
        <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-card-glass-section">
          <OrgEhgCardGlassGallery kind={personalCardGlassKind} />
        </section>
      ) : !hasAnyResult ? (
        <EmptyState
          title="No UI standards found"
          detail="Try another filter."
          size="compact"
          testId="ui-standards-empty"
          action={
            <Button
              type="button"
              variant="outline"
              data-testid="ui-standards-clear-filters"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          {hasLive ? (
            <section className="flex min-w-0 flex-col gap-2" data-testid="ui-standards-live-section">
              <h2 className="m-0 text-[length:var(--exits-text-md)] font-semibold">Live samples</h2>
              <UiStandardLiveSamples visibleCardIds={visibleLiveIds} />
            </section>
          ) : null}

          {showLucide ? (
            <section className="ui-standards-icon-frame" data-testid="ui-standards-lucide">
              <div className="ui-standards-icon-frame__bar">
                <h2 className="m-0 text-[length:var(--exits-text-md)] font-semibold">Lucide</h2>
                <a href="https://lucide.dev/icons" target="_blank" rel="noreferrer">
                  Open in a new tab
                </a>
              </div>
              <iframe
                title="Lucide icons"
                src="https://lucide.dev/icons"
                data-testid="ui-standards-lucide-frame"
              />
            </section>
          ) : null}

          {showExitsTableReference ? (
            <section
              className="flex min-w-0 flex-col gap-2"
              data-testid="ui-standards-data-exits-table"
            >
              <h2 className="m-0 text-[length:var(--exits-text-md)] font-semibold">
                ExitsTable reference
              </h2>
              <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                Use live Responsive Data View for feature previews (search, sort, export, page size,
                category). The locked full ExitsTable reference remains below for Actions / inline
                edit.
              </p>
              <UiStandardsTablesPanel isOpen={isOpen} setOpen={setOpen} />
            </section>
          ) : null}
        </>
      )}
    </>
  );

  return (
    <UiStandardsShellAppearanceProvider>
    <UiStandardsShellRoot product={product} experience={experience}>
      <header className="ui-standards-v2-header" data-testid="ui-standards-v2-header">
        <div className="ui-standards-v2-brand">
          <p className="ui-standards-v2-brand__title">ExItS UI Standard</p>
          <span className="ui-standards-v2-brand__badge" data-testid="ui-standards-dev-badge">
            DEV
          </span>
        </div>
        <nav className="ui-standards-v2-experiences" aria-label="Playground experience">
          {UI_STANDARDS_EXPERIENCES.map((item) => {
            const selected = experience === item.id;
            const href =
              item.id === "legacy"
                ? "/ui-standards?experience=legacy&category=button-glass"
                : item.id === "personal"
                  ? "/ui-standards"
                  : `/ui-standards?experience=${item.id}`;
            return (
              <Link
                key={item.id}
                to={href}
                className="ui-standards-v2-experiences__item"
                aria-current={selected ? "page" : undefined}
                data-selected={selected ? "true" : "false"}
                data-testid={`ui-standards-experience-${item.id}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <div
        className={cn(
          "ui-standards-layout",
          product === "organization" && "ui-standards-layout--org-ehg",
        )}
        data-sidenav={sidenavOpen ? "open" : "hidden"}
        data-exits-product={product}
        data-ui-standards-experience={experience}
        data-testid="ui-standards-layout"
      >
        {sidenavOpen ? (
          <>
            <button
              type="button"
              className="ui-standards-sidenav-scrim"
              aria-label="Hide sidenav"
              data-testid="ui-standards-sidenav-scrim"
              onClick={() => setSidenavOpen(false)}
            />
            <nav
              id="ui-standards-sidenav"
              className={cn(
                "ui-standards-sidenav",
                product === "organization" && "ui-standards-sidenav--org-ehg",
              )}
              aria-label={
                product === "organization"
                  ? "Organization Enterprise Hybrid Glass pages"
                  : "UI standard categories"
              }
              data-testid="ui-standards-sidenav"
            >
              <div className="ui-standards-sidenav__search">
                <SearchField
                  label="Search components"
                  placeholder="Search components"
                  value={navQuery}
                  onChange={(event) => setNavQuery(event.target.value)}
                  onClear={() => setNavQuery("")}
                  testId="ui-standards-sidenav-search"
                />
              </div>
              <div className="ui-standards-sidenav__list" role="group" data-testid="ui-standards-category-filters">
                {filteredNav.map((entry) => {
                  if (isUiStandardNavGroup(entry)) {
                    const expanded = groupExpanded(entry.id);
                    return (
                      <div key={entry.id} className="ui-standards-sidenav__group">
                        <button
                          type="button"
                          className="ui-standards-sidenav__item"
                          aria-expanded={expanded}
                          data-testid={`ui-standards-filter-${entry.id}`}
                          onClick={() =>
                            setGroupOpen((current) => ({
                              ...current,
                              [entry.id]: !(current[entry.id] ?? true),
                            }))
                          }
                        >
                          {entry.label}
                          <ChevronRight className="ui-standards-sidenav__chevron" aria-hidden />
                        </button>
                        {expanded ? (
                          <div className="ui-standards-sidenav__sublist" role="group" aria-label={entry.label}>
                            {entry.children.map((child) => renderNavItem(child, true))}
                          </div>
                        ) : null}
                      </div>
                    );
                  }
                  return renderNavItem(entry, false);
                })}
              </div>
            </nav>
          </>
        ) : null}

        <div className="ui-standards-main-frame">
        <div
          ref={mainRef}
          className="ui-standards-main flex min-w-0 flex-col gap-3"
          data-testid="ui-standards-main"
          data-exits-experience={previewExperience}
        >
      <nav className="ui-standards-v2-breadcrumbs" aria-label="Breadcrumb" data-testid="ui-standards-breadcrumbs">
        <span>UI Standards</span>
        <span aria-hidden="true">/</span>
        <span>{experienceLabel}</span>
        <span aria-hidden="true">/</span>
        <span>{categoryLabel}</span>
      </nav>
      <div className="ui-standards-v2-heading">
        <h1 className="ui-standards-v2-heading__title">{categoryLabel}</h1>
      </div>
      <p className="m-0 text-[length:var(--exits-text-sm)] text-muted" data-testid="ui-standard-global-note">
        {experience === "legacy"
          ? "Legacy Soft Glass, Hybrid Glass, and EHG references. Personal and Business production pages are unchanged."
          : experience === "business"
            ? "Business component playground. Final Business visual direction remains pending approval."
            : experience === "foundation"
              ? "Shared foundation tokens and reference samples used across experiences."
              : "Personal component playground. Production Personal pages keep their current appearance."}
      </p>
      <ExitsTabs
        variant="underline"
        ariaLabel="Component workspace"
        testId="ui-standards-workspace-tabs"
        value={tab}
        onValueChange={(key) => syncParams({ tab: parseUiStandardsWorkspaceTab(key) })}
        items={UI_STANDARDS_WORKSPACE_TABS.map((item) => ({
          key: item.id,
          label: item.label,
          testId: `ui-standards-tab-${item.id}`,
        }))}
      />
      <div
        className="ui-standards-v2-workspace"
        data-testid="ui-standards-workspace"
        data-comparison="prepared"
        data-inspector="prepared"
      >
        {tab === "playground" ? playgroundBody : null}
        {tab === "usage" ? (
          <section className="ui-standards-v2-panel" data-testid="ui-standards-usage-panel">
            <h2>Usage</h2>
            <p>
              {categoryLabel} is part of the ExItS UI Standard. Use the matching locked component
              from the component catalog. Playground samples stay interactive on the Playground tab.
            </p>
          </section>
        ) : null}
        {tab === "tokens" ? (
          <section className="ui-standards-v2-panel" data-testid="ui-standards-tokens-panel">
            <h2>Tokens</h2>
            <p>
              Shared values resolve from `--exits-*` tokens inside the active experience. Comparison
              mode and the properties inspector are reserved for a later playground stage.
            </p>
            <ul>
              <li>`--exits-primary`</li>
              <li>`--exits-surface`</li>
              <li>`--exits-text`</li>
              <li>`--exits-border`</li>
              <li>`--exits-control-height`</li>
            </ul>
          </section>
        ) : null}
      </div>
        </div>
        {showScrollTop ? (
          <button
            type="button"
            className="ui-standards-scroll-top"
            aria-label="Back to top"
            data-testid="ui-standards-scroll-top"
            onClick={scrollMainToTop}
          >
            <ArrowUp className="size-5" aria-hidden />
          </button>
        ) : null}
        </div>
      </div>
    </UiStandardsShellRoot>
    </UiStandardsShellAppearanceProvider>
  );
}
