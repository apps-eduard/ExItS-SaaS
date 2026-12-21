import { ChevronRight } from "lucide-react";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { type PeopleRowModel } from "@/features/personal/people-status";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

function statusDotClass(status: PeopleRowModel["connectionStatus"]): string {
  if (status === "connected") return "people-directory__dot--connected";
  if (status === "request_sent" || status === "request_received") {
    return "people-directory__dot--pending";
  }
  if (status === "local") return "people-directory__dot--local";
  return "people-directory__dot--local";
}

export function PeopleMobileRow({
  row,
  statusLabel,
  onOpenContact,
}: {
  row: PeopleRowModel;
  statusLabel: string;
  onOpenContact?: () => void;
}) {
  const { t } = useI18n();
  const statusKey = row.connectionStatus;

  return (
    <li className="people-directory-row-item people-mobile-row-item">
      <button
        type="button"
        className={cn(
          "people-directory-row people-mobile-row",
          `people-mobile-row--${statusKey}`,
        )}
        data-testid={`people-row-${row.contact.id}`}
        data-status={statusKey}
        aria-label={`${t("people.contactSheet.open")} ${row.contact.displayName}`}
        onClick={() => onOpenContact?.()}
      >
        <PersonAvatar
          name={row.contact.displayName}
          size="directory"
          soft
          className="people-directory-row__avatar people-mobile-row__avatar"
        />
        <span className="people-directory-row__main people-mobile-row__main">
          <span
            className="people-directory-row__name people-mobile-row__name"
            data-testid={`people-row-open-${row.contact.id}`}
          >
            {row.contact.displayName}
          </span>
          <span
            className="people-directory-row__status people-mobile-row__status"
            data-testid={`people-row-status-${row.contact.id}`}
          >
            <span
              className={cn("people-directory__dot", statusDotClass(statusKey))}
              aria-hidden
            />
            {statusLabel}
          </span>
        </span>
        <span className="people-directory-row__chevron people-mobile-row__chevron" aria-hidden>
          <ChevronRight className="people-directory-row__chevron-icon people-mobile-row__chevron-icon" />
        </span>
      </button>
    </li>
  );
}
