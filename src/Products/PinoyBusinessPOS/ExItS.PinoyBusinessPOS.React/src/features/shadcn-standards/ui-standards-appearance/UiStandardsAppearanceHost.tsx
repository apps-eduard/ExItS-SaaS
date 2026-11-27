import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import { AppearanceDrawer } from "@/features/shadcn-standards/design-studio/AppearanceDrawer";
import { DesignStudioControlsProvider } from "@/features/shadcn-standards/design-studio/studio-controls";
import { StudioDesignSystemSync } from "@/features/shadcn-standards/ui-standards-appearance/StudioDesignSystemSync";
import { UiStandardsAppearanceTrigger } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceTrigger";
import "@/features/shadcn-standards/ui-standards-appearance/ui-standards-appearance.css";

type UiStandardsAppearanceApi = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const UiStandardsAppearanceContext = createContext<UiStandardsAppearanceApi | null>(null);

export function useUiStandardsAppearance(): UiStandardsAppearanceApi {
  const ctx = useContext(UiStandardsAppearanceContext);
  if (!ctx) {
    throw new Error("useUiStandardsAppearance requires UiStandardsAppearanceHost");
  }
  return ctx;
}

export function useOptionalUiStandardsAppearance(): UiStandardsAppearanceApi | null {
  return useContext(UiStandardsAppearanceContext);
}

type HostProps = {
  children: ReactNode;
  /** Mount DesignStudioControlsProvider when the tree is not already wrapped. */
  provideControls?: boolean;
  /** Apply Studio Appearance tokens to the document (and restore Preferences on leave). */
  syncDesignSystem?: boolean;
  /** Fixed FAB trigger — skip when the page already mounts UiStandardsAppearanceTrigger. */
  floatingTrigger?: boolean;
  /** Seed Studio theme/palette from production Preferences (Personal Home). */
  seedFromPreferences?: boolean;
};

function UiStandardsAppearanceHostInner({
  children,
  syncDesignSystem = false,
  floatingTrigger = false,
}: Omit<HostProps, "provideControls">) {
  const [open, setOpen] = useState(false);
  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);

  const api = useMemo<UiStandardsAppearanceApi>(
    () => ({ open, setOpen, openDrawer, closeDrawer }),
    [closeDrawer, open, openDrawer],
  );

  return (
    <UiStandardsAppearanceContext.Provider value={api}>
      <TooltipProvider delayDuration={200}>
        {syncDesignSystem ? <StudioDesignSystemSync /> : null}
        {children}
        {floatingTrigger ? (
          <div className="ui-standards-appearance-trigger-slot">
            <UiStandardsAppearanceTrigger floating />
          </div>
        ) : null}
        <AppearanceDrawer open={open} onOpenChange={setOpen} />
      </TooltipProvider>
    </UiStandardsAppearanceContext.Provider>
  );
}

/**
 * Single DEV host for UI Standards Appearance: one drawer, one state owner,
 * optional floating trigger. Nested hosts reuse the outer context (no duplicates).
 * Production builds render children only (`import.meta.env.DEV`).
 */
export function UiStandardsAppearanceHost({
  children,
  provideControls = false,
  syncDesignSystem = false,
  floatingTrigger = false,
  seedFromPreferences = false,
}: HostProps) {
  const existing = useContext(UiStandardsAppearanceContext);

  if (!import.meta.env.DEV) {
    return <>{children}</>;
  }

  if (existing) {
    return <>{children}</>;
  }

  const inner = (
    <UiStandardsAppearanceHostInner
      syncDesignSystem={syncDesignSystem}
      floatingTrigger={floatingTrigger}
    >
      {children}
    </UiStandardsAppearanceHostInner>
  );

  if (provideControls) {
    return (
      <DesignStudioControlsProvider seedFromPreferences={seedFromPreferences}>
        {inner}
      </DesignStudioControlsProvider>
    );
  }

  return inner;
}
