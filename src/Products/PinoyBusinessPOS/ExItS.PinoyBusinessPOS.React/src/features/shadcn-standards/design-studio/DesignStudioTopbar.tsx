import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { House, LogOut, Menu, PanelsTopLeft, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/shadcn/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/shadcn/breadcrumb";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Separator } from "@/components/shadcn/separator";
import {
  studioSectionLabel,
  type StudioSectionId,
} from "@/features/shadcn-standards/design-studio/studio-nav";
import { UiStandardsAppearanceTrigger } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceTrigger";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";
import { usePersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import { deriveUserInitials, resolveUserDisplayName } from "@/lib/user-display";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

type Props = {
  section: StudioSectionId;
  onOpenDrawer: () => void;
  onOpenCommand: () => void;
};

export function DesignStudioTopbar({ section, onOpenDrawer, onOpenCommand }: Props) {
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();
  const { status, session, signOut } = useSession();
  const { clearBoundWorkspace } = useWorkspace();
  const avatarSrc = profilePhotoSrc(usePersonalAvatarPhoto());

  const authenticated = status === "authenticated" && session != null;
  const displayName = authenticated ? resolveUserDisplayName(session) : "";
  const email = authenticated ? session.email?.trim() || null : null;
  const initials = authenticated ? deriveUserInitials(session) : "";

  async function handleSignOut() {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    const result = await signOut();
    if (!result.ok) {
      setSigningOut(false);
      return;
    }
    clearBoundWorkspace();
    navigate(result.nextRoute, { replace: true });
  }

  return (
    <header className="exits-design-studio__topbar">
      <Button
        type="button"
        size="icon"
        variant="outline"
        className="lg:hidden"
        aria-label="Open studio menu"
        onClick={onOpenDrawer}
      >
        <Menu className="size-4" aria-hidden />
      </Button>

      <Breadcrumb className="hidden min-w-0 sm:block">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/ui-standards/shadcn">Studio</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{studioSectionLabel(section)}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="exits-design-studio__topbar-spacer" />

      <Button
        type="button"
        size="sm"
        variant="outline"
        className="hidden md:inline-flex"
        onClick={onOpenCommand}
      >
        <Search className="size-4" aria-hidden />
        Search
        <kbd className="ml-1 rounded border border-border px-1 text-[0.65rem] text-muted-foreground">
          /
        </kbd>
      </Button>

      <UiStandardsAppearanceTrigger />

      <Separator orientation="vertical" className="hidden h-6 sm:block" />

      {authenticated ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-2 px-1.5"
              aria-label={`Account menu: ${displayName || "Signed in"}`}
              data-testid="design-studio-profile-menu"
            >
              <Avatar className="size-7">
                {avatarSrc ? <AvatarImage src={avatarSrc} alt="" /> : null}
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {initials || "?"}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[10rem] truncate text-sm lg:inline">
                {displayName || "Signed in"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} collisionPadding={12} className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col gap-0.5">
                <span className="truncate text-sm font-medium">{displayName || "Signed in"}</span>
                {email ? (
                  <span className="truncate text-xs font-normal text-muted-foreground">{email}</span>
                ) : null}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to={PERSONAL_HOME_HREF} data-testid="design-studio-nav-home">
                <House className="size-4" aria-hidden />
                Home
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/ui-standards/shadcn" data-testid="design-studio-nav-studio">
                <PanelsTopLeft className="size-4" aria-hidden />
                Design Studio
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={signingOut}
              data-testid="design-studio-sign-out"
              onSelect={(event) => {
                event.preventDefault();
                void handleSignOut();
              }}
            >
              <LogOut className="size-4" aria-hidden />
              {signingOut ? "Signing out…" : "Sign Out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button size="sm" variant="outline" asChild data-testid="design-studio-sign-in">
          <Link to="/sign-in">Sign In</Link>
        </Button>
      )}
    </header>
  );
}
