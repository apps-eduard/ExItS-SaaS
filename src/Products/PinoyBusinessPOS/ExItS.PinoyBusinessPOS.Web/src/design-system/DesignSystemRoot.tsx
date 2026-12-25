import { domAnimation, LazyMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { CalmContext } from "./motion/calm";
import "./design-system.css";

/**
 * Everything inside uses the ExItS Business Design System. Everything outside is untouched.
 * `calm` is the reduced-movement choice, which the application already reads from the person and the device.
 */
export function DesignSystemRoot({
  calm,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { calm: boolean; children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation}>
      <CalmContext.Provider value={calm}>
        <div {...props} className={className ? `ds ${className}` : "ds"}>
          {children}
        </div>
      </CalmContext.Provider>
    </LazyMotion>
  );
}
