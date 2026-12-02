import { ArchiveRestore, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listDeletedPersonalContacts } from "@/api/platform/personal-utang-client";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
  ExitsCleanListSummary,
  formatCleanListDate,
} from "@/components/exits/ExitsCleanList";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { LoadingState } from "@/components/ui/skeleton";
import { useRestorePersonalContactMutation } from "@/features/personal/people-queries";
import { personalPeopleKeys } from "@/api/platform/personal-people-client";
import { CLEAN_LIST_GLOBAL_RESTORE_BUTTON_SIZE } from "@/features/ui-standards/clean-list-global-default";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";

const restoreButton = buttonPropsFromActionPreset("restore");

function deletedSummaryLabel(
  count: number,
  t: (key: MessageKey) => string,
): string {
  if (count === 1) return t("people.deleted.summaryCountOne");
  return t("people.deleted.summaryCountOther").replace("{count}", String(count));
}

export function DeletedContactsPage() {
  const { t } = useI18n();
  const toast = useExitsToast();
  const query = useQuery({
    queryKey: [...personalPeopleKeys.all, "deleted-contacts"] as const,
    queryFn: ({ signal }) => listDeletedPersonalContacts(signal),
  });
  const restore = useRestorePersonalContactMutation();
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const deletedCount = query.data?.length ?? 0;

  function restoreContact(contactId: string) {
    if (restore.isPending) return;
    setActionError(null);
    setRestoringId(contactId);
    void restore
      .mutateAsync(contactId)
      .then(() => {
        toast.success(t("people.detail.restoreSuccess"), t("people.detail.restoreSuccessBody"));
        void query.refetch();
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : t("error.body");
        setActionError(message);
        toast.error(t("error.title"), message);
      })
      .finally(() => {
        setRestoringId((current) => (current === contactId ? null : current));
      });
  }

  return (
    <section
      className="personal-page exits-page flex min-w-0 flex-col"
      data-testid="deleted-contacts-page"
      data-design="clean-list"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("people.deleted.title")}
        backTo="/personal/people"
        backLabel={t("people.backToFriends")}
        backTestId="page-header-back-deleted-contacts"
      />
      {query.isLoading ? <LoadingState label={t("loading.label")} /> : null}
      {query.isError ? (
        <div className="flex flex-col gap-3 px-4" data-testid="deleted-contacts-error">
          <ErrorState
            title={t("error.title")}
            detail={query.error instanceof Error ? query.error.message : t("error.body")}
            error={query.error}
            operation="listDeletedPersonalContacts"
          />
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            className="w-fit"
            data-testid="deleted-contacts-retry"
            onClick={() => void query.refetch()}
          >
            {t("people.deleted.retry")}
          </Button>
        </div>
      ) : null}
      {query.isSuccess && query.data.length === 0 ? (
        <EmptyState
          appearance="clean"
          align="center"
          icon={<ArchiveRestore aria-hidden />}
          title={t("people.deleted.empty")}
          detail={t("people.deleted.emptyDetail")}
          testId="deleted-contacts-empty"
        />
      ) : null}
      {query.isSuccess && query.data.length > 0 ? (
        <ExitsCleanList data-testid="deleted-contacts-clean-list">
          <ExitsCleanListSummary
            icon={ArchiveRestore}
            countLabel={deletedSummaryLabel(deletedCount, t)}
            data-testid="deleted-contacts-summary"
          />
          <ExitsCleanListRows data-testid="deleted-contacts-list">
            {query.data.map((contact) => {
              const deletedIso = contact.deletedAtUtc ?? contact.createdAtUtc;
              const isRestoring = restoringId === contact.id;
              return (
                <ExitsCleanListRow
                  key={contact.id}
                  data-testid={`deleted-contact-${contact.id}`}
                >
                  <PersonAvatar
                    name={contact.displayName}
                    size="directory"
                    soft
                    className="exits-clean-list__avatar"
                  />
                  <ExitsCleanListRowMain
                    title={contact.displayName}
                    meta={t("people.deleted.deletedOn").replace(
                      "{date}",
                      formatCleanListDate(deletedIso),
                    )}
                  />
                  <ExitsCleanListRowTrailing>
                    <Button
                      type="button"
                      size={CLEAN_LIST_GLOBAL_RESTORE_BUTTON_SIZE}
                      variant={restoreButton?.variant ?? "soft"}
                      tone={restoreButton?.tone ?? "primary"}
                      disabled={isRestoring || restore.isPending}
                      data-testid={`deleted-contact-restore-${contact.id}`}
                      onClick={() => restoreContact(contact.id)}
                    >
                      <RotateCcw aria-hidden />
                      {t("people.detail.restoreAction")}
                    </Button>
                  </ExitsCleanListRowTrailing>
                </ExitsCleanListRow>
              );
            })}
          </ExitsCleanListRows>
        </ExitsCleanList>
      ) : null}
      {actionError ? (
        <p
          className="m-0 px-4 text-sm text-destructive"
          role="alert"
          data-testid="deleted-contacts-action-error"
        >
          {actionError}
        </p>
      ) : null}
    </section>
  );
}
