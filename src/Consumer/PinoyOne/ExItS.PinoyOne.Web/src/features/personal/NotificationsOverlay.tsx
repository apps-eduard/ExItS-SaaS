import { useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Bell } from "lucide-react";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsSheetCloseButton } from "@/components/exits/ExitsSheetCloseButton";
import { BottomSheet } from "@/components/exits/SheetDialog";
import { SideDrawer } from "@/components/exits/SideDrawer";
import { PersonalNotificationsPanel } from "@/features/personal/PersonalNotificationsPanel";
import {
  NotificationsOverlayContext,
  type NotificationsOverlayContextValue,
} from "@/features/personal/notifications-overlay-context";
import {
  clearNotificationsReturnTo,
  rememberNotificationsReturnTo,
} from "@/features/personal/notifications-return";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import "@/components/exits/exits-floating-sheet.css";
import "@/features/personal/personal-notifications-ui.css";

const NOTIFICATIONS_DESKTOP_MIN_PX = 768;

export function NotificationsOverlayProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const openNotifications = useCallback((options?: { returnTo?: string }) => {
    if (options?.returnTo) {
      rememberNotificationsReturnTo(options.returnTo);
    }
    setOpen(true);
  }, []);

  const closeNotifications = useCallback(() => {
    setOpen(false);
    clearNotificationsReturnTo();
  }, []);

  const value = useMemo(
    () => ({
      open,
      openNotifications,
      closeNotifications,
    }),
    [open, openNotifications, closeNotifications],
  );

  return (
    <NotificationsOverlayContext.Provider value={value}>
      {children}
    </NotificationsOverlayContext.Provider>
  );
}

export function useNotificationsOverlay(): NotificationsOverlayContextValue {
  const value = useContext(NotificationsOverlayContext);
  if (!value) {
    throw new Error("useNotificationsOverlay must be used within NotificationsOverlayProvider");
  }
  return value;
}

/** Floating notifications — Sheet on mobile, right Drawer on desktop. */
export function NotificationsOverlayHost() {
  const { t } = useI18n();
  const { open, closeNotifications } = useNotificationsOverlay();
  const isDesktop = useMediaMin(NOTIFICATIONS_DESKTOP_MIN_PX);

  if (isDesktop) {
    return (
      <SideDrawer
        open={open}
        onClose={closeNotifications}
        title={t("notifications.title")}
        titleLeading={
          <ExitsCardTitleIcon icon={Bell} tone="violet" data-testid="notifications-title-icon" />
        }
        testId="notifications-drawer"
        closeLabel={t("personal.social.notificationsClose")}
        closeTestId="notifications-close"
        panelClassName="exits-side-drawer__panel--notifications"
      >
        <PersonalNotificationsPanel onNavigateAway={closeNotifications} />
      </SideDrawer>
    );
  }

  return (
    <BottomSheet
      open={open}
      onClose={closeNotifications}
      ariaLabel={t("notifications.title")}
      panelId="notifications-sheet-panel"
      testId="notifications-drawer"
      closeLabel={t("personal.social.notificationsClose")}
      closeTestId="notifications-close"
      presentation="sheet"
      panelClassName="exits-floating-sheet__panel personal-notifications-sheet"
      backdropClassName="exits-floating-sheet__backdrop bg-black/30"
      bodyClassName="!p-0 !overflow-hidden flex min-h-0 flex-col"
      header={
        <div
          className="exits-floating-sheet__header personal-notifications-sheet__header"
          data-testid="notifications-drawer-header"
        >
          <h2 className="personal-notifications-sheet__title-row">
            <ExitsCardTitleIcon icon={Bell} tone="violet" data-testid="notifications-title-icon" />
            <span className="personal-notifications-sheet__title">{t("notifications.title")}</span>
          </h2>
          <ExitsSheetCloseButton
            className="exits-floating-sheet__close"
            label={t("personal.social.notificationsClose")}
            testId="notifications-close"
            onClick={closeNotifications}
          />
        </div>
      }
    >
      <div className="exits-floating-sheet__body" data-testid="notifications-drawer-body">
        <PersonalNotificationsPanel onNavigateAway={closeNotifications} />
      </div>
    </BottomSheet>
  );
}
