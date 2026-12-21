import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Copy, FileDown, Info, Printer, Receipt } from "lucide-react";
import {
  getLinkedCustomerSaleReceipt,
  isExtendedHistoryRequiredError,
  type LinkedCustomerSaleReceipt,
} from "@/api/products/pos/pos-linked-customers-client";
import { PosApiError } from "@/api/products/pos/pos-http";
import type { OrganizationB2bPublicProfile } from "@/api/platform/organization-b2b-public-profile-client";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsCompactOrderSummary } from "@/components/exits/ExitsCompactOrderSummary";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingState } from "@/components/exits/LoadingState";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { PageHeader } from "@/components/exits/PageHeader";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { MerchantShopStoreSummary } from "@/features/customer-ordering/MerchantShopStoreSummary";
import { personalStoreDisplayName } from "@/features/customer-ordering/format-personal-store-label";
import { useLinkedMerchantShopContext } from "@/features/customer-ordering/useLinkedMerchantShopContext";
import { customerPurchaseSummaryFromLinkedReceipt } from "@/features/personal/linked-merchants/receipt-document/customer-purchase-summary-view";
import { DEFAULT_DOCUMENT_SETTINGS } from "@/features/personal/linked-merchants/receipt-document/document-settings";
import {
  exportBusinessDocumentPdf,
  printBusinessDocument,
} from "@/features/personal/linked-merchants/receipt-document/print-business-document";
import {
  getOrganizationDocumentPublicIdentity,
  resolveCustomerSellerIdentityParts,
} from "@/features/personal/linked-merchants/receipt-document/resolve-customer-seller-identity";
import { CustomerPurchaseSummaryDocument } from "@/features/personal/linked-merchants/receipt-document/CustomerPurchaseSummaryDocument";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { CARD_TITLE_ICON_SECTION_TONE } from "@/design-system/locks/card-title-icon-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/personal/linked-merchants/linked-merchant-receipt.css";

type ReceiptState =
  | { kind: "loading" }
  | { kind: "offline" }
  | { kind: "forbidden"; detail: string }
  | { kind: "notFound"; detail: string }
  | { kind: "entitlement"; detail: string }
  | { kind: "error"; detail: string }
  | {
      kind: "ready";
      receipt: LinkedCustomerSaleReceipt;
      publicProfile: OrganizationB2bPublicProfile | null;
    };

export function LinkedMerchantReceiptPage() {
  const { t } = useI18n();
  const toast = useExitsToast();
  const online = useBrowserOnline();
  const {
    organizationId = "",
    businessCustomerId = "",
    saleId = "",
  } = useParams<{
    organizationId: string;
    businessCustomerId: string;
    saleId: string;
  }>();
  const [state, setState] = useState<ReceiptState>({ kind: "loading" });
  const merchantContextQuery = useLinkedMerchantShopContext(
    organizationId,
    Boolean(organizationId),
  );

  const backHref = `/personal/linked-merchants/${organizationId}/${businessCustomerId}`;
  const pageShell =
    "personal-page personal-commerce-page linked-merchant-receipt-page exits-page flex min-w-0 flex-col";
  const infoCopy = t("personal.merchantReceipt.lede");

  const headerActions = useMemo(
    () => (
      <ExitsTooltip content={infoCopy} placement="bottom">
        <Button
          type="button"
          size="icon"
          shape="pill"
          variant="ghost"
          tone="neutral"
          aria-label={infoCopy}
          data-testid="merchant-receipt-info"
        >
          <Info className="size-[1.125rem]" aria-hidden />
        </Button>
      </ExitsTooltip>
    ),
    [infoCopy],
  );

  useEffect(() => {
    async function load() {
      if (!organizationId || !businessCustomerId || !saleId) {
        setState({ kind: "notFound", detail: t("personal.merchantReceipt.missing") });
        return;
      }
      if (!online) {
        setState({ kind: "offline" });
        return;
      }

      setState({ kind: "loading" });
      try {
        const receipt = await getLinkedCustomerSaleReceipt(
          organizationId,
          businessCustomerId,
          saleId,
        );
        const publicProfile = await getOrganizationDocumentPublicIdentity(organizationId);
        setState({ kind: "ready", receipt, publicProfile });
      } catch (err) {
        if (isExtendedHistoryRequiredError(err)) {
          setState({
            kind: "entitlement",
            detail: t("personal.merchantStatement.historyLocked"),
          });
          return;
        }
        if (err instanceof PosApiError) {
          if (err.status === 403) {
            setState({ kind: "forbidden", detail: err.message });
            return;
          }
          if (err.status === 404) {
            setState({ kind: "notFound", detail: err.message });
            return;
          }
        }
        setState({
          kind: "error",
          detail: err instanceof Error ? err.message : t("personal.merchantReceipt.loadFailed"),
        });
      }
    }

    void load();
  }, [businessCustomerId, online, organizationId, saleId, t]);

  function receiptPageHeader(title: string) {
    return (
      <PageHeader
        title={title}
        variant="compact"
        contextual
        backTo={backHref}
        backLabel={t("personal.merchantReceipt.backToStatement")}
        backTestId="page-header-back-merchant-receipt"
        actions={headerActions}
      />
    );
  }

  if (state.kind === "loading") {
    return <LoadingState label={t("loading.label")} />;
  }

  if (state.kind === "offline") {
    return (
      <ErrorState
        title={t("offline.internetRequiredTitle")}
        detail={t("offline.requiredHistory")}
      />
    );
  }

  if (state.kind === "forbidden") {
    return (
      <ErrorState
        title={t("personal.merchantStatement.deniedTitle")}
        detail={state.detail || t("personal.merchantStatement.denied")}
      />
    );
  }

  if (state.kind === "notFound") {
    return (
      <ErrorState
        title={t("personal.merchantReceipt.missingTitle")}
        detail={state.detail || t("personal.merchantReceipt.missing")}
      />
    );
  }

  if (state.kind === "entitlement") {
    return (
      <div className={pageShell} data-testid="linked-merchant-receipt-page">
        {receiptPageHeader(t("personal.merchantReceipt.missingTitle"))}
        <ErrorState
          title={t("personal.merchantStatement.historyLockedTitle")}
          detail={state.detail}
        />
        <Button asChild variant="outline" tone="primary" className="w-fit">
          <Link to="/personal/rewards">{t("personal.merchantStatement.historyUnlock")}</Link>
        </Button>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className={pageShell} data-testid="linked-merchant-receipt-page">
        {receiptPageHeader(t("personal.merchantReceipt.errorTitle"))}
        <ErrorState title={t("personal.merchantReceipt.errorTitle")} detail={state.detail} />
      </div>
    );
  }

  const { receipt, publicProfile } = state;
  const view = customerPurchaseSummaryFromLinkedReceipt(receipt);
  const { identity, headerVisibility } = resolveCustomerSellerIdentityParts({
    sellerDocumentIdentity: receipt.sellerDocumentIdentity,
    merchantDisplayName:
      receipt.merchantDisplayName ||
      merchantContextQuery.data?.organizationDisplayName ||
      null,
    branchDisplayName: receipt.branchDisplayName,
    publicProfile,
  });

  const storeName =
    personalStoreDisplayName(
      receipt.merchantDisplayName ||
        merchantContextQuery.data?.organizationDisplayName ||
        identity.businessName,
    ) || t("personal.merchantReceipt.store");
  const branchName = receipt.branchDisplayName?.trim() || identity.branchName?.trim() || null;

  const customerDocumentSettings = {
    ...DEFAULT_DOCUMENT_SETTINGS,
    sales: {
      ...DEFAULT_DOCUMENT_SETTINGS.sales,
      showCashier: false,
      showSku: false,
      showCustomerName: Boolean(view.customerDisplayName),
    },
    footer: {
      ...DEFAULT_DOCUMENT_SETTINGS.footer,
      showDocumentDisclaimer: true,
    },
    header: {
      ...DEFAULT_DOCUMENT_SETTINGS.header,
      showLogo: headerVisibility.showLogo,
      showBusinessAddress: headerVisibility.showBusinessAddress,
      showBusinessPhone: headerVisibility.showBusinessPhone,
      showBusinessEmail: headerVisibility.showBusinessEmail,
      showBranchName: headerVisibility.showBranchName,
      showBranchAddress: headerVisibility.showBranchAddress,
    },
  };

  const productCountLabel =
    view.lines.length === 1
      ? t("personal.merchantReceipt.productCountOne")
      : t("personal.merchantReceipt.productCountOther").replace(
          "{count}",
          String(view.lines.length),
        );

  const extraFinanceRows = [
    view.discountTotal > 0
      ? {
          id: "discount",
          label: t("personal.merchantReceipt.discount"),
          amount: view.discountTotal,
          testId: "linked-merchant-receipt-discount",
        }
      : null,
    view.taxAmount > 0
      ? {
          id: "tax",
          label: t("personal.merchantReceipt.tax"),
          amount: view.taxAmount,
          testId: "linked-merchant-receipt-tax",
        }
      : null,
    view.amountTendered != null
      ? {
          id: "paid",
          label: t("personal.merchantReceipt.amountPaid"),
          amount: view.amountTendered,
          testId: "linked-merchant-receipt-paid",
        }
      : null,
    view.changeAmount != null && view.changeAmount > 0
      ? {
          id: "change",
          label: t("personal.merchantReceipt.change"),
          amount: view.changeAmount,
          testId: "linked-merchant-receipt-change",
        }
      : null,
    view.utangBalance != null
      ? {
          id: "utang",
          label: t("personal.merchantReceipt.utangBalance"),
          amount: view.utangBalance,
          testId: "linked-merchant-receipt-utang",
        }
      : null,
  ].filter(Boolean) as Array<{
    id: string;
    label: string;
    amount: number;
    testId: string;
  }>;

  async function copyTransactionNumber() {
    try {
      await navigator.clipboard.writeText(view.saleNumber);
      toast.success(
        t("personal.merchantReceipt.transactionCopied"),
        t("personal.merchantReceipt.transactionCopiedDetail"),
      );
    } catch {
      /* clipboard may be denied */
    }
  }

  return (
    <div className={pageShell} data-testid="linked-merchant-receipt-page">
      <PageHeader
        title={t("personal.merchantReceipt.title")}
        variant="compact"
        contextual
        backTo={backHref}
        backLabel={t("personal.merchantReceipt.backToStatement")}
        backTestId="page-header-back-merchant-receipt"
        actions={headerActions}
      />

      <PersonalTopBarExtension data-testid="merchant-receipt-store-extension">
        <div className="linked-merchant-receipt-store-extension">
          <MerchantShopStoreSummary
            storeName={storeName}
            branchName={branchName}
            data-testid="merchant-receipt-store-summary"
          />
          <Badge
            tone="success"
            appearance="soft"
            size="xs"
            data-testid="merchant-receipt-status-badge"
          >
            {view.status}
          </Badge>
        </div>
      </PersonalTopBarExtension>

      <div className="linked-merchant-receipt-app" data-testid="linked-merchant-receipt-app">
        <div
          className="linked-merchant-receipt-actions print:hidden"
          data-testid="linked-merchant-receipt-actions"
        >
          <Button
            type="button"
            variant="outline"
            tone="primary"
            className="gap-2"
            data-testid="linked-merchant-receipt-print"
            onClick={() => printBusinessDocument()}
          >
            <Printer className="size-4 shrink-0" aria-hidden />
            {t("summary.print")}
          </Button>
          <Button
            type="button"
            variant="outline"
            tone="primary"
            className="gap-2"
            data-testid="linked-merchant-receipt-pdf"
            onClick={() => exportBusinessDocumentPdf()}
          >
            <FileDown className="size-4 shrink-0" aria-hidden />
            {t("summary.exportPdf")}
          </Button>
        </div>

        <section
          className="linked-merchant-receipt-section"
          data-testid="linked-merchant-receipt-details"
        >
          <h2 className="linked-merchant-receipt-section__heading exits-card-title">
            <ExitsCardTitleIcon
              icon={Receipt}
              tone={CARD_TITLE_ICON_SECTION_TONE.orderStatus}
            />
            <span>{t("personal.merchantReceipt.detailsTitle")}</span>
          </h2>

          <div className="linked-merchant-receipt-txn">
            <p
              className="linked-merchant-receipt-txn__value"
              data-testid="linked-merchant-receipt-txn-number"
            >
              {view.saleNumber}
            </p>
            <ExitsTooltip content={t("personal.merchantReceipt.copyTransaction")} placement="top">
              <Button
                type="button"
                size="icon"
                shape="pill"
                variant="ghost"
                tone="neutral"
                aria-label={t("personal.merchantReceipt.copyTransaction")}
                data-testid="linked-merchant-receipt-copy-txn"
                onClick={() => void copyTransactionNumber()}
              >
                <Copy className="size-4" strokeWidth={2.25} aria-hidden />
              </Button>
            </ExitsTooltip>
          </div>

          <dl className="linked-merchant-receipt-facts">
            <div className="linked-merchant-receipt-facts__row">
              <dt>{t("personal.merchantReceipt.dateTime")}</dt>
              <dd>{new Date(view.recordedAtUtc).toLocaleString()}</dd>
            </div>
            {view.customerDisplayName ? (
              <div className="linked-merchant-receipt-facts__row">
                <dt>{t("personal.merchantReceipt.customer")}</dt>
                <dd>{view.customerDisplayName}</dd>
              </div>
            ) : null}
            <div className="linked-merchant-receipt-facts__row">
              <dt>{t("personal.merchantReceipt.paymentMethod")}</dt>
              <dd>{view.paymentLabel}</dd>
            </div>
          </dl>
        </section>

        <section
          className="linked-merchant-receipt-section"
          data-testid="linked-merchant-receipt-items"
        >
          <ExitsCompactOrderSummary
            title={t("personal.merchantReceipt.productsTitle")}
            productCountLabel={productCountLabel}
            lines={view.lines.map((line) => ({
              id: String(line.lineNumber),
              quantity: line.quantity,
              name: line.name,
              unit: line.unitOfMeasure,
              amount: line.lineTotal,
              meta: (
                <span>
                  {t("personal.merchantReceipt.unitPrice")}{" "}
                  <MoneyDisplay amount={line.unitPrice} variant="inline" />
                </span>
              ),
            }))}
            subtotalLabel={t("orders.subtotal")}
            subtotal={view.subtotal}
            extraFinanceRows={extraFinanceRows}
            totalLabel={t("orders.total")}
            total={view.total}
            showTotal
            data-testid="linked-merchant-receipt-summary"
          />
        </section>

        <Alert
          tone="info"
          appearance="soft"
          className="print:hidden"
          data-testid="linked-merchant-receipt-notice"
        >
          <AlertTitle>{t("personal.merchantReceipt.disclaimerTitle")}</AlertTitle>
          <AlertDescription>
            {t("personal.merchantReceipt.disclaimerBody")}
          </AlertDescription>
        </Alert>
      </div>

      {/* Print / PDF — off-screen host; same BusinessDocument as before */}
      <div
        className="exits-bizdoc-print-host linked-merchant-receipt-document"
        aria-hidden
        data-testid="linked-merchant-receipt-document"
      >
        <CustomerPurchaseSummaryDocument
          view={view}
          settings={customerDocumentSettings}
          identity={identity}
          headerVisibility={headerVisibility}
          audience="Customer"
          preview
        />
      </div>
    </div>
  );
}
