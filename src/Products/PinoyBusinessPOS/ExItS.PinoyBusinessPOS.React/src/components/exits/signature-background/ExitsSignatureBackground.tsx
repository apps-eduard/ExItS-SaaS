import { useId } from "react";
import { cn } from "@/lib/utils";
import "@/components/exits/signature-background/exits-signature-background.css";

export type ExitsSignatureBackgroundProps = {
  className?: string;
  /** Test id for Studio / e2e */
  testId?: string;
};

/**
 * Signature Silk Ribbon canvas — continuous PersonalShell background artwork.
 * Pointer-events none; stationary while content scrolls. Geometry locked.
 */
export function ExitsSignatureBackground({
  className,
  testId = "exits-signature-background",
}: ExitsSignatureBackgroundProps) {
  const id = useId();
  const ribbonId = `${id}-silk-ribbon`;
  const highlightId = `${id}-silk-highlight`;

  return (
    <div
      className={cn("exits-signature-background", className)}
      aria-hidden="true"
      data-testid={testId}
    >
      <svg
        className="exits-signature-background__artwork"
        viewBox="0 0 390 240"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={ribbonId} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--signature-primary)" stopOpacity="0.03" />
            <stop offset="65%" stopColor="var(--signature-primary)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="var(--signature-primary)" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={highlightId} x1="0" y1="0.6" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop
              offset="65%"
              stopColor="#ffffff"
              stopOpacity="var(--signature-silk-middle)"
            />
            <stop
              offset="100%"
              stopColor="#ffffff"
              stopOpacity="var(--signature-silk-end)"
            />
          </linearGradient>
        </defs>

        <path
          d="
            M-50 20
            C90 190 285 147 340 -45
            L430 -45
            C340 220 140 237 -50 83
            Z
          "
          fill={`url(#${ribbonId})`}
        />
        <path
          d="
            M-50 42
            C93 198 273 129 310 -40
            L370 -40
            C325 178 125 219 -50 66
            Z
          "
          fill={`url(#${highlightId})`}
        />
        <path
          d="
            M-30 72
            C130 226 309 153 380 -22
          "
          fill="none"
          stroke="#ffffff"
          strokeOpacity="var(--signature-silk-line)"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}
