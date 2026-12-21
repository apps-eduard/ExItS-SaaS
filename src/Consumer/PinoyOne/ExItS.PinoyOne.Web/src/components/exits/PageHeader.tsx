import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { InfoPopover } from "@/components/exits/InfoPopover";
import { Button } from "@/components/ui/button";
import { useOptionalPersonalPageChrome } from "@/features/personal/personal-page-chrome";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";

export type PageHeaderVariant = "default" | "compact";

export type PageHeaderProps = {
  title: string;
  /** Optional icon shown before the page title. */
  titleIcon?: LucideIcon;
  /** Optional content shown immediately before the page title, such as an avatar. */
  titleLeading?: ReactNode;
  /** Optional content shown right after the info control (e.g. a round edit button). */
  titleTrailing?: ReactNode;
  /** Replaces the capsule circle content (back arrow / icon), e.g. with an avatar. */
  circleContent?: ReactNode;
  /** Muted line under the title (e.g. branch name or record name). */
  subtitle?: ReactNode;
  /** Extra classes for the subtitle line. Replaces the default single-line trim. */
  subtitleClassName?: string;
  /**
   * Help text. Shown in the info popover beside the title, not as a line under it.
   * Ignored for `variant="compact"`.
   */
  description?: string;
  /**
   * Kept for existing call sites. Descriptions always open from the info icon.
   */
  descriptionCollapsible?: boolean;
  /** Accessible name for the info icon control. */
  infoToggleLabel?: string;
  /** Popover heading. Defaults to the page title. */
  infoTitle?: string;
  /** Optional id for the title element. */
  titleTestId?: string;
  /**
   * Optional trailing / right-slot content (badge, primary action, etc.).
   * Prefer `actions` for new call sites; `trailing` remains as an alias.
   */
  actions?: ReactNode;
  /** @deprecated Prefer `actions`. */
  trailing?: ReactNode;
  /** Canonical parent route for child pages. Omit on root bottom-nav destinations. */
  backTo?: string;
  /** Accessible name for the back control (also used as aria-label). */
  backLabel?: string;
  backTestId?: string;
  /**
   * When set (e.g. from useSmartBack.goBack), left-click runs this instead of
   * a plain Link navigation so returnTo storage can be cleared. Href still
   * supports middle-click / open-in-new-tab via `backTo`.
   */
  onBack?: () => void;
  /**
   * `default` — application pages (Reports, Shifts, …).
   * `compact` — operational POS workspaces (Sell) — single dense row, no lede.
   */
  variant?: PageHeaderVariant;
  className?: string;
  /**
   * When false, always render inline even inside PersonalShell.
   * Default: host into Personal Top Bar when a chrome provider is present.
   */
  hostInShell?: boolean;
  /**
   * Contextual shell Top Bar — Back | Title | actions only (no global Home/theme/bell row).
   * Used by full To-do, Utang hub, and similar focused list pages.
   */
  contextual?: boolean;
  /**
   * Personal Top Bar visibility while this header is hosted.
   * `false` hides the entire shell Top Bar (page-level). Default `true`.
   * Route-level hide remains `resolvePersonalShellLayout.hideTopBar`.
   */
  topBarVisible?: boolean;
};

/**
 * Canonical ExItS page header view (no hosting). Used by PageHeader and PersonalTopBar.
 */
export function PageHeaderView({
  title,
  titleIcon: TitleIcon,
  titleLeading,
  titleTrailing,
  circleContent,
  subtitle,
  subtitleClassName,
  description,
  infoToggleLabel,
  infoTitle,
  titleTestId,
  actions,
  trailing,
  backTo,
  backLabel,
  backTestId = "page-header-back",
  onBack,
  variant = "default",
  className,
}: PageHeaderProps) {
  const { t } = useI18n();
  const [infoOpen, setInfoOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const infoButtonRef = useRef<HTMLElement | null>(null);
  const descriptionId = useId();
  const popoverTitleId = useId();
  const compact = variant === "compact";
  const capsule = !compact;
  const showBack = Boolean(backTo && backLabel);
  const handleBackClick = onBack
    ? (event: MouseEvent<HTMLAnchorElement>) => {
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          onBack();
        }
      }
    : undefined;
  /* Info icon stays available in compact/contextual TopBar when a description is provided. */
  const hasDescription = Boolean(description?.trim());
  const toggleLabel = infoToggleLabel ?? t("pageHeader.infoToggle");
  const rightSlot = actions ?? trailing;

  useEffect(() => {
    if (!infoOpen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setInfoOpen(false);
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setInfoOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [infoOpen]);

  return (
    <header
      ref={headerRef}
      className={cn(
        "page-header relative flex min-w-0 flex-col",
        compact ? "page-header--compact gap-0" : "gap-1",
        capsule && "page-header--capsule",
        infoOpen && "z-30",
        className,
      )}
      data-testid="page-header"
      data-variant={variant}
    >
      <div className={cn("flex min-w-0", compact ? "items-center gap-1" : "gap-1.5")}>
        {showBack && !capsule ? (
          <div
            className={cn(
              "flex shrink-0 items-center",
              compact ? "h-[var(--exits-control-height-sm,2rem)]" : "h-[var(--exits-control-height)]",
            )}
          >
            <Link
              to={backTo!}
              data-testid={backTestId}
              aria-label={backLabel}
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-[var(--exits-radius-md)] text-foreground no-underline transition-colors hover:bg-[var(--exits-surface-muted)] hover:text-[var(--exits-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                compact
                  ? "-ms-0.5 size-8 min-h-8 min-w-8"
                  : "-ms-1 size-[var(--exits-control-height)] min-h-[var(--exits-control-height)] min-w-[var(--exits-control-height)]",
              )}
              onClick={handleBackClick}
            >
              <ArrowLeft className={cn("shrink-0 rtl:rotate-180", compact ? "size-4" : "size-5")} aria-hidden />
            </Link>
          </div>
        ) : null}

        <div
          className={cn(
            "page-header__main flex min-w-0 flex-1",
            compact ? "flex-row items-center gap-1.5" : "flex-col gap-1",
          )}
        >
          <div className={cn("page-header__head", compact && "page-header__head--compact")}>
            <div
              className={cn(
                "page-header__title-row flex min-w-0 items-center gap-1",
                compact ? "min-h-8" : "min-h-[var(--exits-control-height)]",
              )}
            >
              {capsule ? (
                showBack ? (
                  <Link
                    to={backTo!}
                    data-testid={backTestId}
                    aria-label={backLabel}
                    className="page-header-capsule__ring page-header-capsule__back"
                    onClick={handleBackClick}
                  >
                    <span className="page-header-capsule__disc">
                      {circleContent ?? <ArrowLeft className="size-7 shrink-0 rtl:rotate-180" aria-hidden />}
                    </span>
                  </Link>
                ) : (
                  <span className="page-header-capsule__ring" aria-hidden>
                    <span className="page-header-capsule__disc">
                      {circleContent ? (
                        circleContent
                      ) : TitleIcon ? (
                        <TitleIcon className="size-6" />
                      ) : (
                        <span className="page-header-capsule__initial">{title.trim().charAt(0)}</span>
                      )}
                    </span>
                  </span>
                )
              ) : null}
              {TitleIcon && !(capsule && !showBack) ? (
                <span className="page-header__title-icon shrink-0" aria-hidden>
                  <TitleIcon className={cn(compact ? "size-4" : "size-5")} />
                </span>
              ) : null}
              {titleLeading}
              <h1
                className={cn(
                  "page-header__title exits-type-page-title m-0 min-w-0 truncate",
                  compact && "page-header__title--compact",
                )}
                data-testid={titleTestId}
              >
                {title}
              </h1>
              {hasDescription ? (
                <span ref={infoButtonRef} className="inline-flex shrink-0">
                  <Button
                    type="button"
                    intent="info"
                    appearance="ghost"
                    size="icon"
                    className="shrink-0"
                    data-testid="page-header-info-toggle"
                    aria-label={toggleLabel}
                    aria-expanded={infoOpen}
                    aria-controls={descriptionId}
                    onClick={() => setInfoOpen((open) => !open)}
                  >
                    <Info className="size-5 shrink-0" aria-hidden />
                  </Button>
                </span>
              ) : null}
              {titleTrailing}
            </div>
            {rightSlot ? (
              <div
                className={cn("page-header__trailing", compact && "page-header__trailing--compact")}
                data-testid="page-header-actions"
              >
                {rightSlot}
              </div>
            ) : null}
          </div>

          {!compact && subtitle ? (
            <p
              data-testid="page-header-subtitle"
              className={cn(
                "page-header__subtitle m-0 text-[length:var(--exits-text-sm)] font-medium text-muted",
                subtitleClassName ?? "truncate",
              )}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>

      {infoOpen && hasDescription ? (
        <InfoPopover
          id={descriptionId}
          titleId={popoverTitleId}
          title={infoTitle ?? title}
          anchorRef={infoButtonRef}
        >
          <p data-testid="page-header-description" className="m-0 mt-2 text-[length:var(--exits-text-sm)] text-muted">
            {description}
          </p>
        </InfoPopover>
      ) : null}
    </header>
  );
}

/**
 * Canonical ExItS page header. Sits outside content cards.
 * Inside PersonalShell, hosts into the shared Top Bar (returns null inline).
 */
export function PageHeader(props: PageHeaderProps) {
  const chrome = useOptionalPersonalPageChrome();
  const shouldHost = Boolean(chrome?.hostPageHeader) && props.hostInShell !== false;

  const setPageHeader = chrome?.setPageHeader;

  useLayoutEffect(() => {
    if (!shouldHost || !setPageHeader) return;
    setPageHeader(props);
    return () => {
      setPageHeader(null);
    };
    // Host a snapshot of the public header fields pages change most often.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional field list
  }, [
    shouldHost,
    setPageHeader,
    props.title,
    props.subtitle,
    props.description,
    props.backTo,
    props.backLabel,
    props.backTestId,
    props.variant,
    props.className,
    props.titleTestId,
    props.actions,
    props.trailing,
    props.titleIcon,
    props.titleLeading,
    props.titleTrailing,
    props.circleContent,
    props.onBack,
    props.infoToggleLabel,
    props.infoTitle,
    props.contextual,
    props.topBarVisible,
  ]);

  if (shouldHost) {
    return null;
  }

  return <PageHeaderView {...props} />;
}
