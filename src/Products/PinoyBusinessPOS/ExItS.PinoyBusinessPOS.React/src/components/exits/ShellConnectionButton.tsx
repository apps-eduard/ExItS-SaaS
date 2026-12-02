import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudOff,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { Button } from "@/components/ui/button";
import { DropdownMenu, useDismissibleOpen } from "@/components/ui/dropdown-menu";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { describeSyncSummary, useOfflineSync } from "@/offline/OfflineSyncProvider";
import { isFullySynced } from "@/offline/types";
import { reloadAppFromServer } from "@/pwa/reload-app-from-server";
import "@/components/exits/shell-connection-panel.css";

export type ShellConnectionButtonProps = {
  testId?: string;
  className?: string;
};

/**
 * Connection & Sync — status from browser connectivity + real outbox counts.
 * Never claims sync without LocalStore outbox evidence.
 * Home-only in PersonalTopBar (visibility owned by top-bar contract).
 */
export function ShellConnectionButton({
  testId = "shell-connection-button",
  className,
}: ShellConnectionButtonProps) {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const queryClient = useQueryClient();
  const menu = useDismissibleOpen(false);
  const { counts, lastSuccessfulSyncAt, refreshCounts, retrySync } = useOfflineSync();
  const summary = describeSyncSummary(counts);
  const title = t("shell.connectionSync.title");
  const synced = summary.kind === "synced";

  let syncLabel = t("shell.connectionSync.allSynced");
  if (summary.kind === "access") {
    syncLabel = t("shell.connectionSync.accessRequired");
  } else if (summary.kind === "attention") {
    syncLabel = t("shell.connectionSync.needsAttention").replace(
      "{count}",
      String(summary.attention),
    );
  } else if (summary.kind === "syncing") {
    syncLabel = t("shell.connectionSync.syncing");
  } else if (summary.kind === "waiting") {
    syncLabel = online
      ? t("shell.connectionSync.waiting").replace("{count}", String(summary.waiting))
      : t("shell.connectionSync.offlineWaiting").replace("{count}", String(summary.waiting));
  }

  const showRetry =
    summary.kind === "waiting" ||
    summary.kind === "attention" ||
    summary.kind === "access" ||
    counts.syncing > 0;

  const SyncIcon =
    summary.kind === "attention" || summary.kind === "access"
      ? AlertTriangle
      : summary.kind === "waiting" || summary.kind === "syncing"
        ? RefreshCw
        : CheckCircle2;

  return (
    <DropdownMenu
      align="end"
      open={menu.open}
      onOpenChange={(open) => {
        menu.setOpen(open);
        if (open) {
          void refreshCounts();
        }
      }}
      menuLabel={title}
      /* Neutralize DropdownMenu chrome — shell-connection-panel is the only surface. */
      menuClassName="shell-connection-menu !min-w-0 !max-w-none border-0 bg-transparent p-0 shadow-none overflow-visible rounded-none"
      trigger={({ id, expanded, controls, onClick, onKeyDown }) => (
        <button
          type="button"
          id={id}
          data-testid={testId}
          aria-label={title}
          aria-expanded={expanded}
          aria-controls={controls}
          aria-haspopup="menu"
          onClick={onClick}
          onKeyDown={onKeyDown}
          className={cn(
            "shell-connection-trigger inline-flex size-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-transparent transition-colors hover:bg-[var(--exits-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            online ? "shell-connection-trigger--online" : "shell-connection-trigger--offline",
            className,
          )}
        >
          {online ? (
            <Cloud className="size-5" aria-hidden data-testid={`${testId}-online-icon`} />
          ) : (
            <CloudOff className="size-5" aria-hidden data-testid={`${testId}-offline-icon`} />
          )}
        </button>
      )}
    >
      <div
        className="shell-connection-panel flex flex-col"
        data-testid={`${testId}-panel`}
        role="group"
        aria-label={title}
      >
        <div className="shell-connection-panel__heading">
          <ExitsCardTitleIcon icon={Cloud} tone="blue" data-testid={`${testId}-title-icon`} />
          <h2 className="shell-connection-panel__title">{title}</h2>
        </div>

        <div className="shell-connection-panel__divider" role="separator" />

        <div className="shell-connection-panel__row">
          <span
            className={cn(
              "shell-connection-panel__icon",
              online
                ? "shell-connection-panel__icon--online"
                : "shell-connection-panel__icon--offline",
            )}
            aria-hidden
          >
            {online ? <Cloud className="size-4" /> : <CloudOff className="size-4" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="shell-connection-panel__section-label">
              {t("shell.connectionSync.connectionSection")}
            </p>
            <p
              className="shell-connection-panel__section-value"
              data-testid={`${testId}-status`}
            >
              {online ? t("shell.connection.online") : t("shell.connection.offline")}
            </p>
            <p className="shell-connection-panel__section-detail">
              {online ? t("shell.connection.onlineDetail") : t("shell.connection.offlineDetail")}
            </p>
          </div>
        </div>

        <div className="shell-connection-panel__row" data-testid={`${testId}-sync`}>
          <span
            className={cn(
              "shell-connection-panel__icon",
              synced
                ? "shell-connection-panel__icon--synced"
                : summary.kind === "attention" || summary.kind === "access"
                  ? "shell-connection-panel__icon--attention"
                  : "shell-connection-panel__icon--pending",
            )}
            aria-hidden
          >
            <SyncIcon
              className={cn(
                "size-4",
                (summary.kind === "syncing" || summary.kind === "waiting") &&
                  online &&
                  "animate-spin",
              )}
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="shell-connection-panel__section-label">
              {t("shell.connectionSync.syncSection")}
            </p>
            <p
              className="shell-connection-panel__section-value"
              data-testid={`${testId}-sync-status`}
            >
              {syncLabel}
            </p>
            {lastSuccessfulSyncAt && isFullySynced(counts) ? (
              <p
                className="shell-connection-panel__section-detail"
                data-testid={`${testId}-last-synced`}
              >
                {t("shell.connectionSync.lastSynced").replace(
                  "{time}",
                  new Date(lastSuccessfulSyncAt).toLocaleString(),
                )}
              </p>
            ) : null}
          </div>
        </div>

        {online || showRetry ? (
          <>
            <div className="shell-connection-panel__divider" role="separator" />
            <div className="shell-connection-panel__actions">
              {online ? (
                <Button
                  type="button"
                  intent="primary"
                  appearance="solid"
                  emphasis="soft"
                  className="shell-connection-panel__refresh"
                  data-testid={`${testId}-refresh`}
                  onClick={() => {
                    menu.close();
                    void queryClient.invalidateQueries();
                    void refreshCounts();
                    void reloadAppFromServer();
                  }}
                >
                  <RefreshCw className="size-4 shrink-0" aria-hidden />
                  {t("shell.connectionSync.refreshFromServer")}
                </Button>
              ) : null}
              {showRetry ? (
                <Button
                  type="button"
                  intent="neutral"
                  appearance="outline"
                  className="shell-connection-panel__retry"
                  data-testid={`${testId}-retry-sync`}
                  onClick={() => {
                    void retrySync();
                    menu.close();
                  }}
                >
                  <RotateCcw className="size-4 shrink-0" aria-hidden />
                  {t("shell.connectionSync.retrySync")}
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </DropdownMenu>
  );
}
