import { Check, ChevronDown, MapPin, Plus, Shield, User } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getPersonalProfile,
  updatePersonalProfile,
  uploadPersonalProfilePhoto,
  type PersonalProfileDto,
  type UpdatePersonalProfileRequest,
} from "@/api/platform/start-business-client";
import { PersonalAddressesSection } from "@/features/personal/PersonalAddressesSection";
import { PlatformApiError } from "@/api/platform/platform-http";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { ExitsUpload } from "@/components/exits/ExitsUpload";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Notice } from "@/components/exits/Notice";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { PageHeader } from "@/components/exits/PageHeader";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { DropdownMenu, MenuItem, useDismissibleOpen } from "@/components/ui/dropdown-menu";
import { exitsFieldTriggerClassName } from "@/components/exits/exits-field-trigger";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { usePersonalAvatarPhoto, useSetPersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import { formatDisplayDate } from "@/components/exits/date/exits-date-utils";
import type { CardTitleIconTone } from "@/features/ui-standards/card-title-icon-global-default";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { cn } from "@/lib/cn";
import { useSession } from "@/session/SessionProvider";
import "@/features/personal/personal-profile.css";

const FIELD_LABEL: Record<string, MessageKey> = {
  FirstName: "personal.profile.firstName",
  LastName: "personal.profile.lastName",
  DisplayName: "personal.profile.displayName",
  MobileNumber: "personal.profile.mobile",
  Email: "personal.profile.email",
  Country: "personal.profile.country",
  AddressLine1: "personal.profile.address1",
  Barangay: "personal.profile.barangay",
  CityMunicipality: "personal.profile.city",
  Province: "personal.profile.province",
  ProvinceState: "personal.profile.province",
};

type ProfileTab = "overview" | "personal" | "addresses" | "privacy";

type Draft = {
  firstName: string;
  middleName: string;
  lastName: string;
  displayName: string;
  profilePhotoUrl: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  showProfilePhoto: string;
  showDisplayName: string;
  showCity: string;
  showMobile: string;
  showEmail: string;
};

function draftFrom(profile: PersonalProfileDto): Draft {
  return {
    firstName: profile.firstName ?? "",
    middleName: profile.middleName ?? "",
    lastName: profile.lastName ?? "",
    displayName: profile.displayName,
    profilePhotoUrl: profile.profilePhotoUrl ?? "",
    dateOfBirth: profile.dateOfBirth ?? "",
    gender: profile.gender ?? "",
    phone: profile.phone ?? "",
    showProfilePhoto: profile.showProfilePhoto,
    showDisplayName: profile.showDisplayName,
    showCity: profile.showCity,
    showMobile: profile.showMobile,
    showEmail: profile.showEmail,
  };
}

export function PersonalProfilePage() {
  const { t } = useI18n();
  const toast = useExitsToast();
  const navigate = useNavigate();
  const { refreshSession } = useSession();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const purpose = searchParams.get("complete");
  const returnTo = searchParams.get("return");
  const wantsEdit = searchParams.get("edit") === "1";
  const livePhotoUrl = usePersonalAvatarPhoto();
  const setLivePhotoUrl = useSetPersonalAvatarPhoto();
  const [tab, setTab] = useState<ProfileTab>(wantsEdit ? "personal" : "overview");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [addressAddSignal, setAddressAddSignal] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);
  const changePhotoInputRef = useRef<HTMLInputElement | null>(null);

  const profileQuery = useQuery({
    queryKey: ["personal", "profile"],
    queryFn: ({ signal }) => getPersonalProfile(signal),
    staleTime: 60_000,
  });
  useEffect(() => {
    if (profileQuery.data && !draft) {
      setDraft(draftFrom(profileQuery.data));
    }
  }, [profileQuery.data, draft]);

  useEffect(() => {
    if (wantsEdit) {
      setTab("personal");
    }
  }, [wantsEdit]);

  const missing = useMemo(() => {
    const profile = profileQuery.data;
    if (!profile) {
      return [];
    }
    if (purpose === "staff") {
      return profile.missingForStaff;
    }
    if (purpose === "customer") {
      return profile.missingForCustomer;
    }
    return profile.missingForBase;
  }, [profileQuery.data, purpose]);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadPersonalProfilePhoto(file),
    onSuccess: (data) => {
      queryClient.setQueryData(["personal", "profile"], data);
      setDraft(draftFrom(data));
      setLivePhotoUrl(data.profilePhotoUrl);
      setPhotoFailed(false);
      setFormError(null);
    },
    onError: (error) => {
      setFormError(
        error instanceof PlatformApiError
          ? (error.problem.detail ?? error.message)
          : error instanceof Error
            ? error.message
            : t("personal.profile.saveFailed"),
      );
    },
  });

  const saveMutation = useMutation({
    mutationFn: (input: { request: UpdatePersonalProfileRequest; privacySummary: string | null }) =>
      updatePersonalProfile(input.request),
    onSuccess: async (data, input) => {
      queryClient.setQueryData(["personal", "profile"], data);
      setDraft(draftFrom(data));
      setFormError(null);
      if (input.privacySummary !== null) {
        setSuccessMessage(null);
        toast.show({
          title: t("personal.profile.privacyUpdated"),
          description: input.privacySummary,
          tone: "info",
          placement: "top",
        });
      } else {
        setSuccessMessage(t("personal.profile.updated"));
      }
      await refreshSession();
      if (returnTo) {
        navigate(returnTo);
      }
    },
    onError: (error) => {
      setSuccessMessage(null);
      setFormError(
        error instanceof PlatformApiError
          ? (error.problem.detail ?? error.message)
          : error instanceof Error
            ? error.message
            : t("personal.profile.saveFailed"),
      );
    },
  });

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function save() {
    if (!draft || saveMutation.isPending) {
      return;
    }
    setFormError(null);
    const profile = profileQuery.data;
    saveMutation.mutate({
      privacySummary: tab === "privacy" && profile ? privacyChangeSummary(profile, draft, t) : null,
      request: {
        displayName: draft.displayName,
        firstName: draft.firstName,
        middleName: draft.middleName,
        lastName: draft.lastName,
        phone: draft.phone,
        dateOfBirth: draft.dateOfBirth || null,
        clearDateOfBirth: !draft.dateOfBirth,
        gender: draft.gender,
        profilePhotoUrl: draft.profilePhotoUrl || livePhotoUrl || null,
        showProfilePhoto: draft.showProfilePhoto,
        showDisplayName: draft.showDisplayName,
        showCity: draft.showCity,
        showMobile: draft.showMobile,
        showEmail: draft.showEmail,
      },
    });
  }

  if (profileQuery.isLoading || !draft) {
    return <LoadingSkeleton label={t("personal.profile.loading")} />;
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <ErrorState
        title={t("personal.profile.loadFailed")}
        detail={t("personal.profile.loadFailedDetail")}
        error={profileQuery.error}
        operation="personal.profile.load"
      />
    );
  }

  const profile = profileQuery.data;
  const photoUrl = livePhotoUrl || draft.profilePhotoUrl;
  const photoSrc = profilePhotoSrc(photoUrl);
  const showPhoto = Boolean(photoSrc) && !photoFailed;
  const completion = Math.min(100, Math.max(0, profile.completionPercent));

  function onPhotoSelected(file: File | undefined) {
    if (!file || uploadMutation.isPending) {
      return;
    }
    setFormError(null);
    uploadMutation.mutate(file);
  }

  return (
    <div
      className="personal-profile-page personal-page exits-page"
      data-testid="personal-profile-card"
      data-design="premium-balanced"
      data-migrated-route="personal-profile"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.profile.title")}
        backTo={personalPageBackNav.more.to}
        backLabel={t(personalPageBackNav.more.labelKey)}
        backTestId="page-header-back-profile"
      />

      <div className="personal-profile-identity" data-testid="personal-profile-identity">
        <div className="personal-profile-identity__main">
          <ProfileAvatar64
            url={photoUrl}
            name={draft.displayName}
            showPhoto={showPhoto}
            onPhotoError={() => setPhotoFailed(true)}
          />
          <div className="personal-profile-identity__copy">
            <h2 className="personal-profile-identity__name" data-testid="personal-profile-display-name">
              {draft.displayName}
            </h2>
            <p className="personal-profile-identity__email">{profile.email}</p>
            <div className="personal-profile-identity__change">
              <input
                ref={changePhotoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                data-testid="personal-profile-change-photo-input"
                disabled={uploadMutation.isPending}
                onChange={(event) => {
                  onPhotoSelected(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="soft"
                tone="primary"
                size="sm"
                shape="auto"
                disabled={uploadMutation.isPending}
                data-testid="personal-profile-change-photo"
                onClick={() => changePhotoInputRef.current?.click()}
              >
                {uploadMutation.isPending
                  ? t("personal.profile.photoUploading")
                  : t("personal.profile.changePhoto")}
              </Button>
            </div>
          </div>
        </div>
        <div className="personal-profile-identity__completion personal-profile-completeness" data-testid="personal-profile-completeness">
          <div className="personal-profile-completeness__row">
            <p className="personal-profile-completeness__label">{t("personal.profile.completionLabel")}</p>
            <p className="personal-profile-completeness__percent">
              {t("personal.profile.completionPercent").replace("{percent}", String(completion))}
            </p>
          </div>
          <div
            className="personal-profile-completeness__track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completion}
            aria-label={t("personal.profile.percent").replace("{percent}", String(completion))}
          >
            <span className="personal-profile-completeness__fill" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </div>

      {purpose && missing.length > 0 ? (
        <Notice tone="warning" testId="personal-profile-missing">
          <p className="m-0 font-semibold">{t("personal.profile.completeBefore")}</p>
          <p className="m-0">
            {t("personal.profile.missing")}:{" "}
            {missing.map((field) => (FIELD_LABEL[field] ? t(FIELD_LABEL[field]) : field)).join(", ")}
          </p>
        </Notice>
      ) : null}
      {successMessage ? <Notice tone="success" testId="personal-profile-success">{successMessage}</Notice> : null}
      {formError ? <Notice tone="danger">{formError}</Notice> : null}

      <div className="personal-profile-page__segments" data-testid="personal-profile-tabs">
        <ExitsSegmentedControl
          label={t("personal.profile.title")}
          hideLabel
          appearance="solid"
          shape="pill"
          size="md"
          fitContent
          overflowChevrons
          value={tab}
          onChange={(next) => setTab(next as ProfileTab)}
          options={[
            {
              value: "overview",
              label: t("personal.profile.tabOverview"),
              testId: "personal-profile-tab-overview",
            },
            {
              value: "personal",
              label: t("personal.profile.sectionPersonal"),
              testId: "personal-profile-tab-personal",
            },
            {
              value: "addresses",
              label: t("personal.profile.sectionAddress"),
              testId: "personal-profile-tab-addresses",
            },
            {
              value: "privacy",
              label: t("personal.profile.sectionPrivacy"),
              testId: "personal-profile-tab-privacy",
            },
          ]}
        />
      </div>

      {tab === "overview" ? (
        <div className="personal-profile-layout" data-testid="personal-profile-overview">
          <ProfileSection title={t("personal.profile.sectionPersonal")} tone="personal" wide overview>
            <ReadOnlyRow label={t("personal.profile.firstName")} value={draft.firstName} />
            <ReadOnlyRow label={t("personal.profile.middleName")} value={draft.middleName} />
            <ReadOnlyRow label={t("personal.profile.lastName")} value={draft.lastName} />
            <ReadOnlyRow label={t("personal.profile.displayName")} value={draft.displayName} />
            <ReadOnlyRow
              label={t("personal.profile.birthDate")}
              value={formatProfileBirthDate(draft.dateOfBirth)}
            />
            <ReadOnlyRow label={t("personal.profile.gender")} value={genderLabel(draft.gender, t)} />
            <ReadOnlyRow label={t("personal.profile.mobile")} value={draft.phone} />
            <ReadOnlyRow label={t("personal.profile.email")} value={profile.email} />
          </ProfileSection>
          <ProfileSection title={t("personal.profile.sectionAddress")} tone="address" wide>
            <PersonalAddressesSection profile={profile} readOnly primaryOnly hideAdd />
          </ProfileSection>
          <ProfileSection title={t("personal.profile.sectionPrivacy")} tone="privacy" wide overview>
            <ReadOnlyRow label={t("personal.profile.showPhoto")} value={visibilityLabel(draft.showProfilePhoto, t)} />
            <ReadOnlyRow label={t("personal.profile.showName")} value={visibilityLabel(draft.showDisplayName, t)} />
            <ReadOnlyRow label={t("personal.profile.showCity")} value={visibilityLabel(draft.showCity, t)} />
            <ReadOnlyRow label={t("personal.profile.showMobile")} value={visibilityLabel(draft.showMobile, t)} />
            <ReadOnlyRow label={t("personal.profile.showEmail")} value={visibilityLabel(draft.showEmail, t)} />
          </ProfileSection>
        </div>
      ) : null}

      {tab === "personal" ? (
        <div className="flex flex-col gap-4">
          <ProfileSection title={t("personal.profile.sectionPersonal")} tone="personal" wide>
            <ProfileTextField
              id="personal-profile-first-name"
              label={t("personal.profile.firstName")}
              value={draft.firstName}
              onChange={(value) => set("firstName", value)}
              required
              testId="personal-profile-first-name"
            />
            <ProfileTextField
              id="personal-profile-middle-name"
              label={t("personal.profile.middleName")}
              value={draft.middleName}
              onChange={(value) => set("middleName", value)}
            />
            <ProfileTextField
              id="personal-profile-last-name"
              label={t("personal.profile.lastName")}
              value={draft.lastName}
              onChange={(value) => set("lastName", value)}
              required
              testId="personal-profile-last-name"
            />
            <ProfileTextField
              id="personal-profile-name-value"
              label={t("personal.profile.displayName")}
              value={draft.displayName}
              onChange={(value) => set("displayName", value)}
              required
              testId="personal-profile-name-value"
            />
            <ProfileTextField
              id="personal-profile-birth-date"
              label={`${t("personal.profile.birthDate")} · ${t("personal.profile.private")}`}
              type="date"
              value={draft.dateOfBirth}
              onChange={(value) => set("dateOfBirth", value)}
            />
            <ProfileSelectField
              id="personal-profile-gender"
              label={`${t("personal.profile.gender")} · ${t("personal.profile.private")}`}
              value={draft.gender}
              options={genderOptions(draft.gender, t)}
              onChange={(gender) => set("gender", gender)}
              testId="personal-profile-gender"
            />
            <ProfileTextField
              id="personal-profile-mobile"
              label={t("personal.profile.mobile")}
              value={draft.phone}
              onChange={(value) => set("phone", value)}
              required
              testId="personal-profile-mobile"
            />
            <ProfileTextField
              id="personal-profile-email"
              label={t("personal.profile.email")}
              value={profile.email}
              onChange={() => undefined}
              required
              readOnly
            />
            <div className="personal-profile-field personal-profile-field--wide">
              <span className="personal-profile-field__label">
                {`${t("personal.profile.photoUpload")} · ${t("personal.profile.private")}`}
              </span>
              <ExitsUpload
                variant="button"
                uploadLabel={
                  uploadMutation.isPending
                    ? t("personal.profile.photoUploading")
                    : t("personal.profile.photoUpload")
                }
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadMutation.isPending}
                testId="personal-profile-photo-upload"
                onSelectFiles={(files) => onPhotoSelected(files[0])}
              />
            </div>
          </ProfileSection>
          <SaveButton
            pending={saveMutation.isPending}
            onClick={save}
            label={saveMutation.isPending ? t("personal.profile.saving") : t("personal.profile.save")}
          />
        </div>
      ) : null}

      {tab === "addresses" ? (
        <ProfileSection
          title={t("personal.profile.sectionAddress")}
          tone="address"
          wide
          action={
            <Button
              type="button"
              variant="solid"
              tone="primary"
              size="sm"
              shape="auto"
              className="personal-address-add"
              data-testid="personal-address-add"
              onClick={() => setAddressAddSignal((value) => value + 1)}
            >
              <Plus className="size-4 shrink-0" aria-hidden />
              {t("personal.profile.addAddress")}
            </Button>
          }
        >
          <PersonalAddressesSection
            profile={profile}
            hideAdd
            addSignal={addressAddSignal}
          />
        </ProfileSection>
      ) : null}

      {tab === "privacy" ? (
        <div className="flex flex-col gap-4">
          <ProfileSection title={t("personal.profile.sectionPrivacy")} tone="privacy" wide>
            <WideField>
              <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">{t("personal.profile.privacyNote")}</p>
            </WideField>
            <VisibilityField
              label={t("personal.profile.showPhoto")}
              value={draft.showProfilePhoto}
              onChange={(value) => set("showProfilePhoto", value)}
              t={t}
              testId="personal-profile-show-photo"
            />
            <VisibilityField
              label={t("personal.profile.showName")}
              value={draft.showDisplayName}
              onChange={(value) => set("showDisplayName", value)}
              t={t}
              testId="personal-profile-show-name"
            />
            <VisibilityField
              label={t("personal.profile.showCity")}
              value={draft.showCity}
              onChange={(value) => set("showCity", value)}
              t={t}
              testId="personal-profile-show-city"
            />
            <VisibilityField
              label={t("personal.profile.showMobile")}
              value={draft.showMobile}
              onChange={(value) => set("showMobile", value)}
              t={t}
              testId="personal-profile-show-mobile"
            />
            <VisibilityField
              label={t("personal.profile.showEmail")}
              value={draft.showEmail}
              onChange={(value) => set("showEmail", value)}
              t={t}
              testId="personal-profile-show-email"
            />
          </ProfileSection>
          <SaveButton
            pending={saveMutation.isPending}
            onClick={save}
            label={saveMutation.isPending ? t("personal.profile.saving") : t("personal.profile.save")}
          />
        </div>
      ) : null}
    </div>
  );
}

function privacyChangeSummary(
  profile: PersonalProfileDto,
  draft: Draft,
  t: (key: MessageKey) => string,
) {
  const rows: Array<[MessageKey, string, string]> = [
    ["personal.profile.showPhoto", profile.showProfilePhoto, draft.showProfilePhoto],
    ["personal.profile.showName", profile.showDisplayName, draft.showDisplayName],
    ["personal.profile.showCity", profile.showCity, draft.showCity],
    ["personal.profile.showMobile", profile.showMobile, draft.showMobile],
    ["personal.profile.showEmail", profile.showEmail, draft.showEmail],
  ];
  const lines = rows
    .filter(([, before, after]) => before !== after)
    .map(([label, before, after]) => `${t(label)}: ${visibilityLabel(before, t)} → ${visibilityLabel(after, t)}`);
  return lines.length > 0 ? lines.join("\n") : t("personal.profile.privacyNoChanges");
}

function genderOptions(current: string, t: (key: MessageKey) => string) {
  const options = [
    { value: "Male", label: t("personal.profile.genderMale") },
    { value: "Female", label: t("personal.profile.genderFemale") },
    { value: "Other", label: t("personal.profile.genderOther") },
  ];
  if (current && !options.some((option) => option.value === current)) {
    options.unshift({ value: current, label: current });
  }
  return options;
}

function genderLabel(value: string, t: (key: MessageKey) => string) {
  return genderOptions(value, t).find((option) => option.value === value)?.label ?? value;
}

function visibilityLabel(value: string, t: (key: MessageKey) => string) {
  if (value === "Connections") {
    return t("personal.profile.visibilityConnections");
  }
  if (value === "Public") {
    return t("personal.profile.visibilityPublic");
  }
  return t("personal.profile.visibilityPrivate");
}

function formatProfileBirthDate(value: string): string {
  const raw = value.trim();
  if (!raw) return "";
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T12:00:00`)
    : new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return formatDisplayDate(parsed);
}

/** Compact horizontal overview row — muted label start, value end, 14px. */
function ReadOnlyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="personal-profile-overview-row">
      <span className="personal-profile-overview-row__label">{label}</span>
      <span className="personal-profile-overview-row__value">{value.trim() || "—"}</span>
    </div>
  );
}

/** Shared Avatar64 — fixed 64×64 circle, object-fit cover, PersonAvatar initials fallback. */
function ProfileAvatar64({
  url,
  name,
  showPhoto,
  onPhotoError,
  compact = false,
}: {
  url: string;
  name: string;
  showPhoto: boolean;
  onPhotoError: () => void;
  compact?: boolean;
}) {
  const src = profilePhotoSrc(url);
  return (
    <span
      className="personal-profile-avatar64"
      data-testid={compact ? "personal-profile-photo-preview" : "personal-profile-header-photo"}
    >
      {showPhoto && src ? (
        <img
          src={src}
          alt=""
          width={64}
          height={64}
          className="personal-profile-avatar64__img"
          onError={onPhotoError}
        />
      ) : (
        <PersonAvatar name={name} soft className="personal-profile-avatar64__fallback size-16 text-[1.125rem]" />
      )}
    </span>
  );
}

function SavePenIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.33 13H8a1 1 0 0 0-1 1v7" />
      <path d="M14.363 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 1 0-3.004-3.004z" />
      <path d="M7 3v4a1 1 0 0 0 1 1h7" />
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4v.3" />
    </svg>
  );
}

function SaveButton({ pending, onClick, label }: { pending: boolean; onClick: () => void; label: string }) {
  return (
    <div className="personal-profile-actions">
      <Button
        type="button"
        variant="solid"
        tone="primary"
        size="md"
        shape="auto"
        onClick={onClick}
        disabled={pending}
        data-testid="personal-profile-save"
      >
        <SavePenIcon className="size-4 shrink-0" />
        {label}
      </Button>
    </div>
  );
}

function ProfileSection({
  title,
  children,
  tone,
  wide = false,
  overview = false,
  action,
}: {
  title: string;
  children: ReactNode;
  tone?: "personal" | "address" | "privacy";
  wide?: boolean;
  /** Compact horizontal fact rows (My Profile overview). */
  overview?: boolean;
  action?: ReactNode;
}) {
  const SectionIcon = tone === "address" ? MapPin : tone === "privacy" ? Shield : User;
  const iconTone: CardTitleIconTone =
    tone === "address" ? "orange" : tone === "privacy" ? "violet" : "blue";
  const titled = tone === "personal" || tone === "address" || tone === "privacy";
  return (
    <section
      className={cn(
        "personal-profile-section personal-section",
        tone === "personal" && "personal-profile-section--personal",
        tone === "address" && "personal-profile-section--address",
        tone === "privacy" && "personal-profile-section--privacy",
        wide && "personal-profile-section--wide",
        overview && "personal-profile-section--overview",
      )}
      data-shell="premium"
    >
      <div className="personal-profile-section__head">
        <h2 className="personal-profile-section__title catalog-form-section__title">
          {titled ? <ExitsCardTitleIcon icon={SectionIcon} tone={iconTone} /> : null}
          {title}
        </h2>
        {action ? <div className="personal-profile-section__action">{action}</div> : null}
      </div>
      <div className={cn("personal-profile-fields", overview && "personal-profile-fields--overview")}>
        {children}
      </div>
    </section>
  );
}

function WideField({ children }: { children: ReactNode }) {
  return <div className="personal-profile-field--wide">{children}</div>;
}

function ProfileTextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  required = false,
  readOnly = false,
  testId,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date";
  required?: boolean;
  readOnly?: boolean;
  testId?: string;
}) {
  return (
    <div className="personal-profile-field">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        readOnly={readOnly}
        shape="auto"
        size="md"
        focusMotion="auto"
        data-testid={testId}
      />
    </div>
  );
}

function ProfileSelectField({
  id,
  label,
  value,
  options,
  onChange,
  testId,
}: {
  id: string;
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  onChange: (value: string) => void;
  testId: string;
}) {
  const menu = useDismissibleOpen(false);
  const selected = options.find((option) => option.value === value) ?? null;
  return (
    <div className="personal-profile-field" data-testid={`${testId}-field`}>
      <Label htmlFor={id}>{label}</Label>
      <DropdownMenu
        open={menu.open}
        onOpenChange={menu.setOpen}
        align="start"
        matchTriggerWidth
        menuGapPx={4}
        menuLabel={label}
        menuClassName="personal-profile-select-menu"
        trigger={({ id: triggerId, expanded, controls, onClick, onKeyDown }) => (
          <button
            type="button"
            id={id || triggerId}
            className={cn(exitsFieldTriggerClassName(), "personal-profile-select justify-between")}
            aria-haspopup="menu"
            aria-expanded={expanded}
            aria-controls={controls}
            aria-label={label}
            data-testid={testId}
            onClick={onClick}
            onKeyDown={onKeyDown}
          >
            <span data-testid={`${testId}-value`}>{selected?.label || "\u00a0"}</span>
            <ChevronDown className="size-4 shrink-0 opacity-50" aria-hidden strokeWidth={2.25} />
          </button>
        )}
      >
        <div role="listbox" data-testid={`${testId}-menu`}>
          {options.map((option) => {
            const selectedOption = option.value === value;
            return (
              <MenuItem
                key={option.value}
                className={cn(
                  "personal-profile-select-menu__option",
                  selectedOption && "personal-profile-select-menu__option--selected",
                )}
                data-selected={selectedOption ? "true" : "false"}
                data-testid={`${testId}-option-${option.value}`}
                onSelect={() => {
                  onChange(option.value);
                  menu.close();
                }}
              >
                <span>{option.label}</span>
                {selectedOption ? (
                  <Check className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
                ) : (
                  <span className="size-4 shrink-0" aria-hidden />
                )}
              </MenuItem>
            );
          })}
        </div>
      </DropdownMenu>
    </div>
  );
}

function visibilityOptions(t: (key: MessageKey) => string) {
  return [
    { value: "Private" as const, label: t("personal.profile.visibilityPrivate") },
    { value: "Connections" as const, label: t("personal.profile.visibilityConnections") },
    { value: "Public" as const, label: t("personal.profile.visibilityPublic") },
  ];
}

function VisibilityField({
  label,
  value,
  onChange,
  t,
  testId,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  t: (key: MessageKey) => string;
  testId: string;
}) {
  return (
    <ProfileSelectField
      id={testId}
      label={label}
      value={value}
      options={visibilityOptions(t)}
      onChange={onChange}
      testId={testId}
    />
  );
}
