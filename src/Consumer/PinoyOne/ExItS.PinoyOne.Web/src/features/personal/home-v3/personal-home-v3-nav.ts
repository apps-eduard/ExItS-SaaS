/**
 * Home V3 navigation model — derives routes/ordering from `personal-nav-config`.
 * Lucide icons for 2030 surfaces; destination parity preserved.
 */
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Bell,
  Briefcase,
  Building2,
  CheckSquare,
  Compass,
  CreditCard,
  Home,
  Link2,
  ListTodo,
  Menu,
  MoreHorizontal,
  Palette,
  Pencil,
  QrCode,
  Settings,
  Store,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  buildPersonalSidebarGroups,
  flattenPersonalNavItems,
  matchPersonalNavItem,
  PERSONAL_PRIMARY_NAV_ITEMS,
  type PersonalNavAccordionGroup,
  type PersonalNavGroupId,
  type PersonalNavItem,
  type PersonalNavItemId,
} from "@/features/personal/personal-nav-config";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";
import type { MessageKey } from "@/i18n/messages";

/** Canonical Personal Home path (Home V3). */
export const PERSONAL_HOME_V3_PATH = PERSONAL_HOME_HREF;

export type HomeV3NavItem = {
  id: PersonalNavItemId | "more" | "sidenav" | "switchBusiness";
  to?: string;
  labelKey: MessageKey;
  icon: LucideIcon;
  testId: string;
  matchPrefixes: string[];
  end?: boolean;
};

/** Canonical More directory route (fifth BottomNav tab). */
export const PERSONAL_MORE_PATH = "/personal/more";

export type HomeV3NavGroup =
  | { id: "primary"; items: readonly HomeV3NavItem[] }
  | {
      id: Exclude<PersonalNavGroupId, "primary">;
      titleKey: MessageKey;
      icon: LucideIcon;
      items: readonly HomeV3NavItem[];
    };

const LUCIDE_BY_ID: Record<PersonalNavItemId, LucideIcon> = {
  home: Home,
  utang: Wallet,
  todo: CheckSquare,
  orders: ListTodo,
  uiStandards: Palette,
  stores: Store,
  customerLinks: Link2,
  people: Users,
  notifications: Bell,
  invitations: UserPlus,
  qr: QrCode,
  workplaces: Briefcase,
  ownership: ArrowLeftRight,
  guide: Compass,
  profile: Pencil,
  startBusiness: Building2,
  subscriptions: CreditCard,
  preferences: Settings,
};

const GROUP_ICON: Record<Exclude<PersonalNavGroupId, "primary">, LucideIcon> = {
  commerce: Store,
  social: Users,
  business: Settings,
};

function mapItem(item: PersonalNavItem): HomeV3NavItem {
  if (item.id === "home") {
    return {
      id: "home",
      to: PERSONAL_HOME_V3_PATH,
      labelKey: item.labelKey,
      icon: LUCIDE_BY_ID.home,
      testId: "home-v3-nav-home",
      matchPrefixes: [PERSONAL_HOME_V3_PATH],
      end: true,
    };
  }
  return {
    id: item.id,
    to: item.to,
    labelKey: item.labelKey,
    icon: LUCIDE_BY_ID[item.id],
    testId: `home-v3-nav-${item.id}`,
    matchPrefixes: [...item.matchPrefixes],
    end: item.end,
  };
}

/**
 * BottomNav primary destinations: Home · Utang · To-do · Orders · More.
 * SideNav stays a separate floating accessory (`buildHomeV3SideNavTab`).
 */
export function buildHomeV3PrimaryNavItems(): readonly HomeV3NavItem[] {
  return [...PERSONAL_PRIMARY_NAV_ITEMS.map(mapItem), buildHomeV3MoreTab()];
}

/** Fifth dock tab — Ellipsis → `/personal/more`. */
export function buildHomeV3MoreTab(): HomeV3NavItem {
  return {
    id: "more",
    to: PERSONAL_MORE_PATH,
    labelKey: "personal.nav.more",
    icon: MoreHorizontal,
    testId: "home-v3-nav-more",
    matchPrefixes: [PERSONAL_MORE_PATH],
  };
}

/** Circular accessory — Menu ↔ X morph opens the existing SideNav drawer. */
export function buildHomeV3SideNavTab(): HomeV3NavItem {
  return {
    id: "sidenav",
    labelKey: "shell.openNavigation",
    icon: Menu,
    testId: "home-v3-nav-sidenav",
    matchPrefixes: [],
  };
}

/** Full sidebar / More sheet groups — same hierarchy as personal-nav-config. */
export function buildHomeV3SidebarGroups(): readonly HomeV3NavGroup[] {
  return buildPersonalSidebarGroups().map((group): HomeV3NavGroup => {
    if (group.id === "primary") {
      return { id: "primary", items: group.items.map(mapItem) };
    }
    const accordion = group as PersonalNavAccordionGroup;
    const groupId = accordion.id as Exclude<PersonalNavGroupId, "primary">;
    return {
      id: groupId,
      titleKey: accordion.titleKey,
      icon: GROUP_ICON[groupId],
      items: accordion.items.map(mapItem),
    };
  });
}

export function flattenHomeV3NavItems(
  groups: readonly HomeV3NavGroup[],
): readonly HomeV3NavItem[] {
  const items: HomeV3NavItem[] = [];
  for (const group of groups) {
    items.push(...group.items);
  }
  return items;
}

export function matchHomeV3NavItem(
  pathname: string,
  items: ReadonlyArray<HomeV3NavItem>,
): PersonalNavItemId | "more" | null {
  const more = items.find((i) => i.id === "more" && i.to);
  if (more?.to) {
    for (const prefix of more.matchPrefixes) {
      if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
        return "more";
      }
    }
  }

  const asPersonal = items
    .filter(
      (i): i is HomeV3NavItem & { to: string; id: PersonalNavItemId } =>
        Boolean(i.to) &&
        i.id !== "more" &&
        i.id !== "sidenav" &&
        i.id !== "switchBusiness",
    )
    .map(
      (i) =>
        ({
          id: i.id,
          to: i.to,
          labelKey: i.labelKey,
          icon: LUCIDE_BY_ID[i.id] as unknown as PersonalNavItem["icon"],
          testId: i.testId,
          matchPrefixes: i.matchPrefixes,
          end: i.end,
        }) satisfies PersonalNavItem,
    );
  return matchPersonalNavItem(pathname, asPersonal);
}

export function homeV3AccordionGroups(
  groups: readonly HomeV3NavGroup[],
): Exclude<HomeV3NavGroup, { id: "primary" }>[] {
  return groups.filter((g): g is Exclude<HomeV3NavGroup, { id: "primary" }> => g.id !== "primary");
}

/** Re-export flatten helper for tests comparing against production config. */
export function productionFlattenedIds(): PersonalNavItemId[] {
  return flattenPersonalNavItems(buildPersonalSidebarGroups()).map((i) => i.id);
}
