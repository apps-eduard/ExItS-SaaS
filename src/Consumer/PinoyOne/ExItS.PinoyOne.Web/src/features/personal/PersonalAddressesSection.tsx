import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deletePersonalAddress,
  savePersonalAddress,
  setPersonalAddressPrimary,
  type PersonalAddressDto,
  type PersonalProfileDto,
  type SavePersonalAddressRequest,
} from "@/api/platform/start-business-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import { ConfirmActionDialog } from "@/components/exits/ConfirmActionDialog";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { ExitsRecordMoreActions, type ExitsRecordMoreAction } from "@/components/exits/ExitsRecordMoreActions";
import { StatusChip } from "@/components/exits/StatusChip";
import { Notice } from "@/components/exits/Notice";
import { Button } from "@/components/shadcn/button";
import { useI18n } from "@/i18n/I18nProvider";
import { AddressForm, emptySharedAddress, type SharedAddressValue } from "@/platform/geography";
import "@/features/personal/personal-profile.css";

type EditorState = {
  id: string | null;
  draft: SharedAddressValue;
};

function draftFromAddress(address: PersonalAddressDto): SharedAddressValue {
  return {
    addressType: address.addressType,
    countryCode: address.countryCode ?? "",
    countryName: address.country ?? "",
    administrativeAreaCode: "",
    administrativeAreaName: address.provinceState ?? "",
    cityCode: "",
    cityName: address.cityMunicipality ?? "",
    barangay: address.barangay ?? "",
    addressLine1: address.addressLine1 ?? "",
    addressLine2: address.addressLine2 ?? "",
    postalCode: address.postalCode ?? "",
    isPrimary: address.isPrimary,
  };
}

function formatLocality(address: PersonalAddressDto): string {
  return [address.barangay, address.cityMunicipality, address.provinceState, address.postalCode]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
}

export function PersonalAddressesSection({
  profile,
  readOnly = false,
  hideAdd = false,
  primaryOnly = false,
  addSignal = 0,
}: {
  profile: PersonalProfileDto;
  readOnly?: boolean;
  /** When true, Add is rendered by the parent section heading. */
  hideAdd?: boolean;
  /** My Profile overview — only addresses marked primary (no non-primary fallback). */
  primaryOnly?: boolean;
  /** Increment from parent heading Add to open the create sheet. */
  addSignal?: number;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const addresses = profile.addresses ?? [];
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (addSignal > 0 && !readOnly) {
      setEditor({ id: null, draft: emptySharedAddress((profile.addresses ?? []).length === 0) });
    }
  }, [addSignal, readOnly, profile.addresses]);

  const saveMutation = useMutation({
    mutationFn: (input: { id: string | null; body: SavePersonalAddressRequest }) =>
      savePersonalAddress(input.body, input.id ?? undefined),
    onSuccess: (data) => {
      queryClient.setQueryData(["personal", "profile"], data);
      setEditor(null);
      setError(null);
    },
    onError: (caught) => setError(messageFrom(caught, t("personal.profile.saveFailed"))),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePersonalAddress(id),
    onSuccess: (data) => {
      queryClient.setQueryData(["personal", "profile"], data);
      setPendingDeleteId(null);
      setError(null);
    },
    onError: (caught) => setError(messageFrom(caught, t("personal.profile.saveFailed"))),
  });

  const primaryMutation = useMutation({
    mutationFn: (id: string) => setPersonalAddressPrimary(id),
    onSuccess: (data) => {
      queryClient.setQueryData(["personal", "profile"], data);
      setError(null);
    },
    onError: (caught) => setError(messageFrom(caught, t("personal.profile.saveFailed"))),
  });

  function openAdd() {
    setEditor({ id: null, draft: emptySharedAddress(addresses.length === 0) });
  }

  function save() {
    if (!editor || saveMutation.isPending) {
      return;
    }
    const draft = editor.draft;
    saveMutation.mutate({
      id: editor.id,
      body: {
        addressType: draft.addressType,
        country: draft.countryName || draft.countryCode,
        addressLine1: draft.addressLine1,
        addressLine2: draft.addressLine2 || null,
        barangay: draft.barangay || null,
        cityMunicipality: draft.cityName,
        provinceState: draft.administrativeAreaName,
        postalCode: draft.postalCode || null,
        isPrimary: draft.isPrimary,
      },
    });
  }

  const visibleAddresses = primaryOnly
    ? addresses.filter((address) => address.isPrimary)
    : addresses;

  return (
    <div className="personal-address-list personal-profile-field--wide" data-testid="personal-address-list">
      {error && !editor ? <Notice tone="danger">{error}</Notice> : null}
      {visibleAddresses.length === 0 ? (
        <p className="m-0 text-[length:var(--exits-text-sm)]">{t("personal.profile.noAddresses")}</p>
      ) : null}

      <div className="personal-address-grid">
        {visibleAddresses.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            readOnly={readOnly}
            pendingPrimary={primaryMutation.isPending}
            pendingDelete={deleteMutation.isPending}
            onEdit={() => setEditor({ id: address.id, draft: draftFromAddress(address) })}
            onSetPrimary={() => primaryMutation.mutate(address.id)}
            onDelete={() => setPendingDeleteId(address.id)}
          />
        ))}
      </div>

      {readOnly || hideAdd ? null : (
        <Button
          type="button"
          variant="solid"
          tone="primary"
          size="md"
          shape="auto"
          className="personal-address-add"
          data-testid="personal-address-add"
          onClick={openAdd}
        >
          <Plus className="size-4 shrink-0" aria-hidden="true" />
          {t("personal.profile.addAddress")}
        </Button>
      )}

      <ExitsFormSheet
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open && !saveMutation.isPending) setEditor(null);
        }}
        title={editor?.id ? t("personal.profile.editAddressTitle") : t("personal.profile.addAddress")}
        closeLabel={t("personal.profile.cancelAddress")}
        testId="personal-address-dialog"
        panelId="personal-address-dialog-panel"
        formTestId="personal-address-form"
        className="personal-address-dialog personal-address-dialog--premium"
        presentation="sheet-mobile-dialog-desktop"
        dismissible={!saveMutation.isPending}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        footer={
          <>
            <Button
              type="button"
              variant="solid"
              tone="danger"
              size="md"
              shape="auto"
              className="personal-address-dialog__footer-btn"
              disabled={saveMutation.isPending}
              onClick={() => setEditor(null)}
            >
              {t("personal.profile.cancelAddress")}
            </Button>
            <Button
              type="submit"
              variant="solid"
              tone="primary"
              size="md"
              shape="auto"
              className="personal-address-dialog__footer-btn"
              disabled={saveMutation.isPending}
              data-testid="personal-address-save"
            >
              {editor?.id ? <SavePenIcon className="size-4 shrink-0" /> : <SavePlusIcon className="size-4 shrink-0" />}
              {t("personal.profile.saveAddress")}
            </Button>
          </>
        }
      >
        {editor ? (
          <div className="personal-address-dialog__content">
            <div className="personal-address-dialog__intro" aria-hidden>
              <ExitsCardTitleIcon
                icon={editor.id ? Pencil : Plus}
                tone="orange"
                data-testid={editor.id ? "personal-address-dialog-edit-icon" : "personal-address-dialog-add-icon"}
              />
            </div>
            {error ? <Notice tone="danger">{error}</Notice> : null}
            <AddressForm
              value={editor.draft}
              onChange={(draft) => setEditor((current) => (current ? { ...current, draft } : current))}
              showAddressType
              showPrimary
              allowMultiple
              requireAddress={false}
              lockedFields
              testIdPrefix="personal-address"
            />
          </div>
        ) : null}
      </ExitsFormSheet>

      <ConfirmActionDialog
        open={pendingDeleteId !== null}
        variant="danger"
        title={t("personal.profile.deleteAddressTitle")}
        description={t("personal.profile.deleteAddressDetail")}
        confirmLabel={t("personal.profile.deleteAddress")}
        cancelLabel={t("personal.profile.cancelAddress")}
        pending={deleteMutation.isPending}
        testId="personal-address-delete-confirm"
        onCancel={() => {
          if (!deleteMutation.isPending) {
            setPendingDeleteId(null);
          }
        }}
        onConfirm={() => {
          if (pendingDeleteId && !deleteMutation.isPending) {
            deleteMutation.mutate(pendingDeleteId);
          }
        }}
      />
    </div>
  );
}

function AddressCard({
  address,
  readOnly,
  pendingPrimary,
  pendingDelete,
  onEdit,
  onSetPrimary,
  onDelete,
}: {
  address: PersonalAddressDto;
  readOnly: boolean;
  pendingPrimary: boolean;
  pendingDelete: boolean;
  onEdit: () => void;
  onSetPrimary: () => void;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  const typeLabel = t(
    address.addressType === "Office"
      ? "personal.profile.typeOffice"
      : address.addressType === "Other"
        ? "personal.profile.typeOther"
        : "personal.profile.typeHome",
  );
  const locality = formatLocality(address);
  const line2 = address.addressLine2?.trim();

  const actions = useMemo<ReadonlyArray<ExitsRecordMoreAction>>(() => {
    const rows: ExitsRecordMoreAction[] = [
      {
        id: "edit",
        title: t("personal.profile.editAddress"),
        Icon: Pencil,
        tone: "blue",
        testId: `personal-address-${address.id}-edit`,
        onSelect: onEdit,
      },
    ];
    if (!address.isPrimary) {
      rows.push({
        id: "primary",
        title: t("personal.profile.setPrimary"),
        Icon: Star,
        tone: "teal",
        testId: `personal-address-${address.id}-primary`,
        disabled: pendingPrimary,
        onSelect: onSetPrimary,
      });
    }
    rows.push({
      id: "delete",
      title: t("personal.profile.deleteAddress"),
      Icon: Trash2,
      tone: "danger",
      destructive: true,
      separatorBefore: true,
      testId: `personal-address-${address.id}-delete`,
      disabled: pendingDelete,
      onSelect: onDelete,
    });
    return rows;
  }, [address.id, address.isPrimary, onDelete, onEdit, onSetPrimary, pendingDelete, pendingPrimary, t]);

  return (
    <article
      className="personal-address-card"
      data-testid={`personal-address-${address.id}`}
      data-primary={address.isPrimary ? "true" : "false"}
    >
      <div className="personal-address-card__head">
        <div className="personal-address-card__title-row">
          <p className="personal-address-card__type">{typeLabel}</p>
          {address.isPrimary ? (
            <StatusChip
              tone="primary"
              appearance="soft"
              shape="soft"
              data-testid="personal-address-primary-badge"
            >
              {t("personal.profile.primaryBadge")}
            </StatusChip>
          ) : null}
        </div>
        {readOnly ? null : (
          <ExitsRecordMoreActions
            title={t("personal.profile.addressOptions")}
            subtitle={typeLabel}
            moreLabel={t("personal.profile.addressOptions")}
            closeLabel={t("personal.profile.cancelAddress")}
            actions={actions}
            data-testid={`personal-address-${address.id}-more`}
          />
        )}
      </div>
      <div className="personal-address-card__body">
        {address.addressLine1?.trim() ? (
          <p className="personal-address-card__line">{address.addressLine1.trim()}</p>
        ) : null}
        {line2 ? <p className="personal-address-card__line">{line2}</p> : null}
        {locality ? <p className="personal-address-card__line">{locality}</p> : null}
        {address.country?.trim() ? (
          <p className="personal-address-card__meta">
            {t("personal.profile.country")}: {address.country.trim()}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function SavePlusIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V12" />
      <path d="M16 13H8a1 1 0 0 0-1 1v7" />
      <path d="M19 22v-6" />
      <path d="M22 19h-6" />
      <path d="M7 3v4a1 1 0 0 0 1 1h7" />
    </svg>
  );
}

function SavePenIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M13.33 13H8a1 1 0 0 0-1 1v7" />
      <path d="M14.363 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 1 0-3.004-3.004z" />
      <path d="M7 3v4a1 1 0 0 0 1 1h7" />
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4v.3" />
    </svg>
  );
}

function messageFrom(error: unknown, fallback: string) {
  if (error instanceof PlatformApiError) {
    return error.problem.detail ?? error.message;
  }
  return error instanceof Error ? error.message : fallback;
}
