import { useMemo } from "react";
import { MoreHorizontal } from "lucide-react";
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
  STUDIO_NAV,
  type StudioSectionId,
} from "@/features/shadcn-standards/design-studio/studio-nav";
import { studioSectionHref } from "@/features/shadcn-standards/design-studio/studio-section-url";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";

type Props = {
  section: StudioSectionId;
  onNavigate: (id: StudioSectionId) => void;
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
  onNavigate: (id: StudioSectionId) => void;
  onOpenMore: () => void;
}) {
  const controls = useDesignStudioControls();
  const primaryActive = PRIMARY_IDS.has(section);
  const activeId = primaryActive ? section : "more";

  const items = useMemo<ExitsMobileNavItem[]>(
    () => [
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
  onNavigate,
  moreOpen,
  onMoreOpenChange,
}: Props) {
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
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className="exits-design-studio__nav-btn"
                data-active={active}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  onMoreOpenChange(false);
                }}
              >
                <Icon className="exits-design-studio__nav-icon" aria-hidden />
                <span className="exits-design-studio__nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
