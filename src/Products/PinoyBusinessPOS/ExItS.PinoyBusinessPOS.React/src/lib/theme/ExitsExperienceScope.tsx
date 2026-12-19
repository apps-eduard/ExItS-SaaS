import { useMemo, type ReactNode } from "react";
import type { ExitsExperience } from "@/lib/theme/exits-experience";
import { ExitsExperienceContext } from "@/lib/theme/exits-experience-context";

/** Context-only provider — put `data-exits-experience` on the shell root element. */
export function ExitsExperienceProvider({
  experience,
  children,
}: {
  experience: ExitsExperience;
  children: ReactNode;
}) {
  const value = useMemo(() => experience, [experience]);
  return (
    <ExitsExperienceContext.Provider value={value}>{children}</ExitsExperienceContext.Provider>
  );
}
