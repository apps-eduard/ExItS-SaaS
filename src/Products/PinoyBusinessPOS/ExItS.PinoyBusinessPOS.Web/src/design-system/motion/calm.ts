import { createContext, useContext } from "react";

export const CalmContext = createContext(false);

/** True when the person or the device asks for less movement. */
export function useCalm(): boolean {
  return useContext(CalmContext);
}
