import { createContext, useContext, type ReactNode } from "react";
import type { InputFocusMotion } from "@/components/shadcn/input-focus-motion";
import {
  FIELD_FOCUS_MOTION_DEFAULT,
  resolveFieldFocusMotion,
  type FieldFocusMotionProp,
} from "@/features/ui-standards/field-focus-global-default";

/**
 * Runtime Auto inheritance for field focus motion.
 * Design Studio sets this once; every focusMotion="auto" field updates.
 * Production trees omit the provider → locked FIELD_FOCUS_MOTION_DEFAULT.
 */
const ExitsFieldFocusContext = createContext<InputFocusMotion | null>(null);

export function ExitsFieldFocusProvider({
  value,
  children,
}: {
  value: InputFocusMotion;
  children: ReactNode;
}) {
  return (
    <ExitsFieldFocusContext.Provider value={value}>
      {children}
    </ExitsFieldFocusContext.Provider>
  );
}

export function useExitsFieldFocusMotion(): InputFocusMotion | null {
  return useContext(ExitsFieldFocusContext);
}

/** Resolve prop + inherited Studio/global → concrete preset. */
export function useResolvedFieldFocusMotion(
  prop: FieldFocusMotionProp | InputFocusMotion | null | undefined = "auto",
): InputFocusMotion {
  const inherited = useExitsFieldFocusMotion();
  return resolveFieldFocusMotion(
    prop as FieldFocusMotionProp | null | undefined,
    inherited ?? FIELD_FOCUS_MOTION_DEFAULT,
  ) as InputFocusMotion;
}
