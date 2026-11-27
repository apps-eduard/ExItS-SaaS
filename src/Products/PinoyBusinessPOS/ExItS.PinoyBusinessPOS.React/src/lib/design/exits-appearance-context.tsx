"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ExitsAppearanceTokens } from "@/lib/design/exits-token-inheritance";

const ExitsAppearanceContext = createContext<ExitsAppearanceTokens | null>(null);

/**
 * Optional appearance tokens for Auto size/density/shape resolution.
 * Design Studio provides these from Appearance drawer controls.
 * Product screens may omit the provider — components keep their defaults.
 */
export function ExitsAppearanceProvider({
  value,
  children,
}: {
  value: ExitsAppearanceTokens;
  children: ReactNode;
}) {
  return (
    <ExitsAppearanceContext.Provider value={value}>
      {children}
    </ExitsAppearanceContext.Provider>
  );
}

export function useExitsAppearance(): ExitsAppearanceTokens | null {
  return useContext(ExitsAppearanceContext);
}
