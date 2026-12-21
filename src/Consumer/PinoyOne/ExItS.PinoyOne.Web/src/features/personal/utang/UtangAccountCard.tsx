import { AppLinkWithReturn } from "@/navigation/AppLinkWithReturn";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import { Badge } from "@/components/shadcn/badge";
import { formatUtangRecordDate, UtangDueCaption } from "@/features/personal/utang/UtangListMeta";
import type { UtangAccountRow } from "@/features/personal/utang/utang-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

type UtangAccountCardProps = {
  row: UtangAccountRow;
};

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

/** Clean financial list row — avatar, name, amount, ownership, soft semantic badges. */
export function UtangAccountCard({ row }: UtangAccountCardProps) {
  const { t } = useI18n();
  const ownershipLabel = row.isLedgerOwner
    ? t("personal.utang.ownershipMine")
    : t("personal.utang.ownershipSharedWithMe");
  const lent = row.perspective === "lent";

  const recordDateLabel = row.listRecordDate
    ? row.listRecordDateKind === "created"
      ? `${t("personal.utang.recordDateCreated")} ${formatUtangRecordDate(row.listRecordDate)}`
      : formatUtangRecordDate(row.listRecordDate)
    : "\u00a0";

  return (
    <AppLinkWithReturn
      to={`/personal/utang/relationships/${row.relationshipId}`}
      className={cn(
        "utang-account-row text-foreground no-underline",
        lent ? "utang-account-row--receivable" : "utang-account-row--payable",
        row.isLedgerOwner ? "utang-account-row--mine" : "utang-account-row--shared",
      )}
      data-testid={`utang-account-${row.relationshipId}`}
      data-perspective={row.perspective}
      data-ownership={row.isLedgerOwner ? "mine" : "shared"}
    >
      <Avatar
        size="lg"
        className="utang-account-row__avatar shrink-0"
        data-testid={`utang-account-avatar-${row.relationshipId}`}
      >
        <AvatarFallback className="utang-account-row__avatar-fallback">
          {initialsFromName(row.displayName)}
        </AvatarFallback>
      </Avatar>

      <div className="utang-account-row__body">
        <div className="utang-account-row__top">
          <div className="utang-account-row__identity">
            <p className="utang-account-row__name m-0 truncate">{row.displayName}</p>
            <span
              className="utang-account-row__ownership"
              data-testid={`utang-account-ownership-${row.relationshipId}`}
            >
              {ownershipLabel}
            </span>
          </div>
          <div className="utang-account-row__amount-col">
            <span
              className={cn(
                "utang-account-row__amount",
                lent ? "utang-account-row__amount--receivable" : "utang-account-row__amount--payable",
              )}
            >
              <MoneyDisplay
                amount={row.currentBalance}
                variant="list"
                className="utang-account-row__amount-value"
                testId={`utang-account-balance-${row.relationshipId}`}
              />
            </span>
            <time
              className="utang-account-row__recorded-at"
              dateTime={row.listRecordDate ?? undefined}
              data-testid={`utang-account-recorded-${row.relationshipId}`}
              data-date-kind={row.listRecordDateKind ?? "none"}
              aria-hidden={!row.listRecordDate}
            >
              {recordDateLabel}
            </time>
          </div>
        </div>

        <div className="utang-account-row__badges-row exits-badge-group">
          <Badge tone={lent ? "success" : "danger"} appearance="soft" size="xs">
            {lent ? t("personal.utang.owesYou") : t("personal.utang.youOwe")}
          </Badge>
          {row.dueKind === "overdue" && row.dueDateUtc ? (
            <Badge
              tone="danger"
              appearance="soft"
              size="xs"
              data-testid={`utang-account-due-${row.relationshipId}`}
            >
              <UtangDueCaption
                dueDateUtc={row.dueDateUtc}
                dueKind={row.dueKind}
                dateStyle="short"
                className="utang-account-row__due"
              />
            </Badge>
          ) : row.dueKind !== "none" && row.dueDateUtc ? (
            <Badge
              tone="warning"
              appearance="soft"
              size="xs"
              data-testid={`utang-account-due-${row.relationshipId}`}
            >
              <UtangDueCaption
                dueDateUtc={row.dueDateUtc}
                dueKind={row.dueKind}
                dateStyle="short"
                className="utang-account-row__due"
              />
            </Badge>
          ) : null}
          <Badge
            tone={row.isSharedLedger ? "success" : "info"}
            appearance="soft"
            size="xs"
            data-testid={`utang-account-linked-${row.relationshipId}`}
          >
            {row.isSharedLedger ? t("people.status.connected") : t("people.localContact")}
          </Badge>
          {!row.isLedgerOwner ? (
            <Badge
              tone="neutral"
              appearance="soft"
              size="xs"
              className="max-md:hidden"
              data-testid={`utang-account-readonly-${row.relationshipId}`}
            >
              {t("personal.utang.readOnly")}
            </Badge>
          ) : null}
        </div>
      </div>
    </AppLinkWithReturn>
  );
}