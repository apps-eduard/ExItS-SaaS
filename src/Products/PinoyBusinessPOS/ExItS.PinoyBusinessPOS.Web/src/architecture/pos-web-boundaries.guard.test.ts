import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { RouteObject } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { appRoutes } from "@/app/router";
import { CONSUMER_PATH_PREFIXES } from "@/features/auth/business-continue-path";
import { LEGACY_STAFF_INVITATION_ACCEPT_PATH } from "@/features/staff/staff-invitation-path";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const srcRoot = path.join(packageRoot, "src");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const rel = (file: string) => path.relative(packageRoot, file).replaceAll("\\", "/");
const isTest = (file: string) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(file) || /[\\/]src[\\/]test[\\/]/.test(file);

const codeFiles = [
  ...walk(srcRoot),
  ...walk(path.join(packageRoot, "e2e")),
  ...walk(path.join(packageRoot, "scripts")),
  ...readdirSync(packageRoot)
    .filter((name) => /\.(ts|mjs|js)$/.test(name))
    .map((name) => path.join(packageRoot, name)),
].filter((file) => /\.(tsx?|mts|mjs|cjs|js)$/.test(file));

const cssFiles = walk(srcRoot).filter((file) => file.endsWith(".css"));

function importSpecifiers(text: string): string[] {
  const specs: string[] = [];
  const patterns = [
    /\bfrom\s+["']([^"'\s]+)["']/g,
    /\bimport\s+["']([^"'\s]+)["']/g,
    /\bimport\(\s*["']([^"'\s]+)["']\s*\)/g,
    /\brequire\(\s*["']([^"'\s]+)["']\s*\)/g,
    /\bvi\.mock\(\s*["']([^"'\s]+)["']/g,
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) specs.push(match[1]);
  }
  return specs;
}

/** Consumer (Pinoy One) and Platform Admin modules that must never be part of this application. */
const FORBIDDEN_MODULE_PATTERNS = [
  /\/features\/personal(\/|$)/,
  /\/features\/store(\/|$)/,
  /\/features\/connect(\/|$)/,
  /\/features\/linked-merchants(\/|$)/,
  /\/styles\/personal(\/|$)/,
  /\/offline\/personal-(todo|utang)/,
  /\/api\/platform\/personal-(dashboard|people|social|todo|utang|workplaces|buyer-token|types)/,
  /\/api\/platform\/(start-business|linked-merchants|customer-link-requests|product-affiliations|commercial-plans)-client/,
  /\/features\/customer-ordering\/(?!SellerOrder|seller-order|order-payment-labels|preferred-fulfillment-display)/,
  /\/features\/subscription-checkout\/(SubscriptionCheckoutPage|PaymentResultPage|PreOrgCheckoutShell)/,
  /PublicStoreLandingPage/,
  /ExItS\.PinoyBusinessPOS\.React/,
  /ExItS\.Platform\.Admin/,
  /PinoyOne/i,
];

describe("Pinoy Business POS application boundaries", () => {
  it("keeps every relative import inside this package", () => {
    const escapes: string[] = [];
    for (const file of codeFiles) {
      for (const spec of importSpecifiers(readFileSync(file, "utf8"))) {
        if (!spec.startsWith(".")) continue;
        const target = path.resolve(path.dirname(file), spec);
        if (!target.startsWith(packageRoot + path.sep)) escapes.push(`${rel(file)} -> ${spec}`);
      }
    }
    expect(escapes).toEqual([]);
  });

  it("imports no Consumer, legacy combined-client, or Platform Admin module", () => {
    const hits: string[] = [];
    for (const file of codeFiles) {
      for (const spec of importSpecifiers(readFileSync(file, "utf8"))) {
        if (FORBIDDEN_MODULE_PATTERNS.some((pattern) => pattern.test(spec))) {
          hits.push(`${rel(file)} -> ${spec}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it("imports only packages declared in this package.json", () => {
    const pkg = JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const declared = new Set([
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.devDependencies ?? {}),
    ]);
    const builtins = new Set(builtinModules);
    // Inherited from the combined client: Vite's postcss, used only by the test-time CSS scanner.
    const transitive = new Map([["postcss", "src/lib/theme/experience-css-scan.ts"]]);
    const undeclared: string[] = [];
    for (const file of codeFiles) {
      for (const spec of importSpecifiers(readFileSync(file, "utf8"))) {
        if (spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("node:")) continue;
        if (spec.startsWith("virtual:")) continue;
        const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (builtins.has(name) || declared.has(name)) continue;
        if (transitive.get(name) === rel(file)) continue;
        undeclared.push(`${rel(file)} -> ${spec}`);
      }
    }
    expect(undeclared).toEqual([]);
  });

  it("ships no Consumer feature folders, styles, or install identity", () => {
    for (const folder of [
      "src/features/personal",
      "src/features/store",
      "src/features/connect",
      "src/styles/personal",
      "public/manifest-personal.webmanifest",
    ]) {
      expect(existsSync(path.join(packageRoot, folder)), folder).toBe(false);
    }
  });

  it("serves no Consumer routes except the legacy staff invitation redirect", () => {
    const paths: string[] = [];
    const collect = (routes: readonly RouteObject[], parent: string) => {
      for (const route of routes) {
        const own = route.path ?? "";
        const full = own.startsWith("/")
          ? own
          : `${parent.replace(/\/$/, "")}/${own}`.replace(/\/+/g, "/");
        if (route.path) paths.push(full);
        if (route.children) collect(route.children, route.path ? full : parent);
      }
    };
    collect(appRoutes as RouteObject[], "/");
    expect(paths.length).toBeGreaterThan(50);
    const consumer = paths.filter(
      (route) =>
        route !== LEGACY_STAFF_INVITATION_ACCEPT_PATH &&
        CONSUMER_PATH_PREFIXES.some((prefix) => route === prefix || route.startsWith(`${prefix}/`)),
    );
    expect(consumer).toEqual([]);
    expect(paths).toContain("/no-business");
    expect(paths).toContain("/session/establish");
  });

  it("keeps browser-test evidence inside this package instead of the repository's signed-off reports", () => {
    const writers = walk(path.join(packageRoot, "e2e"))
      .filter((file) => /Mobile-React|["'`][^"'`]*docs\//.test(readFileSync(file, "utf8")))
      .map(rel);
    expect(writers).toEqual([]);
  });
});

describe("Pinoy Business POS CSS ownership", () => {
  const corpus = codeFiles
    .filter((file) => file.startsWith(srcRoot) && !isTest(file))
    .map((file) =>
      readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|[\s;{}()])\/\/[^\n]*/g, "$1"),
    )
    .join("\n");
  const dynamicPrefixes = [
    ...corpus.matchAll(/([a-zA-Z][\w-]*(?:-|__))\$\{/g),
    ...corpus.matchAll(/["'`]([a-zA-Z][\w-]*(?:-|__))["'`]\s*\+/g),
  ]
    .map((match) => match[1])
    .filter((prefix) => prefix.length >= 5);
  const referenced = (token: string) =>
    corpus.includes(token) || dynamicPrefixes.some((prefix) => token.startsWith(prefix));

  const CONSUMER_CLASS_PREFIXES = new Set([
    "personal", "pc", "utang", "people", "todo", "tracker", "my", "merchant", "workplaces",
    "storefront", "invitations", "notifications", "notification", "person", "linked", "explore",
    "consumer", "buyer", "store",
  ]);

  it("never scopes styles to the Consumer Personal experience", () => {
    const hits = cssFiles.filter((file) =>
      /\[data-exits-experience\s*=\s*["']?personal["']?\s*\]/i.test(readFileSync(file, "utf8")),
    );
    expect(hits.map(rel)).toEqual([]);
  });

  it("keeps no Consumer-family class that Business source does not render", () => {
    const dead = new Set<string>();
    for (const file of cssFiles) {
      const text = readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\[[^\]]*\]/g, "")
        .replace(/url\([^)]*\)/g, "");
      for (const match of text.matchAll(/\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)/g)) {
        const token = match[1];
        const prefix = token.split(/--|__|-/)[0].toLowerCase();
        if (CONSUMER_CLASS_PREFIXES.has(prefix) && !referenced(token)) {
          dead.add(`${rel(file)}: .${token}`);
        }
      }
    }
    expect([...dead]).toEqual([]);
  });
});
