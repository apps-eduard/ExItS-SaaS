import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkConsumerBundle } from "./check-consumer-bundle.mjs";

const temps = [];

function write(root, rel, text) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

function fixtureDist() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pinoy-one-dist-"));
  temps.push(root);
  write(
    root,
    "index.html",
    '<!doctype html><html><head><script type="module" crossorigin src="/assets/index-abc.js"></script><link rel="stylesheet" href="/assets/index-abc.css"></head><body></body></html>',
  );
  write(root, "assets/index-abc.js", "console.log('Pinoy One');");
  write(root, "assets/index-abc.css", ".personal-card{color:red}");
  write(root, "assets/PersonalShell-abc.js", "export const a=1;");
  write(root, "assets/fil-PH-abc.js", "export default {};");
  write(
    root,
    "sw.js",
    'precacheAndRoute([{url:"index.html",revision:"1"},{url:"assets/index-abc.js",revision:null},{url:"assets/PersonalShell-abc.js",revision:null}])',
  );
  return root;
}

afterEach(() => {
  for (const dir of temps.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("Pinoy One bundle guard", () => {
  it("passes a Consumer-only build and reports budgets", () => {
    const result = checkConsumerBundle(fixtureDist());
    expect(result.violations).toEqual([]);
    expect(result.metrics.precacheEntries).toBe(3);
    expect(result.budgets.map((b) => b.name)).toContain("PWA precache");
  });

  it("flags Business chunks, DEV studio code, offline storage and precached on-demand chunks", () => {
    const root = fixtureDist();
    write(root, "assets/SellFloorPage-abc.js", "export const sell=1;");
    write(
      root,
      "assets/PersonalHome-abc.js",
      'const href="/ui-standards/shadcn";const db=indexedDB.open("x");',
    );
    write(
      root,
      "sw.js",
      'precacheAndRoute([{url:"index.html",revision:"1"},{url:"assets/fil-PH-abc.js",revision:null}])',
    );
    const violations = checkConsumerBundle(root).violations.join("\n");
    expect(violations).toContain("assets/SellFloorPage-abc.js: Business or DEV-only chunk");
    expect(violations).toContain("DEV-only Design Studio route");
    expect(violations).toContain("offline IndexedDB storage");
    expect(violations).toContain("on-demand chunk assets/fil-PH-abc.js must not be precached");
  });

  it("fails without a production build", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "pinoy-one-empty-"));
    temps.push(root);
    expect(checkConsumerBundle(root).violations[0]).toContain("no production build");
  });
});
