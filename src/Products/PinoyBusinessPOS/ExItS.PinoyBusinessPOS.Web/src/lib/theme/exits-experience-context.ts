import { createContext, useContext } from "react";
import type { ExitsExperience } from "@/lib/theme/exits-experience";

export const ExitsExperienceContext = createContext<ExitsExperience | null>(null);

/** Current experience for portals and overlays. Null outside experience shells. */
export function useExitsExperience(): ExitsExperience | null {
  return useContext(ExitsExperienceContext);
}
