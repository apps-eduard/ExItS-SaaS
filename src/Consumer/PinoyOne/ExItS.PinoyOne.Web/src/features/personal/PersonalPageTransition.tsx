import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import {
  resolvePersonalPageTransition,
  type PersonalPageTransitionKind,
} from "@/features/personal/personal-page-transitions";
import { usePreferences } from "@/hooks/usePreferences";
import { cn } from "@/lib/cn";
import "@/features/personal/personal-page-transitions.css";

export type PersonalPageTransitionProps = {
  children: ReactNode;
  /** OS / shell reduced-motion flag */
  reduceMotion?: boolean;
  className?: string;
};

function usePrefersReducedMotionLive(): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return matches;
}

/**
 * Shell-owned enter transition for Personal routed content.
 * Top Bar / Sidebar / Bottom Nav stay outside this wrapper.
 * Uses native CSS keyframes; no exit delay before the next page.
 */
export function PersonalPageTransition({
  children,
  reduceMotion = false,
  className,
}: PersonalPageTransitionProps) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { preferences } = usePreferences();
  const prefersReduceLive = usePrefersReducedMotionLive();
  const instant =
    reduceMotion || prefersReduceLive || preferences.motion === "reduced";
  const prevPathRef = useRef(location.pathname);
  const kindRef = useRef<PersonalPageTransitionKind>("none");

  const fromPath = prevPathRef.current;
  let kind = kindRef.current;
  if (fromPath !== location.pathname) {
    kind = resolvePersonalPageTransition({
      fromPath,
      toPath: location.pathname,
      navigationType,
      reduceMotion: instant,
    });
    kindRef.current = kind;
    prevPathRef.current = location.pathname;
  } else if (instant) {
    kind = "none";
    kindRef.current = "none";
  }

  return (
    <div
      key={location.pathname}
      className={cn("personal-page-transition", className)}
      data-testid="personal-page-transition"
      data-transition={kind}
      data-reduced-motion={instant ? "true" : "false"}
      data-nav-type={navigationType}
    >
      {children}
    </div>
  );
}

/**
 * Studio / docs replay helper — same CSS classes as production.
 */
export function PersonalPageTransitionDemo({
  kind,
  replayKey,
  label,
  reduceMotion = false,
  testId,
}: {
  kind: Exclude<PersonalPageTransitionKind, "none">;
  replayKey: number;
  label: string;
  reduceMotion?: boolean;
  testId?: string;
}) {
  return (
    <div
      key={`${kind}-${replayKey}-${reduceMotion ? "reduced" : "motion"}`}
      className="personal-page-transition personal-page-transition-demo"
      data-testid={testId ?? `personal-page-transition-demo-${kind}`}
      data-transition={reduceMotion ? "none" : kind}
      data-reduced-motion={reduceMotion ? "true" : "false"}
    >
      {label}
    </div>
  );
}
