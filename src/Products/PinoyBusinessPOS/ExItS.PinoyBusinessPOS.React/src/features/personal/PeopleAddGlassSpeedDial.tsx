import {
  ArchiveRestore,
  UserPlus,
  UserRoundSearch,
  UsersRound,
  EllipsisVertical,
  Plus,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExitsActionSheet, type ExitsActionSheetAction } from "@/components/exits/ExitsActionSheet";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { Button } from "@/components/shadcn/button";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

type PeopleAddGlassSpeedDialProps = {
  onAddLocal: () => void;
  onAddExits: () => void;
  className?: string;
  /** TopBar Plus (directory) or legacy ⋮ menu trigger. */
  trigger?: "plus" | "more";
};

/**
 * People trailing actions — add menu sheet + direct deleted-contacts nav on TopBar.
 */
export function PeopleAddGlassSpeedDial({
  onAddLocal,
  onAddExits,
  className,
  trigger = "more",
}: PeopleAddGlassSpeedDialProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const usePlus = trigger === "plus";

  const actions = useMemo<ReadonlyArray<ExitsActionSheetAction>>(
    () => [
      {
        id: "local",
        title: t("people.addLocal"),
        description: t("people.addLocalDesc"),
        Icon: UserPlus,
        tone: "blue",
        testId: "people-add-toggle",
        onSelect: onAddLocal,
      },
      {
        id: "exits",
        title: t("people.addExits"),
        description: t("people.addExitsDesc"),
        Icon: UserRoundSearch,
        tone: "teal",
        testId: "people-add-exits",
        onSelect: onAddExits,
      },
      {
        id: "requests",
        title: t("people.connectionInbox"),
        description: t("people.connectionInboxDesc"),
        Icon: UsersRound,
        tone: "violet",
        testId: "people-connection-requests",
        onSelect: () => {
          void navigate("/personal/invitations");
        },
      },
    ],
    [navigate, onAddExits, onAddLocal, t],
  );

  return (
    <div
      className={cn("people-add-glass-speed-dial", className)}
      data-open={open ? "true" : "false"}
      data-testid="people-add-speed-dial"
    >
      <div className={cn("people-directory__topbar-actions", !usePlus && "people-directory__topbar-actions--single")}>
        {usePlus ? (
          <ExitsTooltip content={t("people.deleted.menu")} disabled={open} placement="top">
            <Button
              type="button"
              variant="soft"
              tone="primary"
              size="sm"
              shape="auto"
              className="people-directory__topbar-action people-directory__topbar-action--deleted"
              aria-label={t("people.deleted.menu")}
              data-testid="people-deleted-contacts-topbar"
              onClick={() => {
                void navigate("/personal/people/deleted");
              }}
            >
              <ArchiveRestore className="size-5 shrink-0" strokeWidth={2.25} aria-hidden />
            </Button>
          </ExitsTooltip>
        ) : null}
        <ExitsTooltip
          content={usePlus ? t("people.addPerson") : t("people.menu.action")}
          disabled={open}
        >
          {usePlus ? (
            <Button
              type="button"
              variant="solid"
              tone="primary"
              size="sm"
              className="people-directory__add"
              aria-label={t("people.addMenu")}
              aria-expanded={open}
              aria-haspopup="dialog"
              data-testid="people-add-speed-dial-trigger"
              onClick={() => setOpen(true)}
            >
              <Plus className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
            </Button>
          ) : (
            <button
              type="button"
              className="people-add-glass-speed-dial__trigger"
              aria-label={t("people.addMenu")}
              aria-expanded={open}
              aria-haspopup="dialog"
              data-testid="people-add-speed-dial-trigger"
              onClick={() => setOpen(true)}
            >
              <EllipsisVertical className="size-5 shrink-0" aria-hidden strokeWidth={2.25} />
            </button>
          )}
        </ExitsTooltip>
      </div>

      <ExitsActionSheet
        open={open}
        onOpenChange={setOpen}
        title={t("people.addPerson")}
        closeLabel={t("people.add.close")}
        panelId="people-add-menu-sheet"
        testId="people-add-speed-dial-actions"
        actions={actions}
      />
    </div>
  );
}