import { useEffect, useState } from "react";
import { ChevronRight, Download, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import {
  ExitsCleanList,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { Button } from "@/components/shadcn/button";
import { useI18n } from "@/i18n/I18nProvider";
import {
  dismissPersonalInstallPrompt,
  peekDeferredInstallPrompt,
  resolvePersonalInstallMode,
  runDeferredInstallPrompt,
  shouldShowAutomaticPersonalInstall,
  shouldShowPersonalMoreInstall,
  startPersonalInstallCapture,
  subscribePersonalInstallCapture,
  type PersonalInstallMode,
} from "@/pwa/personal-install-prompt";
import "@/features/personal/personal-install.css";

export function PersonalInstallHomeOffer() {
  const location = useLocation();
  const state = usePersonalInstallState();
  const [awaitingBrowser, setAwaitingBrowser] = useState(false);
  if (state.mode === "installed") {
    return null;
  }
  const eligible = shouldShowAutomaticPersonalInstall({
    pathname: location.pathname,
    online: state.online,
    mode: state.mode,
  });
  if (!eligible && !awaitingBrowser) {
    return null;
  }
  return (
    <PersonalInstallCard
      mode={awaitingBrowser ? "installable" : state.mode}
      testId="personal-install-offer"
      onAccepted={() => setAwaitingBrowser(true)}
    />
  );
}

/**
 * More directory install entry — Clean List trigger, expands to premium install card.
 */
export function PersonalInstallMoreEntry() {
  const { t } = useI18n();
  const state = usePersonalInstallState();
  const [open, setOpen] = useState(false);
  if (!shouldShowPersonalMoreInstall(state.mode)) {
    return null;
  }
  return (
    <section
      className="personal-more-group personal-more-install exits-animate-panel"
      data-testid="personal-more-install"
      aria-labelledby="personal-more-install-title"
    >
      <h2 id="personal-more-install-title" className="personal-more-group__title">
        {t("personal.install.more")}
      </h2>
      {open ? (
        <PersonalInstallCard
          mode={state.mode}
          testId="personal-more-install-panel"
          onFinished={() => setOpen(false)}
        />
      ) : (
        <ExitsCleanList ownInlineInset={false} data-testid="personal-more-install-list">
          <ExitsCleanListRows>
            <li className="exits-clean-list__row-item">
              <button
                type="button"
                className="exits-clean-list__row exits-clean-list__row--interactive personal-more-row flex w-full items-center gap-3"
                data-testid="personal-more-install-open"
                onClick={() => setOpen(true)}
              >
                <ExitsCardTitleIcon
                  icon={Download}
                  tone="teal"
                  className="personal-more-row__icon"
                />
                <ExitsCleanListRowMain
                  title={t("personal.install.more")}
                  meta={
                    <p className="subscriptions-other-meta personal-install-row__meta">
                      {t("personal.install.detail")}
                    </p>
                  }
                />
                <ExitsCleanListRowTrailing>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </ExitsCleanListRowTrailing>
              </button>
            </li>
          </ExitsCleanListRows>
        </ExitsCleanList>
      )}
    </section>
  );
}

function PersonalInstallCard({
  mode,
  testId,
  onFinished,
  onAccepted,
}: {
  mode: PersonalInstallMode;
  testId: string;
  onFinished?: () => void;
  onAccepted?: () => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<"accepted" | "dismissed" | null>(null);
  const [hidden, setHidden] = useState(false);

  function dismissCard() {
    dismissPersonalInstallPrompt();
    onFinished?.();
    setHidden(true);
  }

  if (hidden) {
    return null;
  }

  if (mode === "ios-safari") {
    return (
      <article className="personal-install-card exits-animate-panel" data-testid={testId}>
        <div className="personal-install-card__head">
          <ExitsCardTitleIcon icon={Download} tone="teal" className="personal-install-card__icon" />
          <div className="personal-install-card__copy">
            <h3 className="personal-install-card__title">{t("personal.install.iosTitle")}</h3>
          </div>
          <InstallCloseButton label={t("personal.install.close")} onClick={dismissCard} />
        </div>
        <ol className="personal-install-card__steps">
          <li>{t("personal.install.iosStep1")}</li>
          <li>{t("personal.install.iosStep2")}</li>
          <li>{t("personal.install.iosStep3")}</li>
        </ol>
        <div className="personal-install-card__actions">
          <Button
            type="button"
            variant="solid"
            tone="primary"
            size="md"
            shape="auto"
            className="w-full"
            data-testid="personal-install-got-it"
            onClick={dismissCard}
          >
            {t("personal.install.gotIt")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            tone="neutral"
            size="md"
            shape="auto"
            className="w-full"
            data-testid="personal-install-later"
            onClick={dismissCard}
          >
            {t("personal.install.later")}
          </Button>
        </div>
      </article>
    );
  }

  if (mode !== "installable") {
    return (
      <p
        className="m-0 text-[length:var(--exits-text-sm)] text-muted-foreground"
        data-testid="personal-install-unsupported"
      >
        {t("personal.install.unsupported")}
      </p>
    );
  }

  return (
    <article className="personal-install-card exits-animate-panel" data-testid={testId}>
      <div className="personal-install-card__head">
        <ExitsCardTitleIcon icon={Download} tone="teal" className="personal-install-card__icon" />
        <div className="personal-install-card__copy">
          <h3 className="personal-install-card__title">{t("personal.install.title")}</h3>
          <p className="personal-install-card__detail">{t("personal.install.detail")}</p>
        </div>
        <InstallCloseButton
          label={t("personal.install.close")}
          disabled={busy}
          onClick={dismissCard}
        />
      </div>
      {outcome === "accepted" ? (
        <p
          className="m-0 text-[length:var(--exits-text-sm)] text-muted-foreground"
          data-testid="personal-install-accepted"
        >
          {t("personal.install.accepted")}
        </p>
      ) : null}
      <div className="personal-install-card__actions">
        <Button
          type="button"
          variant="solid"
          tone="primary"
          size="md"
          shape="auto"
          className="w-full"
          data-testid="personal-install-accept"
          disabled={busy || outcome === "accepted"}
          onClick={() => {
            onAccepted?.();
            setBusy(true);
            return (async () => {
              try {
                const result = await runDeferredInstallPrompt();
                if (result === "accepted") {
                  setOutcome("accepted");
                }
                if (result === "dismissed") {
                  setOutcome("dismissed");
                }
              } finally {
                setBusy(false);
              }
            })();
          }}
        >
          {t("personal.install.accept")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          tone="neutral"
          size="md"
          shape="auto"
          className="w-full"
          data-testid="personal-install-later"
          disabled={busy}
          onClick={dismissCard}
        >
          {t("personal.install.later")}
        </Button>
      </div>
    </article>
  );
}

function InstallCloseButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      tone="neutral"
      size="icon"
      shape="auto"
      className="personal-install-card__close shrink-0"
      data-testid="personal-install-close"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <X className="size-4" aria-hidden />
    </Button>
  );
}

function usePersonalInstallState() {
  const [revision, setRevision] = useState(0);
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  useEffect(() => {
    startPersonalInstallCapture();
    return subscribePersonalInstallCapture(() => setRevision((value) => value + 1));
  }, []);

  useEffect(() => {
    function onOnline() {
      setOnline(true);
    }
    function onOffline() {
      setOnline(false);
    }
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  void revision;
  void peekDeferredInstallPrompt();
  return {
    online,
    mode: resolvePersonalInstallMode(),
  };
}
