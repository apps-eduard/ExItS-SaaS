import { useEffect, useMemo } from "react";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  applyStudioDesignSystemDocument,
  clearStudioDesignSystemDocument,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { buildStudioShapeCssVars } from "@/features/shadcn-standards/design-studio/studio-shapes";

/**
 * Applies Studio Appearance (`exits.design-studio.v1`) to the document for
 * Shadcn 2030 surfaces. Restores production Preferences on unmount.
 * Does not write production UI preference storage.
 */
export function StudioDesignSystemSync() {
  const controls = useDesignStudioControls();
  const shapeVars = useMemo(
    () =>
      buildStudioShapeCssVars({
        buttonShape: controls.buttonShape,
        fieldShape: controls.fieldShape,
        badgeShape: controls.badgeShape,
        cardShape: controls.cardShape,
        overlayShape: controls.overlayShape,
      }),
    [
      controls.badgeShape,
      controls.buttonShape,
      controls.cardShape,
      controls.fieldShape,
      controls.overlayShape,
    ],
  );

  useEffect(() => {
    applyStudioDesignSystemDocument({
      theme: controls.theme,
      palette: controls.palette,
      shapeVars,
    });
    return () => {
      clearStudioDesignSystemDocument();
    };
  }, [controls.palette, controls.theme, shapeVars]);

  return null;
}
