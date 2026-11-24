import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { DesignStudioShell } from "@/features/shadcn-standards/design-studio/DesignStudioShell";
import { StudioSectionView } from "@/features/shadcn-standards/design-studio/StudioSections";
import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  parseStudioSectionParam,
  STUDIO_SECTION_QUERY,
} from "@/features/shadcn-standards/design-studio/studio-section-url";
import "@/features/shadcn-standards/shadcn-standards.css";

/**
 * Premium Design Studio — DEV evaluation shell for /ui-standards/shadcn.
 * Section selection is URL-driven (`?section=`) for Back/Forward and deep links.
 * Does not replace production Personal Home navigation.
 */
export function DesignStudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const section = useMemo(
    () => parseStudioSectionParam(searchParams.get(STUDIO_SECTION_QUERY)) ?? "overview",
    [searchParams],
  );
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [section]);

  const onSectionChange = useCallback(
    (id: StudioSectionId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(STUDIO_SECTION_QUERY, id);
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  return (
    <DesignStudioShell section={section} onSectionChange={onSectionChange}>
      <StudioSectionView section={section} />
    </DesignStudioShell>
  );
}
