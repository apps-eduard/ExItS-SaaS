import type { ExitsSemanticTone } from "@/lib/design-system/exits-semantic-tones";
import { cn } from "@/lib/utils";

type Props = {
  tone: ExitsSemanticTone;
  label: string;
  className?: string;
  testId?: string;
};

/** Status text + color dot — never color alone. */
export function ExitsStatusIndicator({
  tone,
  label,
  className,
  testId = "exits-status-indicator",
}: Props) {
  return (
    <span
      data-slot="status-indicator"
      data-tone={tone}
      data-testid={testId}
      className={cn(className)}
    >
      <span data-slot="status-dot" data-tone={tone} aria-hidden />
      <span>{label}</span>
    </span>
  );
}
