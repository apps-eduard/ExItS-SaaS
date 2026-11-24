import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  MinusCircle,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  type ExitsSemanticAppearance,
  type ExitsSemanticTone,
} from "@/lib/design-system/exits-semantic-tones";
import { cn } from "@/lib/utils";

const TONE_ICONS: Record<ExitsSemanticTone, LucideIcon> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
  neutral: MinusCircle,
};

type AlertProps = React.ComponentProps<"div"> & {
  tone?: ExitsSemanticTone;
  appearance?: ExitsSemanticAppearance;
  /** Hide the leading icon (label text remains required for a11y). */
  hideIcon?: boolean;
};

function Alert({
  className,
  tone = "neutral",
  appearance = "soft",
  hideIcon = false,
  children,
  ...props
}: AlertProps) {
  const Icon = TONE_ICONS[tone];
  return (
    <div
      role="status"
      data-slot="alert"
      data-tone={tone}
      data-appearance={appearance}
      className={cn(className)}
      {...props}
    >
      {hideIcon ? (
        <span className="sr-only">{tone}</span>
      ) : (
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      )}
      <div className="min-w-0 space-y-1">{children}</div>
    </div>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn(className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="alert-description" className={cn(className)} {...props} />
  );
}

export { Alert, AlertTitle, AlertDescription };
export type { AlertProps };
