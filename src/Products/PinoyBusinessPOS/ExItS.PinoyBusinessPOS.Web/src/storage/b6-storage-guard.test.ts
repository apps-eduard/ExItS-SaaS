import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const srcRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (full !== join(srcRoot, "test")) {
        files.push(...sourceFiles(full));
      }
    } else if (/\.(ts|tsx)$/.test(entry) && !/\.test\.(ts|tsx)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

const runtimeFiles = sourceFiles(srcRoot).map((file) => ({
  path: relative(srcRoot, file).replaceAll("\\", "/"),
  text: readFileSync(file, "utf8"),
}));

/**
 * B6 storage guards. Business POS must never delete browser databases (queued work and checkout
 * recovery records would be lost), never open the legacy Personal offline store, and never let
 * cleanup code reach for every service worker or cache on the origin.
 */
describe("B6 Business storage guards", () => {
  it("never deletes an IndexedDB database at runtime", () => {
    const offenders = runtimeFiles.filter((file) => /\bdeleteDatabase\s*\(/.test(file.text));
    expect(offenders.map((file) => file.path)).toEqual([]);
  });

  it("opens offline databases only in Organization scope", () => {
    const offenders = runtimeFiles
      .filter((file) => file.path !== "offline/db.ts")
      .filter((file) =>
        /open(Shared)?OfflineDatabase\(\s*(?!["']Organization["'])/.test(file.text),
      );
    expect(offenders.map((file) => file.path)).toEqual([]);
  });

  it("does not wipe every service worker or cache on the origin", () => {
    const offenders = runtimeFiles.filter(
      (file) =>
        file.path !== "pwa/pos-owned-service-worker-state.ts" &&
        (/getRegistrations\(\)/.test(file.text) || /caches\.keys\(\)/.test(file.text)),
    );
    expect(offenders.map((file) => file.path)).toEqual([]);
  });

  it("does not clear all local or session storage", () => {
    const offenders = runtimeFiles.filter((file) =>
      /\b(localStorage|sessionStorage)\.clear\(\)/.test(file.text),
    );
    expect(offenders.map((file) => file.path)).toEqual([]);
  });

  it("keeps the checkout recovery journal free of payment references and tokens", () => {
    const journal = runtimeFiles.find(
      (file) => file.path === "features/checkout/checkout-recovery-journal.ts",
    );
    expect(journal).toBeDefined();
    const recordType = /export type CheckoutAttemptRecord[\s\S]*?\};/.exec(
      journal?.text ?? "",
    )?.[0];
    const summaryType = /export type CheckoutAttemptSummary[\s\S]*?\};/.exec(
      journal?.text ?? "",
    )?.[0];
    for (const declaration of [recordType, summaryType]) {
      expect(declaration).toBeDefined();
      expect(declaration).not.toMatch(/gcash|reference|token|password|secret|customer|lines\b/i);
    }
  });
});
