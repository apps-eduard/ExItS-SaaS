import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PersonalAppearanceSheet } from "@/features/personal/appearance/PersonalAppearanceSheet";

type PersonalAppearanceApi = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openAppearance: () => void;
  closeAppearance: () => void;
};

const PersonalAppearanceContext = createContext<PersonalAppearanceApi | null>(null);

export function usePersonalAppearance(): PersonalAppearanceApi {
  const ctx = useContext(PersonalAppearanceContext);
  if (!ctx) {
    throw new Error("usePersonalAppearance requires PersonalAppearanceHost");
  }
  return ctx;
}

export function useOptionalPersonalAppearance(): PersonalAppearanceApi | null {
  return useContext(PersonalAppearanceContext);
}

type HostProps = {
  children: ReactNode;
};

/**
 * Authoritative Personal Appearance owner — production Preferences sheet
 * (independent Button / Field / Badge). Prefer this over PreferencesOverlay
 * and Studio AppearanceDrawer inside PersonalShell.
 */
export function PersonalAppearanceHost({ children }: HostProps) {
  const existing = useContext(PersonalAppearanceContext);
  const [open, setOpen] = useState(false);
  const openAppearance = useCallback(() => setOpen(true), []);
  const closeAppearance = useCallback(() => setOpen(false), []);

  const api = useMemo<PersonalAppearanceApi>(
    () => ({ open, setOpen, openAppearance, closeAppearance }),
    [closeAppearance, open, openAppearance],
  );

  if (existing) {
    return <>{children}</>;
  }

  return (
    <PersonalAppearanceContext.Provider value={api}>
      {children}
      <PersonalAppearanceSheet open={open} onOpenChange={setOpen} />
    </PersonalAppearanceContext.Provider>
  );
}
