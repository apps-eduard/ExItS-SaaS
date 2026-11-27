import { useMemo } from "react";
import { House, MoreHorizontal } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/sheet";
import {
  ExitsMobileBottomNav,
  type ExitsMobileNavItem,
} from "@/components/exits/mobile-nav";
import {
  STUDIO_COMPONENT_NAV,
  type StudioComponentId,
  type StudioNavigateHandler,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";
import {
  STUDIO_NAV,
  type StudioSectionId,
} from "@/features/shadcn-standards/design-studio/studio-nav";
import { studioSectionHref } from "@/features/shadcn-standards/design-studio/studio-section-url";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";

type DrawerProps = {
  section: StudioSectionId;
  component?: StudioComponentId | null;
  onNavigate: StudioNavigateHandler;
  moreOpen: boolean;
  onMoreOpenChange: (open: boolean) => void;
};

/** Primary dock destinations — first three mobilePrimary entries. */
export const STUDIO_MOBILE_PRIMARY = STUDIO_NAV.filter(
  (item) => item.mobilePrimary,
).slice(0, 3);

const PRIMARY_IDS = new Set(STUDIO_MOBILE_PRIMARY.map((item) => item.id));

export function DesignStudioMobileDock({
  section,
  onOpenMore,
}: {
  section: StudioSectionId;
  onNavigate: StudioNavigateHandler;
  onOpenMore: () => void;
}) {
  const controls = useDesignStudioControls();
  const primaryActive = PRIMARY_IDS.has(section);
  const activeId = primaryActive ? section : "more";

  const items = useMemo<ExitsMobileNavItem[]>(
    () => [
      {
        id: "personal-home",
        label: "Home",
        ariaLabel: "Personal Home",
        icon: House,
        to: PERSONAL_HOME_HREF,
      },
      ...STUDIO_MOBILE_PRIMARY.map((item) => ({
        id: item.id,
        label: item.label.split(" ")[0] ?? item.label,
        ariaLabel: item.label,
        icon: item.icon,
        to: studioSectionHref(item.id),
      })),
      {
        id: "more",
        label: "More",
        icon: MoreHorizontal,
        ariaLabel: "More studio sections",
        onSelect: onOpenMore,
      },
    ],
    [onOpenMore],
  );

  const density =
    controls.density === "compact"
      ? "compact"
      : controls.density === "spacious"
        ? "spacious"
        : "comfortable";

  return (
    <ExitsMobileBottomNav
      items={items}
      activeId={activeId}
      layoutId="studio-mobile-dock"
      ariaLabel="Studio mobile navigation"
      testId="studio-mobile-nav"
      reduceMotion={controls.reducedMotionPreview}
      density={density}
      className="exits-design-studio__dock"
      hideOnDesktop
    />
  );
}

export function DesignStudioMobileDrawer({
  section,
  component = null,
  onNavigate,
  moreOpen,
  onMoreOpenChange,
}: DrawerProps) {
  return (
    <Sheet open={moreOpen} onOpenChange={onMoreOpenChange}>
      <SheetContent side="left" className="w-[min(20rem,88vw)] p-0">
        <SheetHeader className="border-b border-border p-4 text-left">
          <SheetTitle>Studio sections</SheetTitle>
          <SheetDescription>Secondary navigation for tablet and mobile.</SheetDescription>
        </SheetHeader>
        <nav className="exits-design-studio__nav p-3" aria-label="Studio drawer navigation">
          {STUDIO_NAV.map((item) => {
            const Icon = item.icon;
            const active = section === item.id && !(item.id === "components" && component);
            return (
              <div key={item.id}>
                <button
                  type="button"
                  className="exits-design-studio__nav-btn"
                  data-active={active}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    onNavigate(item.id, item.id === "components" ? null : undefined);
                    if (item.id !== "components") onMoreOpenChange(false);
                  }}
                >
                  <Icon className="exits-design-studio__nav-icon" aria-hidden />
                  <span className="exits-design-studio__nav-label">{item.label}</span>
                </button>
                {item.id === "components" ? (
                  <div
                    className="ms-6 mb-2 flex flex-col gap-0.5 border-s border-border ps-2"
                    data-testid="studio-mobile-components-submenu"
                  >
                    {STUDIO_COMPONENT_NAV.map((sub) => {
                      const subActive =
                        section === "components" && component === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          className="exits-design-studio__nav-btn text-sm"
                          data-active={subActive}
                          aria-current={subActive ? "page" : undefined}
                          data-testid={`studio-mobile-component-${sub.id}`}
                          onClick={() => {
                            onNavigate("components", sub.id);
                            onMoreOpenChange(false);
                          }}
                        >
                          <span className="exits-design-studio__nav-label">
                            {sub.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
