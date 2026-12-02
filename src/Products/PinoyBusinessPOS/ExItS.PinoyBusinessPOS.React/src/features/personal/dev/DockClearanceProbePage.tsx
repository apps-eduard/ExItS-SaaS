import { useMemo, useRef, useState, type CSSProperties } from "react";
import { PersonalShellDockClearance } from "@/features/personal/PersonalShellDockClearance";
import {
  PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE,
  PERSONAL_MOBILE_DOCK_CONTENT_GAP,
  PERSONAL_MOBILE_DOCK_HEIGHT,
  PERSONAL_MOBILE_DOCK_OFFSET,
} from "@/features/personal/personal-shell-layout";
import "@/features/personal/personal-shell-layout.css";

type ProbeMode = "empty" | "single" | "obstructed" | "short" | "long";

const ACCOUNT_LABELS = [
  "Ana Cruz",
  "Ben Santos",
  "Carla Reyes",
  "Diego Lim",
  "Elena Ong",
  "Felix Tan",
  "Gina Yu",
  "Hiro Park",
  "Ivy Chen",
  "Jonas Mercado",
  "Kara Villanueva",
  "Leo Bautista",
];

/**
 * DEV-only fixture: same PersonalShell scroll + dock clearance geometry as production,
 * without session. Used for runtime measurement of floating-dock obstruction.
 */
export function DockClearanceProbePage() {
  const scrollRef = useRef<HTMLElement | null>(null);
  const [mode, setMode] = useState<ProbeMode>("single");
  const [minimized, setMinimized] = useState(false);
  const [report, setReport] = useState<string>("");

  const accounts = useMemo(() => {
    if (mode === "empty") return [];
    if (mode === "single" || mode === "obstructed") return ACCOUNT_LABELS.slice(0, 1);
    if (mode === "short") return ACCOUNT_LABELS.slice(0, 3);
    return ACCOUNT_LABELS;
  }, [mode]);

  function measure() {
    const scroller = scrollRef.current;
    const last = scroller?.querySelector<HTMLElement>("[data-probe-last='true']");
    const dock = document.querySelector<HTMLElement>("[data-probe-dock='true']");
    const spacer = scroller?.querySelector<HTMLElement>(
      "[data-testid='personal-shell-dock-clearance']",
    );
    if (!scroller || !dock) {
      setReport("Missing scroller or dock");
      return;
    }
    scroller.scrollTop = scroller.scrollHeight;
    requestAnimationFrame(() => {
      const lastRect = last?.getBoundingClientRect();
      const dockRect = dock.getBoundingClientRect();
      const spacerRect = spacer?.getBoundingClientRect();
      const gap =
        lastRect && dockRect ? Math.round(dockRect.top - lastRect.bottom) : null;
      const after = getComputedStyle(scroller, "::after");
      setReport(
        JSON.stringify(
          {
            mode,
            minimized,
            offsetToken: PERSONAL_MOBILE_DOCK_OFFSET,
            parts: {
              height: PERSONAL_MOBILE_DOCK_HEIGHT,
              bottom: PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE,
              gap: PERSONAL_MOBILE_DOCK_CONTENT_GAP,
            },
            scroller: {
              clientHeight: scroller.clientHeight,
              scrollHeight: scroller.scrollHeight,
              scrollTop: scroller.scrollTop,
              maxScrollTop: scroller.scrollHeight - scroller.clientHeight,
              overflowY: getComputedStyle(scroller).overflowY,
              display: getComputedStyle(scroller).display,
              paddingBottom: getComputedStyle(scroller).paddingBottom,
            },
            spacer: spacer
              ? {
                  offsetHeight: spacer.offsetHeight,
                  clientHeight: spacer.clientHeight,
                  height: getComputedStyle(spacer).height,
                  minHeight: getComputedStyle(spacer).minHeight,
                  flexShrink: getComputedStyle(spacer).flexShrink,
                  top: spacerRect?.top,
                  bottom: spacerRect?.bottom,
                }
              : null,
            pseudoAfter: {
              content: after.content,
              height: after.height,
              display: after.display,
            },
            last: lastRect
              ? { top: lastRect.top, bottom: lastRect.bottom, height: lastRect.height }
              : null,
            dock: {
              top: dockRect.top,
              bottom: dockRect.bottom,
              height: dockRect.height,
            },
            gapPx: gap,
            pass: gap != null && gap >= 12,
          },
          null,
          2,
        ),
      );
    });
  }

  return (
    <div
      className="personal-crystal-screen"
      data-testid="dock-clearance-probe"
      style={
        {
          "--personal-mobile-dock-offset": PERSONAL_MOBILE_DOCK_OFFSET,
          height: "100dvh",
          maxHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          background: "var(--exs-background, #f8fafc)",
          color: "var(--exs-foreground, #0f172a)",
        } as CSSProperties
      }
    >
      <header
        style={{
          flex: "0 0 auto",
          padding: "0.75rem 1rem",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          alignItems: "center",
        }}
      >
        <strong>Dock clearance probe</strong>
        {(["empty", "single", "obstructed", "short", "long"] as ProbeMode[]).map((m) => (
          <button
            key={m}
            type="button"
            data-testid={`probe-mode-${m}`}
            onClick={() => setMode(m)}
            style={{
              padding: "0.25rem 0.6rem",
              borderRadius: 6,
              border: mode === m ? "2px solid #0ea5e9" : "1px solid #cbd5e1",
              background: mode === m ? "#e0f2fe" : "#fff",
            }}
          >
            {m}
          </button>
        ))}
        <button
          type="button"
          data-testid="probe-toggle-minimize"
          onClick={() => setMinimized((v) => !v)}
          style={{ padding: "0.25rem 0.6rem", borderRadius: 6, border: "1px solid #cbd5e1" }}
        >
          {minimized ? "Expand dock" : "Minimize dock"}
        </button>
        <button
          type="button"
          data-testid="probe-measure"
          onClick={measure}
          style={{
            padding: "0.25rem 0.6rem",
            borderRadius: 6,
            border: "1px solid #0ea5e9",
            background: "#0ea5e9",
            color: "#fff",
          }}
        >
          Measure max scroll
        </button>
      </header>

      <div style={{ flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column" }}>
        <main
          ref={scrollRef}
          id="main-content"
          className="admin-shell__content personal-shell__content personal-shell__content--dock-clearance min-h-0 min-w-0 flex-1"
          data-testid="personal-shell-scroll"
          data-primary-scroll="true"
          data-dock-clearance="true"
          style={{
            overflowX: "hidden",
            overflowY: "auto",
            overscrollBehaviorY: "contain",
            padding: "0.75rem 1rem",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <p style={{ margin: "0 0 0.75rem", fontSize: 14, opacity: 0.75 }}>
            Fixture mirrors PersonalShell scroll + floating dock clearance tokens.
          </p>
          {mode === "obstructed" ? (
            <div
              data-testid="probe-obstruct-fill"
              style={{ height: "calc(100% - 4.5rem)", minHeight: 420, flexShrink: 0 }}
              aria-hidden="true"
            />
          ) : null}
          {accounts.length === 0 ? (
            <div
              data-probe-last="true"
              data-testid="probe-empty"
              style={{
                padding: "1.25rem",
                borderRadius: 12,
                border: "1px dashed #94a3b8",
                textAlign: "center",
              }}
            >
              Empty — no accounts
            </div>
          ) : (
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "grid",
                gap: 10,
                flexShrink: 0,
              }}
            >
              {accounts.map((name, index) => {
                const isLast = index === accounts.length - 1;
                return (
                  <li
                    key={name}
                    data-probe-last={isLast ? "true" : undefined}
                    data-testid={isLast ? "probe-last-account" : `probe-account-${index}`}
                    style={{
                      padding: "0.9rem 1rem",
                      borderRadius: 12,
                      border: "1px solid #cbd5e1",
                      background: "#fff",
                      fontWeight: 600,
                      minHeight: mode === "single" || mode === "obstructed" ? 120 : 56,
                    }}
                  >
                    {name}
                    {isLast ? " · last" : ""}
                  </li>
                );
              })}
            </ul>
          )}
          <PersonalShellDockClearance />
        </main>
      </div>

      {/* Floating dock mock — same expanded height / bottom offset as production */}
      <div
        className="personal-mobile-bottom-slot"
        data-probe-dock="true"
        data-testid="probe-dock"
        style={{
          position: "fixed",
          left: "50%",
          transform: "translateX(-50%)",
          bottom: `calc(${PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE} + env(safe-area-inset-bottom, 0px))`,
          width: "min(22rem, calc(100% - 1.5rem))",
          height: minimized ? 44 : 60,
          borderRadius: 999,
          background: "color-mix(in srgb, #0f172a 88%, transparent)",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          zIndex: 40,
          pointerEvents: "none",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.28)",
        }}
      >
        <span style={{ fontSize: 12 }}>{minimized ? "Dock min" : "Dock 60px"}</span>
      </div>

      {report ? (
        <pre
          data-testid="probe-report"
          style={{
            position: "fixed",
            top: 8,
            right: 8,
            zIndex: 50,
            maxWidth: "min(22rem, 92vw)",
            maxHeight: "45vh",
            overflow: "auto",
            margin: 0,
            padding: 8,
            fontSize: 11,
            background: "rgba(15,23,42,0.92)",
            color: "#e2e8f0",
            borderRadius: 8,
          }}
        >
          {report}
        </pre>
      ) : null}
    </div>
  );
}
