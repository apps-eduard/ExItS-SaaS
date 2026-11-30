import {
  Building2,
  ChevronDown,
  Home,
  LogOut,
  QrCode,
  RefreshCw,
  Settings,
  User,
  UserPen,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu as LegacyDropdownMenu,
  MenuHeader,
  MenuItem,
  MenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  ExitsUserButton,
  type ExitsUserButtonAction,
} from "@/components/exits/ExitsUserButton";
import { useI18n } from "@/i18n/I18nProvider";
import { useSession } from "@/session/SessionProvider";
import { sessionAccountClass, isOrganizationContextLocked } from "@/session/account-class";
import { ensurePersonalSessionProfile } from "@/session/ensure-personal-profile";
import {
  ACCOUNT_CONTEXT_SWITCH_PATH,
  PERSONAL_BUSINESSES_PATH,
  useSwitchToBusiness,
} from "@/workspace/use-switch-to-business";
import { useWorkspace } from "@/workspace/WorkspaceProvider";
import { resolveAuthenticatedRoleLabelKey } from "@/lib/authenticated-role-label";
import { usePersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import { deriveUserInitials, resolveUserDisplayName } from "@/lib/user-display";
import { cn } from "@/lib/cn";
import "@/components/exits/account-menu.css";

type AccountMenuProps = {
  signingOut: boolean;
  onSignOut: () => void;
  compact?: boolean;
  /** Personal Top Bar — ExitsUserButton shared-layout morph. */
  variant?: "default" | "home";
  /** Studio / preview — no real navigation or sign-out. */
  demo?: boolean;
  demoDisplayName?: string;
  demoEmail?: string;
  demoAvatarSrc?: string | null;
  className?: string;
};

function experienceLabel(
  experience: string | undefined,
  t: (
    key: "experience.manageBusiness" | "experience.operations" | "experience.startSelling",
  ) => string,
): string | null {
  if (experience === "manage_business") {
    return t("experience.manageBusiness");
  }
  if (experience === "operations") {
    return t("experience.operations");
  }
  if (experience === "start_selling") {
    return t("experience.startSelling");
  }
  return null;
}

export function AccountMenu({
  signingOut,
  onSignOut,
  compact = false,
  variant = "default",
  demo = false,
  demoDisplayName,
  demoEmail,
  demoAvatarSrc,
  className,
}: AccountMenuProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { session, refreshSession } = useSession();
  const { sessionGrant, boundWorkspace, clearBoundWorkspace, workspaces } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [switchingPersonal, setSwitchingPersonal] = useState(false);
  const {
    canSwitch: canSwitchToBusiness,
    switching: switchingBusiness,
    switchToBusiness,
    online: businessSwitchOnline,
  } = useSwitchToBusiness();

  const liveDisplayName = resolveUserDisplayName(session) || t("account.signedIn");
  const displayName = demo && demoDisplayName ? demoDisplayName : liveDisplayName;
  const email =
    demo && demoEmail !== undefined
      ? demoEmail
      : (session?.email?.trim() || null);
  const initials =
    (demo
      ? displayName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() ?? "")
          .join("")
      : deriveUserInitials(session)) || "U";
  const liveAvatarSrc = profilePhotoSrc(usePersonalAvatarPhoto());
  const avatarSrc = demo ? (demoAvatarSrc ?? null) : liveAvatarSrc;
  const roleLabelKey = resolveAuthenticatedRoleLabelKey(session, sessionGrant);
  const roleLabel = roleLabelKey ? t(roleLabelKey) : null;
  const currentExperience = experienceLabel(boundWorkspace?.experience, t);
  const canReturnToPersonal =
    !demo &&
    sessionAccountClass(session) === "Organization" &&
    !isOrganizationContextLocked(session);
  const canSwitchBusiness = canReturnToPersonal && workspaces.length > 1;
  const isPersonal = demo || sessionAccountClass(session) === "Personal";
  const showSwitchToBusiness = isPersonal && (demo ? true : canSwitchToBusiness);
  const isHome = variant === "home";
  const accountLabel = `${t("account.menu")}: ${displayName}`;

  const go = (path: string) => {
    setOpen(false);
    if (!demo) navigate(path);
  };

  const switchToPersonal = async () => {
    if (demo || switchingPersonal) return;
    setSwitchingPersonal(true);
    navigate(ACCOUNT_CONTEXT_SWITCH_PATH, { replace: true });
    try {
      const result = await ensurePersonalSessionProfile({ session, refreshSession });
      if (!result.ok) {
        navigate("/workspace", { replace: true });
        return;
      }
      clearBoundWorkspace();
      navigate("/personal/home", { replace: true });
    } finally {
      setSwitchingPersonal(false);
    }
  };

  const handleSignOut = () => {
    setOpen(false);
    if (!demo) onSignOut();
  };

  /* —— Personal TopBar: ExitsUserButton shared-layout morph —— */
  if (isHome) {
    const personalActions: ExitsUserButtonAction[] = [
      {
        id: "profile",
        label: t("account.myProfile"),
        Icon: UserRound,
        testId: "account-my-profile",
        onSelect: () => go("/personal/profile"),
      },
      {
        id: "settings",
        label: t("account.settings"),
        Icon: Settings,
        testId: "account-settings",
        onSelect: () => go("/settings/preferences"),
      },
      {
        id: "qr",
        label: t("personal.social.qrTitle"),
        Icon: QrCode,
        testId: "account-my-qr",
        onSelect: () => go("/personal/my-qr"),
      },
    ];
    if (showSwitchToBusiness) {
      personalActions.push({
        id: "switch-business",
        label: switchingBusiness
          ? t("personal.more.switchingBusiness")
          : t("personal.more.switchToBusiness"),
        Icon: Building2,
        testId: "account-switch-to-business",
        disabled: !demo && (switchingBusiness || !businessSwitchOnline),
        onSelect: () => {
          if (demo) return;
          void switchToBusiness();
        },
      });
    }
    personalActions.push({
      id: "sign-out",
      label: signingOut ? t("topbar.signingOut") : t("topbar.signOut"),
      Icon: LogOut,
      testId: "account-sign-out",
      disabled: signingOut,
      destructive: true,
      onSelect: handleSignOut,
    });

    return (
      <ExitsUserButton
        className={className}
        displayName={displayName}
        email={email}
        initials={initials}
        avatarSrc={avatarSrc}
        actions={personalActions}
        open={open}
        onOpenChange={setOpen}
        triggerLabel={accountLabel}
        testId="account-menu"
      />
    );
  }

  /* —— Default / compact: existing legacy dropdown (Org / App shells) —— */
  return (
    <LegacyDropdownMenu
      align="end"
      open={open}
      onOpenChange={setOpen}
      menuLabel={accountLabel}
      trigger={({ id, expanded, controls, onClick, onKeyDown }) => (
        <button
          id={id}
          type="button"
          data-testid="account-menu-trigger"
          data-variant="default"
          className={cn(
            compact
              ? "app-top-bar__avatar inline-flex size-11 min-w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors duration-[var(--exits-motion-fast)] hover:bg-[var(--exits-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              : "inline-flex min-h-[var(--exits-touch-target-min)] items-center gap-2 rounded-full border border-border bg-surface px-1.5 py-1 text-foreground transition-colors duration-[var(--exits-motion-fast)] hover:bg-[var(--exits-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-2.5",
            expanded && "bg-[var(--exits-surface-muted)]",
            className,
          )}
          aria-haspopup="menu"
          aria-expanded={expanded}
          aria-controls={controls}
          aria-label={accountLabel}
          title={displayName}
          onClick={onClick}
          onKeyDown={onKeyDown}
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-[length:var(--exits-text-xs)] font-bold text-primary-foreground"
            aria-hidden="true"
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt=""
                className="size-8 object-cover"
                data-testid="account-menu-avatar-photo"
              />
            ) : initials ? (
              initials
            ) : (
              <User className="size-4" aria-hidden="true" />
            )}
          </span>
          {!compact ? (
            <>
              <span className="hidden max-w-[9rem] truncate text-[length:var(--exits-text-sm)] font-semibold lg:inline">
                {displayName}
              </span>
              <ChevronDown
                className="hidden size-3.5 shrink-0 text-muted sm:block"
                aria-hidden="true"
              />
            </>
          ) : null}
        </button>
      )}
    >
      <MenuHeader>
        <p className="m-0 truncate text-[length:var(--exits-text-sm)] font-semibold text-foreground">
          {displayName}
        </p>
        {roleLabel ? (
          <p
            className="m-0 mt-0.5 truncate text-[length:var(--exits-text-xs)] font-semibold text-muted"
            data-testid="account-menu-role"
          >
            {roleLabel}
          </p>
        ) : null}
        {boundWorkspace ? (
          <div className="mt-1 space-y-0.5 text-[length:var(--exits-text-xs)] text-muted">
            <p className="m-0 truncate">
              {boundWorkspace.organizationDisplayName}
              {boundWorkspace.branchName ? ` · ${boundWorkspace.branchName}` : ""}
            </p>
            {currentExperience ? (
              <p className="m-0 truncate">
                {t("experience.current")}: {currentExperience}
              </p>
            ) : null}
          </div>
        ) : null}
      </MenuHeader>
      {showSwitchToBusiness ? (
        <>
          <MenuItem
            data-testid="account-switch-to-business"
            disabled={switchingBusiness || !businessSwitchOnline}
            onSelect={() => {
              setOpen(false);
              void switchToBusiness();
            }}
          >
            <Building2 className="size-4 shrink-0" aria-hidden="true" />
            {switchingBusiness
              ? t("personal.more.switchingBusiness")
              : t("personal.more.switchToBusiness")}
          </MenuItem>
          {!businessSwitchOnline ? (
            <p className="px-3 pb-1 text-[length:var(--exits-text-xs)] text-muted">
              {t("offline.requiredContextSwitch")}
            </p>
          ) : null}
          <MenuSeparator />
        </>
      ) : null}
      {boundWorkspace && canSwitchBusiness ? (
        <MenuItem
          data-testid="account-switch-business"
          disabled={switchingPersonal}
          onSelect={() => {
            setOpen(false);
            void (async () => {
              setSwitchingPersonal(true);
              navigate(ACCOUNT_CONTEXT_SWITCH_PATH, { replace: true });
              try {
                const result = await ensurePersonalSessionProfile({ session, refreshSession });
                if (!result.ok) {
                  navigate("/workspace", { replace: true });
                  return;
                }
                clearBoundWorkspace();
                navigate(PERSONAL_BUSINESSES_PATH, { replace: true });
              } finally {
                setSwitchingPersonal(false);
              }
            })();
          }}
        >
          <Building2 className="size-4 shrink-0" aria-hidden="true" />
          {t("account.switchBusiness")}
        </MenuItem>
      ) : null}
      {boundWorkspace ? (
        <>
          <MenuItem
            onSelect={() => {
              setOpen(false);
              clearBoundWorkspace();
              navigate("/workspace");
            }}
          >
            <RefreshCw className="size-4 shrink-0" aria-hidden="true" />
            {t("workspace.switchExperience")}
          </MenuItem>
          <MenuSeparator />
        </>
      ) : null}
      {canReturnToPersonal ? (
        <>
          <MenuItem
            disabled={switchingPersonal}
            onSelect={() => {
              setOpen(false);
              void switchToPersonal();
            }}
          >
            <Home className="size-4 shrink-0" aria-hidden="true" />
            {switchingPersonal ? t("account.switchingPersonal") : t("account.switchToPersonal")}
          </MenuItem>
          <MenuSeparator />
        </>
      ) : null}
      {isPersonal ? (
        <MenuItem
          data-testid="account-edit-profile"
          onSelect={() => {
            setOpen(false);
            navigate("/personal/profile?edit=1");
          }}
        >
          <UserPen className="size-4 shrink-0" aria-hidden="true" />
          {t("topbar.editProfile")}
        </MenuItem>
      ) : null}
      {isPersonal ? <MenuSeparator /> : null}
      <MenuItem
        destructive
        disabled={signingOut}
        onSelect={() => {
          setOpen(false);
          onSignOut();
        }}
      >
        <LogOut className="size-4 shrink-0" aria-hidden="true" />
        {signingOut ? t("topbar.signingOut") : t("topbar.signOut")}
      </MenuItem>
    </LegacyDropdownMenu>
  );
}
