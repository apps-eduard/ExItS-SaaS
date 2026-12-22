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

  it("allows Pinoy One storage through the registry and owned PWA cleanup", () => {
    const root = cleanFixture();
    write(
      root,
      "src/storage/consumer-storage.ts",
      'export const legacy = ["exits.pos-client.ui-preferences.v1", "exits.personal.cart.v1:"];\n',
    );
    write(
      root,
      "src/pwa/pwa-ownership.ts",
      "export async function c(t) { await t.navigator.serviceWorker.getRegistrations(); await t.caches.keys(); }\n",
    );
    write(
      root,
      "src/features/personal/Prefs.tsx",
      'import { consumerStorageKey } from "@/storage/consumer-storage";\nconst k = consumerStorageKey("uiPreferences");\nconst slug = "pinoy-business-pos";\n',
    );
    write(
      root,
      "src/features/personal/Prefs.test.tsx",
      'localStorage.setItem("exits.pos-client.offline-pin-verifier.v1", "x"); indexedDB.open("exits-offline-org-1");\n',
    );
    expect(checkConsumerBoundaries(root)).toEqual([]);
  });

  it("flags Business storage names, browser databases, persistence and foreign cleanup", () => {
    const root = cleanFixture();
    write(
      root,
      "src/features/personal/Storage.ts",
      [
        'const db = indexedDB.open("exits-offline-personal-1");',
        'localStorage.getItem("exits.pos-client.offline-operating-grants.v1");',
        'sessionStorage.setItem("pinoy-business.outbox.v1", "x");',
        "void navigator.storage.persist();",
        "localStorage.clear();",
        "void caches.delete('anything');",
        "void navigator.serviceWorker.getRegistrations();",
        'const legacy = "exits.personal.cart.v1:";',
      ].join("\n"),
    );
    const violations = checkConsumerBoundaries(root).join("\n");
    const file = "src/features/personal/Storage.ts";
    expect(violations).toContain(`${file}: IndexedDB access`);
    expect(violations).toContain(`${file}: Business storage name "exits-offline-personal-1"`);
    expect(violations).toContain(
      `${file}: Business storage name "exits.pos-client.offline-operating-grants.v1"`,
    );
    expect(violations).toContain(`${file}: Business storage name "pinoy-business.outbox.v1"`);
    expect(violations).toContain(`${file}: persistent storage request`);
    expect(violations).toContain(`${file}: clearing the whole origin's storage`);
    expect(violations).toContain(`${file}: service worker or Cache Storage cleanup outside`);
    expect(violations).toContain(
      `${file}: storage key "exits.personal.cart.v1:" outside the pinoy-one registry`,
    );
    expect(violations).toContain(`${file}: direct Web Storage access`);
  });

  it("flags every form of direct Web Storage access outside the registry", () => {
    const root = cleanFixture();
    const forms = [
      'window.localStorage.getItem("pinoy-one.ui-preferences.v1");',
      'if (typeof sessionStorage === "undefined") {}',
      "write(globalThis.localStorage);",
      "read(sessionStorage);",
    ];
    forms.forEach((line, index) =>
      write(root, `src/features/personal/Direct${index}.ts`, `${line}\n`),
    );
    write(
      root,
      "src/features/personal/Comment.ts",
      "// Prefs survive in localStorage across reloads.\n",
    );
    const violations = checkConsumerBoundaries(root);
    for (let index = 0; index < forms.length; index += 1) {
      expect(violations.join("\n")).toContain(
        `src/features/personal/Direct${index}.ts: direct Web Storage access`,
      );
    }
    expect(violations.join("\n")).not.toContain("Comment.ts");
  });
});
