import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { checkConsumerBoundaries } from "./check-consumer-boundaries.mjs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temps = [];

function write(root, rel, text) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

function cleanFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pinoy-one-guard-"));
  temps.push(root);
  write(root, "package.json", JSON.stringify({ dependencies: { react: "^19.0.0" } }));
  write(
    root,
    "src/styles/consumer.css",
    '@import "./globals.css";\n@import "./personal-commerce.css";\n',
  );
  write(root, "src/styles/globals.css", ".personal-card { color: red; }\n");
  write(
    root,
    "src/app/router.tsx",
    [
      'const ShadcnUiStandardsPage = import.meta.env.DEV ? lazy(() => import("@/design-studio/ShadcnUiStandardsPage")) : null;',
      'export const routes = [{ path: "personal", children: [] }, { path: "/ui-standards/shadcn" }];',
    ].join("\n"),
  );
  write(root, "src/features/personal/Home.tsx", 'import { x } from "@/features/personal/x";\n');
  return root;
}

afterEach(() => {
  for (const dir of temps.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("Pinoy One boundary guard", () => {
  it("passes on the Pinoy One application", () => {
    expect(checkConsumerBoundaries(appRoot)).toEqual([]);
  });

  it("passes on a clean Consumer fixture", () => {
    expect(checkConsumerBoundaries(cleanFixture())).toEqual([]);
  });

  it("flags Business folders, imports, styles, routes and dependencies", () => {
    const root = cleanFixture();
    write(root, "src/features/sell/SellPage.tsx", "export const SellPage = 1;\n");
    write(root, "src/offline/outbox.ts", "export {};\n");
    write(
      root,
      "src/features/personal/Bad.tsx",
      'import { SellPage } from "@/features/sell/SellPage";\nimport { openDB } from "idb";\n',
    );
    write(
      root,
      "src/features/personal/Studio.tsx",
      'import { X } from "@/design-studio/DesignStudioPage";\n',
    );
    write(
      root,
      "src/styles/globals.css",
      ".sell-floor { color: red; }\n.org-ehg-btn { color: blue; }\n",
    );
    write(
      root,
      "src/styles/consumer.css",
      '@import "./globals.css";\n@import "./pos-shell.css";\n',
    );
    write(
      root,
      "src/app/router.tsx",
      'import { ShadcnUiStandardsPage } from "@/design-studio/ShadcnUiStandardsPage";\nexport const routes = [{ path: "/sell" }, { path: "/ui-standards" }];\n',
    );
    write(root, "package.json", JSON.stringify({ dependencies: { idb: "^8.0.0" } }));

    const violations = checkConsumerBoundaries(root).join("\n");
    expect(violations).toContain("src/features/sell: Business feature folder");
    expect(violations).toContain("src/offline: Business-only folder");
    expect(violations).toContain("Business feature import (@/features/sell/SellPage)");
    expect(violations).toContain("IndexedDB offline storage import (idb)");
    expect(violations).toContain("must not import the DEV-only Design Studio");
    expect(violations).toContain("src/styles/globals.css: Business sell selector");
    expect(violations).toContain("src/styles/globals.css: Org EHG glass selector");
    expect(violations).toContain("unexpected stylesheet import ./pos-shell.css");
    expect(violations).toContain('Business route "/sell"');
    expect(violations).toContain('Business route "/ui-standards"');
    expect(violations).toContain("ShadcnUiStandardsPage must be gated behind import.meta.env.DEV");
    expect(violations).toContain("package.json: forbidden dependency idb");
  });
});
