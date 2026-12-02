import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Building2, ClipboardList, CreditCard, MapPin, Store } from "lucide-react";
import { findCommercialPlan, listCommercialPlans } from "@/api/platform/commercial-plans-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import {
  getPersonalProfile,
  listOnboardingBusinessTypes,
  startBusiness,
} from "@/api/platform/start-business-client";
import { ensureOnboardingProgress } from "@/api/pos/pos-onboarding-client";
import { writePendingPostSubscriptionOnboarding } from "@/features/onboarding/post-subscription-onboarding";
import { writePendingSubscriptionCheckout } from "@/features/subscription-checkout/pending-subscription-checkout";
import {
  getPlanBillingQuote,
  parsePlanBillingCycle,
  PLAN_BILLING_CYCLES,
  type PlanBillingCycle,
} from "@/features/personal/start-business/plan-selection-meta";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Notice } from "@/components/exits/Notice";
import { PageHeader } from "@/components/exits/PageHeader";
import { Button } from "@/components/shadcn/button";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { ensureOrganizationSlug } from "@/lib/organization-slug";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";
import "@/features/personal/start-business/personal-start-business.css";

const EXPLORE_POS_PATH = "/personal/explore-pos";

function parseBoolFlag(raw: string | null, defaultValue: boolean): boolean {
  if (raw == null || raw === "") return defaultValue;
  return raw === "1" || raw.toLowerCase() === "true";
}

function nullIfBlank(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function PersonalStartBusinessPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshSession } = useSession();
  const { clearBoundWorkspace, refreshWorkspaces, bindDestination } = useWorkspace();

  const planKey = (searchParams.get("planKey") ?? "").trim();
  const startAsTrial = parseBoolFlag(searchParams.get("trial"), true);
  const payNow = parseBoolFlag(searchParams.get("payNow"), false);
  const paidContinue = parseBoolFlag(searchParams.get("paid"), false);
  const paidPaymentTransactionId = (searchParams.get("paymentId") ?? "").trim();
  const billingCycle = parsePlanBillingCycle(searchParams.get("billing"));

  const [displayName, setDisplayName] = useState("");
  const [slugPreview, setSlugPreview] = useState("");
  const [primaryBusinessTypeId, setPrimaryBusinessTypeId] = useState("");
  const [useMyContactDetails, setUseMyContactDetails] = useState(true);
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [countryCode, setCountryCode] = useState("PH");
  const [formError, setFormError] = useState<string | null>(null);
  const displayNameInputRef = useRef<HTMLInputElement>(null);

  // Missing plan → Explore POS (replace). No "Choose a plan first" dead-end screen.
  useEffect(() => {
    if (planKey) {
      return;
    }
    navigate(EXPLORE_POS_PATH, { replace: true });
  }, [navigate, planKey]);

  // Legacy payNow deep-link: send user through pre-org checkout first.
  useEffect(() => {
    if (!payNow || paidContinue || !planKey || !billingCycle) {
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const { createPersonalSubscriptionPayment } = await import(
          "@/api/platform/subscription-payment-client"
        );
        const payment = await createPersonalSubscriptionPayment({
          planKey,
          billingCycle,
        });
        if (cancelled) {
          return;
        }
        writePendingSubscriptionCheckout({
          paymentId: payment.id,
          planKey: payment.planKey,
          billingCycle: payment.billingCycle,
        });
        navigate(`/subscription-checkout/${payment.id}`, { replace: true });
      } catch (error) {
        if (!cancelled) {
          setFormError(error instanceof Error ? error.message : t("subscriptionCheckout.errorDetail"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [billingCycle, navigate, paidContinue, payNow, planKey, t]);

  function selectPrimaryBusinessType(typeId: string) {
    setPrimaryBusinessTypeId(typeId);
    requestAnimationFrame(() => {
      const input = displayNameInputRef.current;
      if (!input || input.disabled) {
        return;
      }
      input.focus({ preventScroll: false });
      input.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  const plansQuery = useQuery({
    queryKey: ["commercial", "plans", "pinoy-business-pos"],
    queryFn: ({ signal }) => listCommercialPlans(undefined, signal),
    enabled: planKey.length > 0,
  });
  const typesQuery = useQuery({
    queryKey: ["personal", "onboarding", "business-types"],
    queryFn: ({ signal }) => listOnboardingBusinessTypes(signal),
    enabled: planKey.length > 0,
  });
  const profileQuery = useQuery({
    queryKey: ["personal", "profile"],
    queryFn: ({ signal }) => getPersonalProfile(signal),
    enabled: planKey.length > 0,
    staleTime: 60_000,
  });

  const plan = useMemo(
    () => (plansQuery.data && planKey ? findCommercialPlan(plansQuery.data, planKey) : undefined),
    [plansQuery.data, planKey],
  );

  useEffect(() => {
    if (!profileQuery.data || !useMyContactDetails) return;
    setContactEmail(profileQuery.data.email ?? "");
    setContactPhone(profileQuery.data.phone ?? "");
  }, [profileQuery.data, useMyContactDetails]);

  useEffect(() => {
    const name = displayName.trim();
    setSlugPreview(name ? ensureOrganizationSlug(name) : "");
  }, [displayName]);

  const mutation = useMutation({
    mutationFn: async () => {
      const name = displayName.trim();
      if (!name) {
        throw new Error(t("personal.startBusiness.validationRequired"));
      }
      if (!primaryBusinessTypeId) {
        throw new Error(t("personal.startBusiness.primaryTypeRequired"));
      }
      if (!planKey) {
        throw new Error(t("personal.startBusiness.planRequired"));
      }

      const slug = slugPreview || ensureOrganizationSlug(name);
      const usingPaidPayment = paidContinue && paidPaymentTransactionId.length > 0;
      return startBusiness({
        displayName: name,
        slug,
        primaryBusinessTypeId,
        planKey,
        billingCycle,
        startAsTrial: startAsTrial && !usingPaidPayment,
        payNow: usingPaidPayment,
        paidPaymentTransactionId: usingPaidPayment ? paidPaymentTransactionId : null,
        useMyContactDetails,
        contactEmail: nullIfBlank(contactEmail),
        contactPhone: nullIfBlank(contactPhone),
        addressLine1: nullIfBlank(addressLine1),
        city: nullIfBlank(city),
        region: nullIfBlank(region),
        postalCode: nullIfBlank(postalCode),
        countryCode: nullIfBlank(countryCode),
      });
    },
    onSuccess: async (result) => {
      if (result.reusedExistingOrganization) {
        clearBoundWorkspace();
        const reusedSession = await refreshSession();
        if (reusedSession !== "authenticated") {
          setFormError(t("personal.startBusiness.sessionSwitchFailed"));
          return;
        }
        navigate("/personal/subscriptions", { replace: true });
        return;
      }

      const orgId = result.organizationId;
      const selectedType = typesQuery.data?.find((item) => item.id === primaryBusinessTypeId);
      writePendingPostSubscriptionOnboarding({
        organizationId: orgId,
        primaryBusinessTypeId: result.primaryBusinessTypeId,
        businessTypeCode: selectedType?.code ?? null,
        businessTypeName: selectedType?.name ?? null,
        businessTypeDescription: selectedType?.description ?? null,
      });

      const nextRoute = "/onboarding";

      clearBoundWorkspace();
      const sessionStatus = await refreshSession();
      if (sessionStatus !== "authenticated") {
        setFormError(t("personal.startBusiness.sessionSwitchFailed"));
        return;
      }

      const workspace = { organizationId: orgId, branchId: result.primaryBranchId };
      const orgLabel = displayName.trim() || t("onboarding.ready.businessFallback");
      navigate(nextRoute, { replace: true });

      try {
        await refreshWorkspaces({ force: true });
        const bound = await bindDestination({
          organizationId: orgId,
          organizationDisplayName: orgLabel,
          branchId: null,
          branchName: null,
          experience: "manage_business",
          route: nextRoute,
          labelKey: "experience.manageBusiness",
        });
        if (bound) {
          await ensureOnboardingProgress(workspace, {
            primaryBusinessTypeId: result.primaryBusinessTypeId,
          });
        }
      } catch {
        // Onboarding waits for the POS session grant, then can ensure progress from sessionStorage.
      }
    },
    onError: (error) => {
      if (error instanceof PlatformApiError) {
        setFormError(error.problem.detail ?? error.message ?? t("personal.startBusiness.failed"));
        return;
      }
      setFormError(error instanceof Error ? error.message : t("personal.startBusiness.failed"));
    },
  });

  const pageHeader = (
    <PageHeader
      variant="compact"
      contextual
      title={t("personal.startBusiness.title")}
      description={t("personal.startBusiness.lede")}
      backTo={personalPageBackNav.explore.to}
      backLabel={t(personalPageBackNav.explore.labelKey)}
      backTestId="page-header-back-start-business"
      titleTestId="personal-start-business-title"
    />
  );

  if (!planKey) {
    return (
      <div
        className="personal-page exits-page personal-start-business-page"
        data-testid="personal-start-business-redirect-explore"
        data-design="premium-balanced"
        data-migrated-route="personal-start-business"
      >
        {pageHeader}
        <LoadingSkeleton label={t("personal.startBusiness.loading")} />
      </div>
    );
  }

  if (payNow && !paidContinue) {
    return (
      <div
        className="personal-page exits-page personal-start-business-page"
        data-testid="personal-start-business-redirect-checkout"
        data-design="premium-balanced"
        data-migrated-route="personal-start-business"
      >
        {pageHeader}
        <LoadingSkeleton label={t("subscriptionCheckout.loading")} />
        {formError ? (
          <ErrorState title={t("subscriptionCheckout.errorTitle")} detail={formError} />
        ) : null}
      </div>
    );
  }

  if (plansQuery.isPending || typesQuery.isPending) {
    return (
      <div
        className="personal-page exits-page personal-start-business-page"
        data-testid="personal-start-business-loading"
        data-design="premium-balanced"
        data-migrated-route="personal-start-business"
      >
        {pageHeader}
        <LoadingSkeleton label={t("personal.startBusiness.loading")} />
      </div>
    );
  }

  if (plansQuery.isError || !plan) {
    return (
      <div
        className="personal-page exits-page personal-start-business-page flex flex-col gap-3"
        data-testid="personal-start-business-plan-error"
        data-design="premium-balanced"
        data-migrated-route="personal-start-business"
      >
        {pageHeader}
        <ErrorState
          title={t("personal.startBusiness.planLoadFailed")}
          detail={t("personal.startBusiness.planLoadFailedDetail")}
        />
        <Button asChild className="w-fit" variant="solid" tone="primary" shape="auto">
          <Link to={EXPLORE_POS_PATH}>{t("personal.explore.title")}</Link>
        </Button>
      </div>
    );
  }

  const quote = getPlanBillingQuote(plan, billingCycle);
  const selectedPrice = quote?.finalAmount ?? plan.monthlyPrice;
  const modeLabel =
    startAsTrial && !payNow
      ? t("personal.startBusiness.modeTrial")
      : t("personal.startBusiness.modeSubscribe");
  const billingOptions = PLAN_BILLING_CYCLES.map((cycle) => ({
    value: cycle,
    label: billingCycleSummaryLabel(cycle, t),
  }));

  const planSummary = (
    <section
      className="personal-start-business-card"
      aria-labelledby="start-business-plan-heading"
      data-testid="start-business-plan-summary"
    >
      <h2 id="start-business-plan-heading" className="personal-start-business-card__heading">
        <ExitsCardTitleIcon icon={CreditCard} tone="teal" data-testid="start-business-plan-icon" />
        <span className="personal-start-business-card__heading-text">
          {t("personal.startBusiness.selectedPlan")}
        </span>
      </h2>
      <p className="personal-start-business-plan__name">{plan.displayName}</p>
      <p className="personal-start-business-plan__meta">
        {modeLabel} · {billingCycleSummaryLabel(billingCycle, t)}
      </p>
      {startAsTrial && !payNow ? (
        <p className="m-0 text-[length:var(--exits-text-sm)]">
          {t("personal.startBusiness.trialDays").replace("{days}", String(plan.defaultTrialDays))}
        </p>
      ) : null}
      {payNow && quote ? (
        <dl className="personal-start-business-breakdown" data-testid="start-business-price-breakdown">
          <div className="personal-start-business-breakdown__row">
            <dt className="text-muted">{t("personal.startBusiness.baseAmount")}</dt>
            <dd className="m-0 font-medium">
              {quote.baseAmount.toLocaleString()} {plan.currencyCode}
            </dd>
          </div>
          {quote.discountAmount > 0 ? (
            <div className="personal-start-business-breakdown__row">
              <dt className="text-muted">
                {t("personal.startBusiness.discount").replace(
                  "{percent}",
                  String(Math.round(quote.discountPercent)),
                )}
              </dt>
              <dd className="m-0 font-medium">
                −{quote.discountAmount.toLocaleString()} {plan.currencyCode}
              </dd>
            </div>
          ) : null}
          <div className="personal-start-business-breakdown__row personal-start-business-breakdown__row--total">
            <dt>{t("personal.startBusiness.totalDueNow")}</dt>
            <dd className="m-0">
              {selectedPrice.toLocaleString()} {plan.currencyCode}
            </dd>
          </div>
          {billingCycle !== "Monthly" ? (
            <p className="m-0 mt-1 text-[length:var(--exits-text-xs)] text-muted">
              {t("personal.explore.equivalentMonthly").replace(
                "{amount}",
                `${quote.equivalentMonthlyAmount.toLocaleString()} ${plan.currencyCode}`,
              )}
            </p>
          ) : null}
        </dl>
      ) : (
        <p className="personal-start-business-plan__price">
          {selectedPrice.toLocaleString()} {plan.currencyCode}
        </p>
      )}
      {payNow ? (
        <Notice tone="info" testId="start-business-payment-hint">
          {t("personal.startBusiness.paymentMethodsHint")}
        </Notice>
      ) : null}
      <div className="personal-start-business-field">
        <Label htmlFor="start-business-billing">{t("personal.startBusiness.billingCycle")}</Label>
        <ExitsSelect
          id="start-business-billing"
          value={billingCycle}
          options={billingOptions}
          menuLabel={t("personal.startBusiness.billingCycle")}
          testId="start-business-billing"
          disabled={mutation.isPending}
          onChange={(next) => {
            const cycle = parsePlanBillingCycle(next);
            const params = new URLSearchParams(searchParams);
            params.set("billing", cycle);
            navigate(`/personal/start-business?${params.toString()}`, { replace: true });
          }}
        />
      </div>
    </section>
  );

  return (
    <div
      className="personal-page exits-page personal-start-business-page"
      data-testid="personal-start-business-page"
      data-design="premium-balanced"
      data-migrated-route="personal-start-business"
    >
      {pageHeader}

      <div className="personal-start-business-shell">
        <Notice tone="info" testId="start-business-staff-note">
          {t("personal.startBusiness.staffNote")}
        </Notice>

        <div className="personal-start-business-layout">
          <div className="personal-start-business-main">
            <section
              className="personal-start-business-card"
              aria-labelledby="start-business-type-heading"
            >
              <h2 id="start-business-type-heading" className="personal-start-business-card__heading">
                <ExitsCardTitleIcon icon={Store} tone="orange" data-testid="start-business-type-icon" />
                <span className="personal-start-business-card__heading-text">
                  {t("personal.startBusiness.primaryTypeTitle")}
                </span>
              </h2>
              <p className="personal-start-business-card__hint">
                {t("personal.startBusiness.primaryTypeHint")}
              </p>
              {typesQuery.isError || (typesQuery.data?.length ?? 0) === 0 ? (
                <Notice tone="warning" testId="start-business-types-failed">
                  {t("personal.startBusiness.businessTypesLoadFailed")}
                </Notice>
              ) : (
                <div
                  className="personal-start-business-types"
                  role="listbox"
                  aria-label={t("personal.startBusiness.primaryTypeTitle")}
                >
                  {typesQuery.data!.map((type) => {
                    const selected = primaryBusinessTypeId === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        disabled={mutation.isPending}
                        data-testid={`start-business-type-${type.code}`}
                        className="personal-start-business-type"
                        onClick={() => selectPrimaryBusinessType(type.id)}
                      >
                        <span className="personal-start-business-type__name">{type.name}</span>
                        {type.description ? (
                          <span className="personal-start-business-type__detail">
                            {type.description}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section
              className="personal-start-business-card"
              aria-labelledby="start-business-form-heading"
            >
              <h2 id="start-business-form-heading" className="personal-start-business-card__heading">
                <ExitsCardTitleIcon
                  icon={Building2}
                  tone="blue"
                  data-testid="start-business-details-icon"
                />
                <span className="personal-start-business-card__heading-text">
                  {t("personal.startBusiness.formTitle")}
                </span>
              </h2>
              <div className="personal-start-business-fields">
                <div className="personal-start-business-field">
                  <Label htmlFor="start-business-display-name">
                    {t("personal.startBusiness.displayName")}
                  </Label>
                  <Input
                    ref={displayNameInputRef}
                    id="start-business-display-name"
                    data-testid="start-business-display-name"
                    value={displayName}
                    disabled={mutation.isPending}
                    placeholder={t("personal.startBusiness.displayNamePlaceholder")}
                    shape="auto"
                    size="md"
                    focusMotion="auto"
                    required
                    onChange={(event) => setDisplayName(event.target.value)}
                  />
                </div>
                <div className="personal-start-business-field">
                  <Label htmlFor="start-business-slug">{t("personal.startBusiness.slug")}</Label>
                  <Input
                    id="start-business-slug"
                    data-testid="start-business-slug"
                    value={slugPreview}
                    readOnly
                    aria-readonly="true"
                    disabled={mutation.isPending}
                    placeholder={t("personal.startBusiness.slugPlaceholder")}
                    shape="auto"
                    size="md"
                    tabIndex={-1}
                  />
                  <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                    {t("personal.startBusiness.slugHint")}
                  </p>
                </div>
              </div>
            </section>

            <section
              className="personal-start-business-card"
              aria-labelledby="start-business-contact-heading"
            >
              <h2 id="start-business-contact-heading" className="personal-start-business-card__heading">
                <ExitsCardTitleIcon
                  icon={MapPin}
                  tone="violet"
                  data-testid="start-business-contact-icon"
                />
                <span className="personal-start-business-card__heading-text">
                  {t("personal.startBusiness.contactTitle")}
                </span>
              </h2>
              <p className="personal-start-business-card__hint">
                {t("personal.startBusiness.contactHelper")}
              </p>
              <label className="flex items-center gap-2 text-[length:var(--exits-text-sm)]">
                <Checkbox
                  checked={useMyContactDetails}
                  disabled={mutation.isPending}
                  data-testid="start-business-use-my-contact"
                  onCheckedChange={(checked) => setUseMyContactDetails(checked === true)}
                />
                <span>{t("personal.startBusiness.useMyContactDetails")}</span>
              </label>
              <div className="personal-start-business-fields personal-start-business-fields--2">
                <StartBusinessField
                  id="start-business-contact-email"
                  label={t("personal.startBusiness.contactEmail")}
                  value={contactEmail}
                  disabled={mutation.isPending}
                  onChange={setContactEmail}
                  testId="start-business-contact-email"
                />
                <StartBusinessField
                  id="start-business-contact-phone"
                  label={t("personal.startBusiness.contactPhone")}
                  value={contactPhone}
                  disabled={mutation.isPending}
                  onChange={setContactPhone}
                  testId="start-business-contact-phone"
                />
                <StartBusinessField
                  id="start-business-address"
                  label={t("personal.startBusiness.addressLine1")}
                  value={addressLine1}
                  disabled={mutation.isPending}
                  onChange={setAddressLine1}
                  testId="start-business-address"
                />
                <StartBusinessField
                  id="start-business-city"
                  label={t("personal.startBusiness.city")}
                  value={city}
                  disabled={mutation.isPending}
                  onChange={setCity}
                  testId="start-business-city"
                />
                <StartBusinessField
                  id="start-business-region"
                  label={t("personal.startBusiness.region")}
                  value={region}
                  disabled={mutation.isPending}
                  onChange={setRegion}
                  testId="start-business-region"
                />
                <StartBusinessField
                  id="start-business-postal"
                  label={t("personal.startBusiness.postalCode")}
                  value={postalCode}
                  disabled={mutation.isPending}
                  onChange={setPostalCode}
                  testId="start-business-postal"
                />
                <StartBusinessField
                  id="start-business-country"
                  label={t("personal.startBusiness.country")}
                  value={countryCode}
                  disabled={mutation.isPending}
                  onChange={setCountryCode}
                  testId="start-business-country"
                />
              </div>
            </section>
          </div>

          <aside className="personal-start-business-aside">
            {planSummary}
            <div className="personal-start-business-actions">
              <Notice tone="info" testId="start-business-confirm-hint">
                <span className="inline-flex items-start gap-2">
                  <ClipboardList className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{t("personal.startBusiness.confirmHint")}</span>
                </span>
              </Notice>
              {formError ? (
                <Notice tone="danger" testId="start-business-form-error">
                  {formError}
                </Notice>
              ) : null}
              <Button
                type="button"
                tone="primary"
                variant="solid"
                shape="auto"
                size="md"
                className="w-full"
                disabled={mutation.isPending}
                data-testid="start-business-submit"
                onClick={() => {
                  setFormError(null);
                  mutation.mutate();
                }}
              >
                {mutation.isPending
                  ? t("personal.startBusiness.submitting")
                  : t("personal.startBusiness.confirmSubmit")}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function StartBusinessField({
  id,
  label,
  value,
  onChange,
  disabled,
  testId,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  testId: string;
}) {
  return (
    <div className="personal-start-business-field">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        data-testid={testId}
        value={value}
        disabled={disabled}
        shape="auto"
        size="md"
        focusMotion="auto"
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function billingCycleSummaryLabel(
  cycle: PlanBillingCycle,
  t: (key: MessageKey) => string,
): string {
  switch (cycle) {
    case "Quarterly":
      return t("personal.explore.billingQuarterly");
    case "SixMonths":
      return t("personal.explore.billingSixMonths");
    case "Annual":
      return t("personal.explore.billingAnnual");
    default:
      return t("personal.explore.billingMonthly");
  }
}
