import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, Plus, RotateCcw, X } from "lucide-react";
import {
  canInviteOrganizationStaff,
  canManageBranchFulfillment,
  canUseWarehouseBranches,
} from "@/access/pos-capabilities";
import { createOrganizationBranch } from "@/api/platform/organization-branches-client";
import { getOrganizationFulfillmentSettings } from "@/api/pos/pos-connected-suppliers-client";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/exits/PageHeader";
import { Notice } from "@/components/exits/Notice";
import { suggestBranchCode } from "@/features/branches/branch-code";
import { CountrySelect } from "@/platform/geography";
import {
  BRANCH_DEFAULT_COUNTRY_CODE,
  BRANCH_DEFAULT_TIME_ZONE,
} from "@/features/branches/branch-defaults";
import {
  type OrganizationBranchType,
} from "@/features/branches/branch-type";
import { organizationOfferDeliveryQueryKey } from "@/features/branches/offer-delivery-queries";
import { useI18n } from "@/i18n/I18nProvider";
import { usePosWorkspaceScope } from "@/workspace/use-pos-workspace-scope";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

function resolveInitialBranchType(
  typeParam: string | null,
  warehouseAllowed: boolean,
): OrganizationBranchType {
  const normalized = (typeParam ?? "").trim().toLowerCase();
  if (normalized === "warehouse") {
    return warehouseAllowed ? "Warehouse" : "Retail";
  }
  return "Retail";
}

export function BranchCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { boundWorkspace, sessionGrant, refreshWorkspaces } = useWorkspace();
  const workspace = usePosWorkspaceScope();
  const canManage = canManageBranchFulfillment(sessionGrant);
  const canCreate = canInviteOrganizationStaff(sessionGrant);
  const warehouseAllowed = canUseWarehouseBranches(sessionGrant);
  const organizationId = boundWorkspace?.organizationId ?? null;
  const typeParam = searchParams.get("type");

  const defaultsQuery = useQuery({
    queryKey: organizationOfferDeliveryQueryKey(organizationId),
    enabled: Boolean(workspace && organizationId && canCreate),
    queryFn: ({ signal }) => getOrganizationFulfillmentSettings(workspace!, signal),
  });

  const initialType = useMemo(
    () => resolveInitialBranchType(typeParam, warehouseAllowed),
    [typeParam, warehouseAllowed],
  );

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [codeTouched, setCodeTouched] = useState(false);
  const [branchType, setBranchType] = useState<OrganizationBranchType>(initialType);
  const [contactPhone, setContactPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setBranchType(resolveInitialBranchType(typeParam, warehouseAllowed));
  }, [typeParam, warehouseAllowed]);

  useEffect(() => {
    if (!codeTouched) {
      setCode(suggestBranchCode(name));
    }
  }, [name, codeTouched]);

  function resetForm() {
    setName("");
    setCode("");
    setCodeTouched(false);
    setBranchType(resolveInitialBranchType(typeParam, warehouseAllowed));
    setContactPhone("");
    setAddressLine1("");
    setAddressLine2("");
    setCity("");
    setRegion("");
    setPostalCode("");
    setFormError(null);
  }

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!organizationId) {
        throw new Error(t("branches.create.failed"));
      }
      const trimmedName = name.trim();
      const trimmedCode = code.trim().toUpperCase();
      if (!trimmedName) {
        throw new Error(t("branches.nameRequired"));
      }
      if (!trimmedCode) {
        throw new Error(t("branches.create.codeRequired"));
      }
      const result = await createOrganizationBranch(organizationId, {
        name: trimmedName,
        code: trimmedCode,
        branchType,
        contactPhone: contactPhone.trim() || null,
        addressLine1: addressLine1.trim() || null,
        addressLine2: addressLine2.trim() || null,
        city: city.trim() || null,
        region: region.trim() || null,
        postalCode: postalCode.trim() || null,
        countryCode: BRANCH_DEFAULT_COUNTRY_CODE,
        timeZoneId: BRANCH_DEFAULT_TIME_ZONE,
        pickupEnabled: defaultsQuery.data?.defaultPickupEnabled === true,
        // Delivery requires map coordinates; enable later on the branch fulfillment page.
        deliveryEnabled: false,
        customerOrderingEnabled: defaultsQuery.data?.defaultOnlineOrdersEnabled === true,
      });
      if (!result.ok) {
        const codeHint = (result.errorCode ?? "").toLowerCase();
        if (codeHint.includes("code_conflict") || result.status === 409) {
          throw new Error(t("branches.create.codeConflict"));
        }
        if (codeHint.includes("capacity_exceeded")) {
          throw new Error(t("branches.create.capacityExceeded"));
        }
        if (codeHint.includes("warehouse_entitlement")) {
          throw new Error(t("branches.create.warehouseEntitlement"));
        }
        if (codeHint.includes("delivery_location_required")) {
          throw new Error(t("branches.create.deliveryRequiresCoordinates"));
        }
        throw new Error(result.body?.detail ?? t("branches.create.failed"));
      }
      return result.value;
    },
    onSuccess: async (branch) => {
      // Operations / transfers / workspace chooser read `workspaces` from WorkspaceProvider.
      // Without a refresh, the new branch stays invisible until a full browser reload.
      await refreshWorkspaces({ force: true });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["branch-management-summary"] }),
        queryClient.invalidateQueries({ queryKey: ["branch-capacity"] }),
        queryClient.invalidateQueries({ queryKey: ["branch-fulfillment-list"] }),
        queryClient.invalidateQueries({ queryKey: ["branch-fulfillment-detail"] }),
        queryClient.invalidateQueries({ queryKey: ["shell", "needs-attention"] }),
      ]);
      navigate(`/org/branches/${branch.id}`, { replace: true });
    },
    onError: (error) => {
      setFormError(error instanceof Error ? error.message : t("branches.create.failed"));
    },
  });

  const pageTitle =
    branchType === "Warehouse"
      ? t("branches.create.title.warehouse")
      : t("branches.create.title.retail");
  const detailsTitle =
    branchType === "Warehouse"
      ? t("branches.create.details.warehouse")
      : t("branches.create.details.retail");
  const submitLabel =
    branchType === "Warehouse"
      ? t("branches.create.submit.warehouse")
      : t("branches.create.submit.retail");

  if (!canManage || !canCreate) {
    return (
      <div
        className="branch-mgmt-page exits-page flex min-w-0 flex-col gap-3"
        data-testid="branch-create-denied"
      >
        <PageHeader
          title={pageTitle}
          description={t("branches.mgmt.denied")}
          backTo="/org/branches"
          backLabel={t("branches.backList")}
          backTestId="page-header-back-branches"
        />
      </div>
    );
  }

  return (
    <div
      className="branch-mgmt-page branch-create-page exits-page flex min-w-0 flex-col gap-3"
      data-testid="branch-create-page"
      data-branch-type={branchType}
    >
      <PageHeader
        title={pageTitle}
        description={t("branches.create.lede")}
        backTo="/org/branches"
        backLabel={t("branches.backList")}
        backTestId="page-header-back-branches"
      />

      {branchType === "Retail" ? (
        <Notice tone="info" testId="branch-create-delivery-coordinates-hint">
          {t("branches.create.deliveryRequiresCoordinates")}
        </Notice>
      ) : null}

      <form
        className="branch-create-form flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setFormError(null);
          createMutation.mutate();
        }}
      >
        <section
          className="catalog-form-section exits-animate-panel gap-3"
          data-testid="branch-create-details"
        >
          <h2 className="catalog-form-section__title exits-type-section-title">
            {detailsTitle}
          </h2>
          <div className="catalog-form-section__grid">
            <label className="exits-type-label flex flex-col gap-1.5">
              {branchType === "Warehouse"
                ? t("branches.create.name.warehouse")
                : t("branches.create.name")}
              <input
                className="exits-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="branch-create-name"
                required
              />
            </label>
            <label className="exits-type-label flex flex-col gap-1.5">
              {branchType === "Warehouse"
                ? t("branches.create.code.warehouse")
                : t("branches.create.code")}
              <input
                className="exits-input uppercase"
                value={code}
                onChange={(e) => {
                  setCodeTouched(true);
                  setCode(e.target.value.toUpperCase());
                }}
                data-testid="branch-create-code"
                required
              />
            </label>
            <fieldset className="exits-type-label flex flex-col gap-1.5" data-testid="branch-create-type">
              <legend className="px-0">{t("branches.type")}</legend>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t("branches.type")}>
                <Button
                  type="button"
                  variant={branchType === "Retail" ? "default" : "secondary"}
                  onClick={() => setBranchType("Retail")}
                  data-testid="branch-create-type-retail"
                >
                  {t("branches.type.retail")}
                </Button>
                {warehouseAllowed ? (
                  <Button
                    type="button"
                    variant={branchType === "Warehouse" ? "default" : "secondary"}
                    onClick={() => setBranchType("Warehouse")}
                    data-testid="branch-create-type-warehouse"
                  >
                    {t("branches.type.warehouse")}
                  </Button>
                ) : null}
              </div>
              {warehouseAllowed ? (
                <span className="branch-create-field-helper">
                  {branchType === "Warehouse"
                    ? t("branches.type.warehouseHelp")
                    : t("branches.type.retailHelp")}
                </span>
              ) : (
                <p
                  className="branch-create-entitlement m-0"
                  data-testid="branch-create-warehouse-locked"
                >
                  <LockKeyhole className="size-3.5 shrink-0" aria-hidden />
                  <span>{t("branches.type.warehouseLocked")}</span>
                </p>
              )}
            </fieldset>
            <label className="exits-type-label flex flex-col gap-1.5">
              {t("branches.timeZone")}
              <input
                className="exits-input"
                value={BRANCH_DEFAULT_TIME_ZONE}
                readOnly
                aria-readonly="true"
                data-testid="branch-create-timezone"
              />
            </label>
            <label className="catalog-form-field--full exits-type-label flex flex-col gap-1.5">
              {t("branches.contactPhone")}
              <input
                className="exits-input"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                data-testid="branch-create-phone"
              />
            </label>
          </div>
        </section>

        <section
          className="catalog-form-section exits-animate-panel gap-3"
          data-testid="branch-create-address"
        >
          <h2 className="catalog-form-section__title exits-type-section-title">
            {t("branches.addressTitle")}
          </h2>
          <div className="catalog-form-section__grid">
            <label className="catalog-form-field--full exits-type-label flex flex-col gap-1.5">
              {t("branches.addressLine1")}
              <input
                className="exits-input"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                data-testid="branch-create-address1"
              />
            </label>
            <label className="catalog-form-field--full exits-type-label flex flex-col gap-1.5">
              {t("branches.addressLine2")}
              <input
                className="exits-input"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                data-testid="branch-create-address2"
              />
            </label>
            <label className="exits-type-label flex flex-col gap-1.5">
              {t("branches.city")}
              <input
                className="exits-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                data-testid="branch-create-city"
              />
            </label>
            <label className="exits-type-label flex flex-col gap-1.5">
              {t("branches.region")}
              <input
                className="exits-input"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                data-testid="branch-create-region"
              />
            </label>
            <label className="exits-type-label flex flex-col gap-1.5">
              {t("branches.postalCode")}
              <input
                className="exits-input"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                data-testid="branch-create-postal"
              />
            </label>
            <label className="exits-type-label flex flex-col gap-1.5">
              {t("branches.countryCode")}
              <CountrySelect
                value={BRANCH_DEFAULT_COUNTRY_CODE}
                disabled
                testId="branch-create-country"
                onChange={() => undefined}
              />
            </label>
          </div>
        </section>

        {formError ? (
          <Notice tone="danger" testId="branch-create-error">{formError}</Notice>
        ) : null}

        <div className="branch-create-actions gap-3">
          <Button
            type="submit"
            disabled={createMutation.isPending}
            data-testid="branch-create-submit"
          >
            <Plus className="size-4 shrink-0" aria-hidden />
            {createMutation.isPending ? t("branches.create.creating") : submitLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            data-testid="branch-create-cancel"
            onClick={() => navigate("/org/branches")}
          >
            <X className="size-4 shrink-0" aria-hidden />
            {t("branches.cancel")}
          </Button>
          <Button
            type="button"
            variant="outline"
            data-testid="branch-create-reset"
            disabled={createMutation.isPending}
            onClick={resetForm}
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden />
            {t("branches.create.reset")}
          </Button>
        </div>
      </form>
    </div>
  );
}
