#!/usr/bin/env node
/**
 * Lightweight ExItS 2030 design-system checks.
 * - Required shared primitives exist
 * - Forbidden legacy Soft Glass / Org EHG imports inside shadcn-standards + shadcn wrappers
 * - No hardcoded common AI-palette hex in shared shadcn primitives (allow charts later)
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const src = join(root, "src");
const errors = [];
const warnings = [];

const REQUIRED = [
  "components/shadcn/button.tsx",
  "components/shadcn/input.tsx",
  "components/shadcn/textarea.tsx",
  "components/shadcn/radio-group.tsx",
  "components/shadcn/alert-dialog.tsx",
  "components/shadcn/context-menu.tsx",
  "components/shadcn/accordion.tsx",
  "components/shadcn/progress.tsx",
  "components/shadcn/card.tsx",
  "components/exits/ExitsSegmentedControl.tsx",
  "components/exits/ExitsSearchInput.tsx",
  "components/exits/ExitsConfirmDialog.tsx",
  "components/exits/ExitsKpiCard.tsx",
  "components/exits/ExitsMultiSelectField.tsx",
  "components/exits/ExitsCombobox.tsx",
  "components/exits/charts/ExitsChartFrame.tsx",
  "components/exits/ExitsSpeedDial.tsx",
  "lib/design/exits-token-inheritance.ts",
];

for (const rel of REQUIRED) {
  if (!existsSync(join(src, rel))) {
    errors.push(`Missing required 2030 component: ${rel}`);
  }
}

const FORBIDDEN_IMPORT =
  /from\s+["']@\/components\/ui\/|from\s+["']@\/components\/exits\/(ExitsOrgEhg|SoftGlass)/;
const HARDCODED_HEX = /#[0-9a-fA-F]{6}\b/g;
const ALLOW_HEX_FILES = new Set([
  // charts / semantic tone maps may keep intentional hex
]);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === "node_modules" || name === "dist") continue;
      walk(p, out);
    } else if (/\.(tsx?|css)$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

const scopes = [
  join(src, "components/shadcn"),
  join(src, "features/shadcn-standards"),
];

for (const scope of scopes) {
  for (const file of walk(scope)) {
    const text = readFileSync(file, "utf8");
    const rel = relative(root, file).replace(/\\/g, "/");
    if (FORBIDDEN_IMPORT.test(text) && !rel.includes(".test.")) {
      errors.push(`Forbidden legacy import in 2030 scope: ${rel}`);
    }
    if (rel.includes("components/shadcn/") && rel.endsWith(".tsx") && !ALLOW_HEX_FILES.has(rel)) {
      const matches = text.match(HARDCODED_HEX) ?? [];
      // Allow pure white/black used for indicators rarely — flag purple-ish AI defaults
      const bad = matches.filter((h) =>
        ["#7c3aed", "#8b5cf6", "#6366f1", "#a855f7", "#4f46e5"].includes(h.toLowerCase()),
      );
      if (bad.length) {
        warnings.push(`Suspicious hardcoded palette in ${rel}: ${bad.join(", ")}`);
      }
    }
  }
}

/* Global shape policy: Appearance may only expose Button / Field / Badge. */
const appearanceDrawer = join(
  src,
  "features/shadcn-standards/design-studio/AppearanceDrawer.tsx",
);
if (existsSync(appearanceDrawer)) {
  const drawerText = readFileSync(appearanceDrawer, "utf8");
  if (!drawerText.includes("Buttons") || !drawerText.includes("Badges")) {
    errors.push("AppearanceDrawer must retain global Buttons and Badges shape controls");
  }
  if (drawerText.includes("setCardShape") || drawerText.includes("setOverlayShape")) {
    errors.push(
      "AppearanceDrawer must not expose global Card/Overlay shape (use local playground overrides)",
    );
  }
  if (drawerText.includes('label="Cards"') || drawerText.includes("Dialogs & Sheets")) {
    errors.push(
      "AppearanceDrawer must not list Cards or Dialogs & Sheets as global shape settings",
    );
  }
}

const studioShapes = join(src, "features/shadcn-standards/design-studio/studio-shapes.ts");
if (existsSync(studioShapes)) {
  const shapesText = readFileSync(studioShapes, "utf8");
  if (!shapesText.includes("SEMANTIC_CARD_SHAPE") || !shapesText.includes("SEMANTIC_OVERLAY_SHAPE")) {
    errors.push("studio-shapes must define SEMANTIC_CARD_SHAPE and SEMANTIC_OVERLAY_SHAPE");
  }
  if (!shapesText.includes("GLOBAL_STUDIO_SHAPE_CATEGORIES")) {
    errors.push("studio-shapes must declare GLOBAL_STUDIO_SHAPE_CATEGORIES (button/field/badge)");
  }
}

if (warnings.length) {
  console.warn("Warnings:\n" + warnings.map((w) => `  - ${w}`).join("\n"));
}
if (errors.length) {
  console.error("ExItS 2030 check FAILED:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("ExItS 2030 check PASS");
