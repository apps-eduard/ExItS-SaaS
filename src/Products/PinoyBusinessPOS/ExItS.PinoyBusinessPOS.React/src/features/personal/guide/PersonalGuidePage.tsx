import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  Bell,
  BellRing,
  Building2,
  ChevronDown,
  Compass,
  CreditCard,
  Download,
  Handshake,
  Link2,
  ListTodo,
  QrCode,
  Receipt,
  ScanLine,
  Settings,
  ShoppingCart,
  Store,
  UserPen,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { CountBadge } from "@/components/exits/CountChip";
import { EmptyState } from "@/components/exits/EmptyState";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { PageHeader } from "@/components/exits/PageHeader";
import { StatusChip } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import { Switch } from "@/components/shadcn/switch";
import { InstallExitsOffer } from "@/features/store/InstallExitsOffer";
import {
  PERSONAL_GUIDE_CATEGORIES,
  PERSONAL_GUIDE_CATEGORY_TITLE_KEYS,
  PERSONAL_GUIDE_FEATURES,
  personalGuideFeaturesByCategory,
  type PersonalGuideCategory,
  type PersonalGuideFeature,
} from "@/features/personal/guide/personal-guide-features";
import { usePersonalGuideProgress } from "@/features/personal/guide/use-personal-guide-progress";
import type { CardTitleIconTone } from "@/features/ui-standards/card-title-icon-global-default";
import { SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX } from "@/features/ui-standards/segmented-control-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useSession } from "@/session/SessionProvider";
import "@/features/personal/personal-notifications-ui.css";
import "@/features/personal/guide/personal-guide.css";

const FEATURE_ICONS: Record<string, LucideIcon> = {
  profile: UserPen,
  "personal-qr": QrCode,
  "account-security": Settings,
  "install-pwa": Download,
  people: Users,
  invitations: UserPlus,
  "customer-links": Link2,
  utang: Wallet,
  "utang-settlement": Handshake,
  todo: ListTodo,
  "todo-reminders": BellRing,
  stores: Store,
  "business-qr": ScanLine,
  "shopping-cart": ShoppingCart,
  checkout: CreditCard,
  "my-orders": Receipt,
  notifications: Bell,
  "start-business": Building2,
  "business-switching": ArrowLeftRight,
  "ownership-transfer": ArrowLeftRight,
};

const CATEGORY_ICONS: Record<PersonalGuideCategory, LucideIcon> = {
  account: UserPen,
  people: Users,
  money: Wallet,
  productivity: ListTodo,
  shopping: ShoppingCart,
  activity: Bell,
  business: Building2,
};

const CATEGORY_TONES: Record<PersonalGuideCategory, CardTitleIconTone> = {
  account: "blue",
  people: "teal",
  money: "violet",
  productivity: "orange",
  shopping: "rose",
  activity: "neutral",
  business: "blue",
};

type GuideFilter = "all" | "not-explored" | "completed";

function featureStateTone(learned: boolean, opened: boolean): "success" | "info" | "neutral" {
  if (learned) return "success";
  if (opened) return "info";
  return "neutral";
}

function FeatureCard({
  feature,
  learned,
  opened,
  expanded,
  onToggleExpand,
  onMarkLearned,
}: {
  feature: PersonalGuideFeature;
  learned: boolean;
  opened: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onMarkLearned: (learned: boolean) => void;
}) {
  const { t } = useI18n();
  const Icon = FEATURE_ICONS[feature.code] ?? Compass;
  const panelId = `guide-feature-panel-${feature.code}`;
  const titleId = `guide-feature-title-${feature.code}`;
  const switchId = `guide-feature-learned-${feature.code}`;
  const stateLabel = learned
    ? t("personal.guide.stateLearned")
    : opened
      ? t("personal.guide.stateInProgress")
      : t("personal.guide.stateNotExplored");

  return (
    <article
      className="personal-guide-card exits-animate-panel"
      data-shell="premium"
      data-testid={`guide-card-${feature.code}`}
      data-learned={learned ? "true" : "false"}
    >
      <button
        type="button"
        className="personal-guide-card__header"
        aria-expanded={expanded}
        aria-controls={panelId}
        data-testid={`guide-card-toggle-${feature.code}`}
        onClick={onToggleExpand}
      >
        <span className="personal-guide-card__icon" aria-hidden>
          <Icon className="size-4" strokeWidth={2.25} />
        </span>
        <span className="personal-guide-card__copy">
          <span id={titleId} className="personal-guide-card__title">
            {t(feature.titleKey)}
          </span>
          <span className="personal-guide-card__description">{t(feature.descriptionKey)}</span>
          <span className="personal-guide-card__status" data-testid={`guide-card-state-${feature.code}`}>
            <StatusChip tone={featureStateTone(learned, opened)} appearance="soft" shape="soft">
              {stateLabel}
            </StatusChip>
          </span>
        </span>
        <ChevronDown className="personal-guide-card__chevron" aria-hidden strokeWidth={2.25} />
        <span className="sr-only">
          {expanded ? t("personal.guide.collapse") : t("personal.guide.expand")}
        </span>
      </button>

      <div id={panelId} hidden={!expanded} className="personal-guide-card__panel">
        <p className="personal-guide-card__panel-title">{t("personal.guide.whatYouCanDo")}</p>
        <ul className="personal-guide-card__bullets">
          {feature.bulletKeys.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
        {feature.availabilityNoteKey ? (
          <p className="personal-guide-card__note">{t(feature.availabilityNoteKey)}</p>
        ) : null}
        {feature.code === "install-pwa" ? (
          <div>
            <InstallExitsOffer />
          </div>
        ) : null}
        <div className="personal-guide-card__actions">
          <Button
            asChild
            type="button"
            variant="solid"
            tone="primary"
            size="md"
            shape="auto"
            data-testid={`guide-try-${feature.code}`}
          >
            <Link to={feature.route}>{t("personal.guide.tryIt")}</Link>
          </Button>
          <label htmlFor={switchId} className="personal-guide-card__learned">
            <Switch
              id={switchId}
              checked={learned}
              size="sm"
              data-testid={`guide-learned-${feature.code}`}
              aria-labelledby={titleId}
              onCheckedChange={onMarkLearned}
            />
            {t("personal.guide.markLearned")}
          </label>
        </div>
      </div>
    </article>
  );
}

function CategorySection({
  category,
  features,
  learnedCodes,
  openedCodes,
  expandedCodes,
  onToggleExpand,
  onMarkLearned,
}: {
  category: PersonalGuideCategory;
  features: PersonalGuideFeature[];
  learnedCodes: readonly string[];
  openedCodes: ReadonlySet<string>;
  expandedCodes: ReadonlySet<string>;
  onToggleExpand: (code: string) => void;
  onMarkLearned: (code: string, learned: boolean) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(true);
  const headingId = `guide-category-${category}`;
  const panelId = `guide-category-panel-${category}`;
  const learnedCount = features.filter((feature) => learnedCodes.includes(feature.code)).length;
  const CategoryIcon = CATEGORY_ICONS[category];

  if (features.length === 0) {
    return null;
  }

  return (
    <section
      className="personal-guide-section exits-animate-panel"
      data-testid={`guide-category-${category}`}
      aria-labelledby={headingId}
    >
      <button
        type="button"
        id={headingId}
        className="personal-guide-section__header"
        aria-expanded={open}
        aria-controls={panelId}
        data-testid={`guide-category-toggle-${category}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="personal-guide-section__heading">
          <ExitsCardTitleIcon
            icon={CategoryIcon}
            tone={CATEGORY_TONES[category]}
            data-testid={`guide-category-icon-${category}`}
          />
          <span className="personal-guide-section__heading-text">
            {t(PERSONAL_GUIDE_CATEGORY_TITLE_KEYS[category])}
          </span>
        </span>
        <span className="personal-guide-section__meta">
          <span className="personal-guide-section__fraction">
            {learnedCount}/{features.length}
          </span>
          <CountBadge count={learnedCount} tone="neutral" size="sm" hideZero={false} />
          <ChevronDown className="personal-guide-section__chevron" aria-hidden strokeWidth={2.25} />
        </span>
      </button>
      <div id={panelId} hidden={!open} className="personal-guide-section__list">
        {features.map((feature) => (
          <FeatureCard
            key={feature.code}
            feature={feature}
            learned={learnedCodes.includes(feature.code)}
            opened={openedCodes.has(feature.code)}
            expanded={expandedCodes.has(feature.code)}
            onToggleExpand={() => onToggleExpand(feature.code)}
            onMarkLearned={(learned) => onMarkLearned(feature.code, learned)}
          />
        ))}
      </div>
    </section>
  );
}

export function PersonalGuidePage() {
  const { t } = useI18n();
  const { session } = useSession();
  const accountKey = session?.userId?.trim() || null;
  const sessionId = session?.sessionId?.trim() || null;
  const guide = usePersonalGuideProgress(accountKey, sessionId);
  const [filter, setFilter] = useState<GuideFilter>("all");
  const [openedCodes, setOpenedCodes] = useState<Set<string>>(() => new Set());
  const [expandedCodes, setExpandedCodes] = useState<Set<string>>(() => new Set());

  function toggleExpand(code: string) {
    setOpenedCodes((current) => {
      const next = new Set(current);
      next.add(code);
      return next;
    });
    setExpandedCodes((current) => {
      const next = new Set(current);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  }

  const visibleFeatures = PERSONAL_GUIDE_FEATURES.filter((feature) => {
    const learned = guide.isLearned(feature.code);
    if (filter === "completed") {
      return learned;
    }
    if (filter === "not-explored") {
      return !learned;
    }
    return true;
  });

  const progressLabel = t("personal.guide.progress")
    .replace("{explored}", String(guide.explored))
    .replace("{total}", String(guide.total));

  return (
    <div
      className="personal-page personal-guide-page exits-page"
      data-testid="personal-guide-page"
      data-design="premium-balanced"
      data-migrated-route="personal-guide"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.guide.title")}
        titleIcon={Compass}
        description={t("personal.guide.lede")}
        backTo={personalPageBackNav.more.to}
        backLabel={t(personalPageBackNav.more.labelKey)}
        backTestId="page-header-back-guide"
      />

      <section
        className="personal-guide-progress-card exits-animate-panel"
        data-shell="premium"
        data-testid="guide-progress"
        aria-label={progressLabel}
      >
        <div className="personal-guide-progress-card__head">
          <div className="personal-guide-progress-card__copy">
            <p className="personal-guide-progress-card__title" data-testid="guide-progress-text">
              {progressLabel}
            </p>
            <p className="personal-guide-progress-card__percent" data-testid="guide-progress-percent">
              {t("personal.guide.percent").replace("{percent}", String(guide.percent))}
            </p>
          </div>
          <CountBadge count={guide.explored} tone="neutral" size="sm" hideZero={false} />
        </div>
        <div
          className="personal-guide-progress-card__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={guide.total}
          aria-valuenow={guide.explored}
          aria-label={progressLabel}
        >
          <div
            className="personal-guide-progress-card__fill"
            style={{ width: `${guide.percent}%` }}
            data-testid="guide-progress-bar"
          />
        </div>
      </section>

      <div className="personal-guide-filters" data-testid="guide-filters">
        <ExitsSegmentedControl
          label={t("personal.guide.filterAria")}
          hideLabel
          appearance="solid"
          shape="pill"
          size="md"
          fitContent
          overflowChevrons={false}
          minSegmentWidthPx={SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX}
          value={filter}
          onChange={setFilter}
          options={[
            {
              value: "all",
              label: t("personal.guide.filterAll"),
              testId: "guide-filter-all",
            },
            {
              value: "not-explored",
              label: t("personal.guide.filterNotExplored"),
              testId: "guide-filter-not-explored",
            },
            {
              value: "completed",
              label: t("personal.guide.filterCompleted"),
              testId: "guide-filter-completed",
            },
          ]}
        />
      </div>

      {visibleFeatures.length === 0 ? (
        <EmptyState
          appearance="clean"
          align="center"
          className="personal-notifications-empty"
          icon={<Compass strokeWidth={1.75} aria-hidden />}
          title={t("personal.guide.emptyFilter")}
          testId="guide-empty-filter"
        />
      ) : (
        PERSONAL_GUIDE_CATEGORIES.map((category) => (
          <CategorySection
            key={category}
            category={category}
            features={personalGuideFeaturesByCategory(category).filter((feature) =>
              visibleFeatures.some((row) => row.code === feature.code),
            )}
            learnedCodes={guide.learnedCodes}
            openedCodes={openedCodes}
            expandedCodes={expandedCodes}
            onToggleExpand={toggleExpand}
            onMarkLearned={guide.setLearned}
          />
        ))
      )}

      <div className="personal-guide-home-preference" data-shell="premium">
        <p className="personal-guide-home-preference__label" id="guide-show-home-card-label">
          {t("personal.guide.showHomeCard")}
        </p>
        <Switch
          checked={!guide.homeCardDismissed}
          size="sm"
          data-testid="guide-show-home-card"
          aria-labelledby="guide-show-home-card-label"
          onCheckedChange={(checked) => guide.setHomeCardDismissed(!checked)}
        />
      </div>
    </div>
  );
}
