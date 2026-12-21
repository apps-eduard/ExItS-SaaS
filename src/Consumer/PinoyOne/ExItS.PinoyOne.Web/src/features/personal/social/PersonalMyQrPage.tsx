import { useState } from "react";
import { Copy, Download, Image, Link2, Shield } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getMyPublicIdentity } from "@/api/platform/public-identity-client";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { buildQrPngFile, downloadQrPng } from "@/features/qr/download-qr-png";
import { QrCodeImage } from "@/features/qr/QrCodeImage";
import { usePersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import { useI18n } from "@/i18n/I18nProvider";
import { buildCanonicalPersonalConnectUrl } from "@/lib/personal-connect-url";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { cn } from "@/lib/cn";
import "@/features/personal/social/personal-my-qr.css";

function MyQrPageHeader() {
  const { t } = useI18n();
  return (
    <PageHeader
      title={t("personal.social.qrTitle")}
      description={t("personal.social.qrLede")}
      backTo={personalPageBackNav.more.to}
      backLabel={t(personalPageBackNav.more.labelKey)}
      backTestId="page-header-back-my-qr"
      variant="compact"
      contextual
    />
  );
}

export function PersonalMyQrPage() {
  const { t } = useI18n();
  const toast = useExitsToast();
  const avatarPhoto = usePersonalAvatarPhoto();
  const photoSrc = profilePhotoSrc(avatarPhoto);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [shareError, setShareError] = useState(false);
  const query = useQuery({
    queryKey: ["personal", "public-identity"],
    queryFn: ({ signal }) => getMyPublicIdentity(signal),
  });

  async function copyId() {
    if (!query.data) return;
    try {
      await navigator.clipboard.writeText(query.data.publicUserId);
      toast.success(t("qr.copied"));
    } catch {
      /* clipboard may be unavailable */
    }
  }

  async function downloadQr() {
    if (!query.data) return;
    setDownloadError(false);
    try {
      await downloadQrPng({
        payload: buildCanonicalPersonalConnectUrl(query.data.publicUserId),
        filename: `ExItS-${query.data.publicUserId}`,
      });
    } catch {
      setDownloadError(true);
    }
  }

  async function shareLink() {
    if (!query.data || typeof navigator.share !== "function") return;
    setShareError(false);
    const url = buildCanonicalPersonalConnectUrl(query.data.publicUserId);
    try {
      await navigator.share({
        title: t("personal.social.qrShareText"),
        text: t("personal.social.qrShareText"),
        url,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setShareError(true);
    }
  }

  async function shareQrPicture() {
    if (!query.data || typeof navigator.share !== "function") return;
    setShareError(false);
    setDownloadError(false);
    const payload = buildCanonicalPersonalConnectUrl(query.data.publicUserId);
    const filename = `ExItS-${query.data.publicUserId}`;
    try {
      const file = await buildQrPngFile({ payload, filename });
      const shareData: ShareData = {
        title: t("personal.social.qrShareText"),
        text: t("personal.social.qrShareText"),
        files: [file],
      };
      if (typeof navigator.canShare === "function" && !navigator.canShare(shareData)) {
        await downloadQrPng({ payload, filename });
        return;
      }
      await navigator.share(shareData);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      try {
        await downloadQrPng({ payload, filename });
      } catch {
        setShareError(true);
        setDownloadError(true);
      }
    }
  }

  if (query.isPending) {
    return (
      <>
        <MyQrPageHeader />
        <LoadingSkeleton />
      </>
    );
  }
  if (query.isError || !query.data) {
    return (
      <>
        <MyQrPageHeader />
        <ErrorState
          title={t("personal.social.loadErrorTitle")}
          detail={t("personal.social.loadErrorDetail")}
        />
      </>
    );
  }

  const shareAvailable = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const connectUrl = buildCanonicalPersonalConnectUrl(query.data.publicUserId);
  const showPhoto = Boolean(photoSrc) && !photoFailed;

  return (
    <div
      className="personal-page personal-my-qr-page exits-page flex w-full min-w-0 flex-col"
      data-testid="personal-my-qr-page"
      data-design="premium-balanced"
      data-migrated-route="personal-my-qr"
    >
      <MyQrPageHeader />

      <div className="personal-my-qr-page__body">
        <section
          className="personal-my-qr-card exits-animate-panel"
          data-testid="personal-my-qr-card"
          data-shell="premium"
          aria-label={t("personal.social.qrTitle")}
        >
          <span className="personal-my-qr-card__avatar" data-testid="personal-my-qr-avatar">
            {showPhoto ? (
              <img
                src={photoSrc!}
                alt=""
                width={64}
                height={64}
                className="personal-my-qr-card__avatar-img"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <PersonAvatar
                name={query.data.displayName}
                soft
                className="personal-my-qr-card__avatar-fallback size-16 text-[1.125rem]"
              />
            )}
          </span>

          <h2 className="personal-my-qr-card__name" data-testid="personal-qr-display-name">
            {query.data.displayName}
          </h2>
          <p className="personal-my-qr-card__subtitle" data-testid="personal-qr-subtitle">
            {t("personal.social.qrSubtitle")}
          </p>

          <div className="personal-my-qr-card__qr" data-testid="personal-my-qr-frame">
            <QrCodeImage
              payload={connectUrl}
              label={t("personal.social.qrImageAlt")}
              testId="personal-my-qr-image"
              maxPx={210}
              className="personal-my-qr-card__qr-image"
            />
          </div>

          <div className="personal-my-qr-card__id-row">
            <p className="personal-my-qr-card__id" data-testid="personal-public-id">
              {query.data.publicUserId}
            </p>
            <Button
              type="button"
              variant="ghost"
              tone="primary"
              size="icon-sm"
              shape="auto"
              aria-label={t("qr.copyId")}
              data-testid="personal-qr-copy"
              onClick={() => void copyId()}
            >
              <Copy className="size-[1.125rem]" strokeWidth={2} aria-hidden />
            </Button>
          </div>

          <div
            className={cn(
              "personal-my-qr-actions",
              !shareAvailable && "personal-my-qr-actions--single",
            )}
            data-testid="personal-qr-actions"
          >
            {shareAvailable ? (
              <Button
                type="button"
                variant="solid"
                tone="primary"
                size="md"
                shape="auto"
                className="w-full"
                data-testid="personal-qr-share-link"
                onClick={() => void shareLink()}
              >
                <Link2 aria-hidden />
                {t("qr.shareLink")}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="soft"
              tone="primary"
              size="md"
              shape="auto"
              className="w-full"
              data-testid="personal-qr-download"
              onClick={() => void downloadQr()}
            >
              <Download aria-hidden />
              {t("qr.save")}
            </Button>
          </div>

          {shareAvailable ? (
            <Button
              type="button"
              variant="ghost"
              tone="primary"
              size="md"
              shape="auto"
              className="personal-my-qr-share-picture"
              data-testid="personal-qr-share-picture"
              onClick={() => void shareQrPicture()}
            >
              <Image aria-hidden />
              {t("qr.sharePicture")}
            </Button>
          ) : null}

          {downloadError || shareError ? (
            <p className="personal-my-qr-card__error" role="alert">
              {t("branches.storefrontQr.downloadFailed")}
            </p>
          ) : null}
        </section>

        <p className="personal-my-qr-privacy" data-testid="personal-my-qr-privacy">
          <Shield className="personal-my-qr-privacy__icon" strokeWidth={2} aria-hidden />
          <span>{t("personal.social.qrSafety")}</span>
        </p>
      </div>
    </div>
  );
}
