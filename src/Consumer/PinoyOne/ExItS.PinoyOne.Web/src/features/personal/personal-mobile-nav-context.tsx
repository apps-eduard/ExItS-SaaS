import { createContext, useContext, useMemo, type ReactNode } from "react";

type PersonalMobileNavContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openNav: () => void;
  closeNav: () => void;
  toggleNav: () => void;
};

const PersonalMobileNavContext = createContext<PersonalMobileNavContextValue | null>(null);

export function PersonalMobileNavProvider({
  open,
  setOpen,
  children,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  children: ReactNode;
}) {
  const value = useMemo<PersonalMobileNavContextValue>(
    () => ({
      open,
      setOpen,
      openNav: () => setOpen(true),
      closeNav: () => setOpen(false),
      toggleNav: () => setOpen(!open),
    }),
    [open, setOpen],
  );

  return (
    <PersonalMobileNavContext.Provider value={value}>{children}</PersonalMobileNavContext.Provider>
  );
}

export function usePersonalMobileNav(): PersonalMobileNavContextValue {
  const ctx = useContext(PersonalMobileNavContext);
  if (!ctx) {
    throw new Error("usePersonalMobileNav must be used within PersonalMobileNavProvider");
  }
  return ctx;
}
