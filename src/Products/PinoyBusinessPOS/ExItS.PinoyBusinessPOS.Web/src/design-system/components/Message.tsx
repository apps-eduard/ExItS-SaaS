import { CircleAlert, CircleCheck, Info, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

const ICON = { danger: CircleAlert, success: CircleCheck, info: Info, offline: WifiOff } as const;

/** Inline message (D-022). An error is announced at once, everything else when the reader is ready. */
export function Message({
  tone,
  title,
  children,
  testId,
}: {
  tone: keyof typeof ICON;
  title?: string;
  children?: ReactNode;
  testId?: string;
}) {
  const Icon = ICON[tone];
  return (
    <div className="ds-message" data-tone={tone} role={tone === "danger" ? "alert" : "status"} data-testid={testId}>
      <Icon aria-hidden />
      <div>
        {title ? <p className="ds-message-title">{title}</p> : null}
        {children}
      </div>
    </div>
  );
}
