import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { DesignStudioShell } from "@/features/shadcn-standards/design-studio/DesignStudioShell";
import { StudioSectionView } from "@/features/shadcn-standards/design-studio/StudioSections";
import type { StudioComponentId } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  parseStudioComponentFromSearch,
  parseStudioSectionParam,
  STUDIO_COMPONENT_QUERY,
  STUDIO_SECTION_QUERY,
} from "@/features/shadcn-standards/design-studio/studio-section-url";
import "@/features/shadcn-standards/shadcn-standards.css";

/**
 * Premium Design Studio — DEV evaluation shell for /ui-standards/shadcn.
 * Section selection is URL-driven (`?section=` / `?component=`) for Back/Forward and deep links.
 * Does not replace production Personal Home navigation.
 */
export function DesignStudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const section = useMemo(
    () => parseStudioSectionParam(searchParams.get(STUDIO_SECTION_QUERY)) ?? "overview",
    [searchParams],
  );
  const component = useMemo(
    () =>
      section === "components"
        ? parseStudioComponentFromSearch(searchParams.get(STUDIO_COMPONENT_QUERY))
        : null,
    [searchParams, section],
  );
  const mounted = useRef(false);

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
      <StudioSectionView section={section} component={component} />
    </DesignStudioShell>
  );
}
