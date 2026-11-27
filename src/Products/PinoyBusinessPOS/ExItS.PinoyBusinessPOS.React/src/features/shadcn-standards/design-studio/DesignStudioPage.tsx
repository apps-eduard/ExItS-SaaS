import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { DesignStudioShell } from "@/features/shadcn-standards/design-studio/DesignStudioShell";
import { StudioSectionView } from "@/features/shadcn-standards/design-studio/StudioSections";
import type { StudioComponentId } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  parseStudioPanelFromSearch,
  parseStudioSectionParam,
  resolveStudioComponentAlias,
  STUDIO_COMPONENT_QUERY,
  STUDIO_PANEL_QUERY,
  STUDIO_SECTION_QUERY,
} from "@/features/shadcn-standards/design-studio/studio-section-url";
import "@/features/shadcn-standards/shadcn-standards.css";

/**
 * Premium Design Studio — DEV evaluation shell for /ui-standards/shadcn.
 * Section selection is URL-driven (`?section=` / `?component=` / `?panel=`) for Back/Forward.
 * Legacy animation component ids rewrite to the unified component + panel=motion.
 */
export function DesignStudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const section = useMemo(
    () => parseStudioSectionParam(searchParams.get(STUDIO_SECTION_QUERY)) ?? "overview",
    [searchParams],
  );

  const rawComponent = searchParams.get(STUDIO_COMPONENT_QUERY);
  const resolved = useMemo(
    () => resolveStudioComponentAlias(rawComponent),
    [rawComponent],
  );

  const component =
    section === "components" ? resolved.component : null;

  const panel = useMemo(() => {
    if (section !== "components") return null;
    return (
      parseStudioPanelFromSearch(searchParams.get(STUDIO_PANEL_QUERY)) ??
      resolved.panel ??
      null
    );
  }, [resolved.panel, searchParams, section]);

  const mounted = useRef(false);

  // Rewrite legacy aliases → canonical component (+ panel) without breaking Back stack oddly
  useEffect(() => {
    if (section !== "components" || !resolved.wasAlias || !resolved.component) {
      return;
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(STUDIO_SECTION_QUERY, "components");
        next.set(STUDIO_COMPONENT_QUERY, resolved.component!);
        if (resolved.panel) next.set(STUDIO_PANEL_QUERY, resolved.panel);
        else next.delete(STUDIO_PANEL_QUERY);
        return next;
      },
      { replace: true },
    );
  }, [resolved, section, setSearchParams]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [section, component]);

  const onSectionChange = useCallback(
    (id: StudioSectionId, nextComponent?: StudioComponentId | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(STUDIO_SECTION_QUERY, id);
          if (id === "components" && nextComponent) {
            next.set(STUDIO_COMPONENT_QUERY, nextComponent);
          } else {
            next.delete(STUDIO_COMPONENT_QUERY);
          }
          next.delete(STUDIO_PANEL_QUERY);
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  return (
    <DesignStudioShell
      section={section}
      component={component}
      onSectionChange={onSectionChange}
    >
      <StudioSectionView
        section={section}
        component={component}
        panel={panel}
      />
    </DesignStudioShell>
  );
}
