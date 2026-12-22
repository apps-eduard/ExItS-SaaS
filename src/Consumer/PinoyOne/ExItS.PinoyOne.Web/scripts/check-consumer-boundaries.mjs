/**
 * Pinoy One source boundary guard.
 *
 * Fails when Business (seller / POS operations), offline outbox, workspace binding, Business
 * styles or the Business UI Standards playground reappear in the Consumer application.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Business-only feature areas. Buyer behavior lives under personal/, customer-ordering/ and store/. */
export const FORBIDDEN_FEATURE_DIRS = [
  "actors",
  "admin",
  "areas",
  "b2b-obligations",
  "branches",
  "catalog",
  "checkout",
  "connected-commerce",
  "customers",
  "devices",
  "documents",
  "expenses",
  "inventory",
  "onboarding",
  "operations",
  "org",
  "organization",
  "purchasing",
  "registers",
  "replenishment",
  "reports",
  "returns",
  "role",
  "sell",
  "settings",
  "shifts",
  "staff",
  "suppliers",
  "ui-standards",
  "warehouse",
  "workspace",
];

/** Business-only top-level source folders. */
export const FORBIDDEN_SRC_DIRS = ["offline", "workspace", "cart", "api/pos", "Products"];

export const FORBIDDEN_IMPORTS = [
  {
    pattern: new RegExp(`^@/features/(?:${FORBIDDEN_FEATURE_DIRS.join("|")})(?:/|$)`),
    reason: "Business feature import",
  },
  {
    pattern: /^@\/(?:offline|workspace|cart)(?:\/|$)/,
    reason: "offline / workspace / seller cart import",
  },
  { pattern: /^@\/api\/pos\//, reason: "seller POS API client import" },
  { pattern: /^@\/api\/platform\/pos-session-grant$/, reason: "POS session grant import" },
  { pattern: /^(?:idb|fake-indexeddb)(?:\/|$)/, reason: "IndexedDB offline storage import" },
  { pattern: /^(?:leaflet|react-leaflet)(?:\/|$)/, reason: "Business map dependency import" },
  {
    pattern: /(?:^|\/)Products\/PinoyBusinessPOS(?:\/|$)|ExItS\.PinoyBusinessPOS/,
    reason: "Business product path import",
  },
];

export const FORBIDDEN_DEPENDENCIES = [
  "idb",
  "fake-indexeddb",
  "leaflet",
  "react-leaflet",
  "@types/leaflet",
];

/** Business-scoped selectors that must not ship in Consumer CSS. */
export const FORBIDDEN_CSS = [
  { pattern: /\.sell-[a-z]/, reason: "Business sell selector" },
  { pattern: /org-ehg|\.ehg-[a-z]/i, reason: "Org EHG glass selector" },
  { pattern: /\.operations-shell\b/, reason: "Business operations shell selector" },
  { pattern: /\.ui-standards-page\b/, reason: "Business UI Standards playground selector" },
];

export const CONSUMER_STYLE_ENTRY_IMPORTS = ["./globals.css", "./personal-commerce.css"];

export const FORBIDDEN_ROUTE_PATHS = [
  "sell",
  "org",
  "role",
  "warehouse",
  "inventory",
  "catalog",
  "operations",
  "admin",
  "offline-pin",
  "ui-standards",
];

/**
 * Stage B6 browser storage ownership, checked in production source (tests may stage foreign
 * data on purpose). Pinoy One keeps no browser database, never asks for persistent storage and
 * never names Business storage.
 */
export const FORBIDDEN_STORAGE_CODE = [
  { pattern: /\bindexedDB\b/, reason: "IndexedDB access (Pinoy One keeps no browser database)" },
  {
    pattern: /navigator\.storage\.persist\s*\(/,
    reason: "persistent storage request (no durable Consumer data needs it)",
  },
  {
    pattern: /\b(?:localStorage|sessionStorage)\.clear\s*\(/,
    reason: "clearing the whole origin's storage (remove Pinoy One keys only)",
  },
  {
    pattern: /\.getRegistrations\s*\(|\bcaches\.(?:keys|delete)\s*\(/,
    reason: "service worker or Cache Storage cleanup outside src/pwa/pwa-ownership.ts",
    allow: ["src/pwa/pwa-ownership.ts"],
  },
  {
    pattern:
      /\b(?:localStorage|sessionStorage)\s*[.)\]]|typeof\s+(?:window\.)?(?:localStorage|sessionStorage)\b|\b(?:globalThis|window)\.(?:localStorage|sessionStorage)\b/,
    reason:
      "direct Web Storage access; use src/storage/consumer-storage.ts so denied or full storage cannot break Pinoy One",
    allow: ["src/storage/consumer-storage.ts"],
  },
];

/** Business storage names (POS IndexedDB, seller outbox, cashier and device state). */
export const FORBIDDEN_STORAGE_LITERAL =
  /^(?:exits\.pos-client\.|exits\.pos\.|exits-offline-|exits-pos[:.]|pinoy-business[.:]|pos-offline|.*(?:outbox|cashier-queue))/i;

/** Pinoy One storage keys are declared once, in the registry. */
export const STORAGE_REGISTRY_FILE = "src/storage/consumer-storage.ts";
const LEGACY_CONSUMER_KEY_LITERAL =
  /^(?:exits\.(?:personal|pwa|smartBack|preferences|notifications|acquisition|pendingSubscriptionCheckout|merchant-shop|design-studio|hostedCheckout)[.:]|exits-ent-table-layout:)/;

function stringLiterals(text) {
  return [...text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)].map((m) => m[2]);
}

const SOURCE_EXT = /\.(?:ts|tsx|mts|mjs|js|jsx)$/;

function walk(dir, predicate, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, acc);
    else if (predicate(full)) acc.push(full);
  }
  return acc;
}

function importSpecifiers(text) {
  const specs = [];
  const re =
    /(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|vi\.mock\(\s*["']([^"']+)["']|require\(\s*["']([^"']+)["']\s*\)/g;
  let match;
  while ((match = re.exec(text))) {
    specs.push(match[1] ?? match[2] ?? match[3] ?? match[4]);
  }
  return specs;
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

export function checkConsumerBoundaries(appRoot) {
  const violations = [];
  const src = path.join(appRoot, "src");
  const rel = (p) => path.relative(appRoot, p).replace(/\\/g, "/");

  for (const dir of FORBIDDEN_FEATURE_DIRS) {
    if (fs.existsSync(path.join(src, "features", dir))) {
      violations.push(`src/features/${dir}: Business feature folder must not exist in Pinoy One`);
    }
  }
  for (const dir of FORBIDDEN_SRC_DIRS) {
    if (fs.existsSync(path.join(src, dir))) {
      violations.push(`src/${dir}: Business-only folder must not exist in Pinoy One`);
    }
  }

  for (const file of walk(src, (p) => SOURCE_EXT.test(p))) {
    const text = fs.readFileSync(file, "utf8");
    const relFile = rel(file);
    const isTest = /\.test\.[tj]sx?$/.test(file) || relFile.startsWith("src/test/");
    if (!isTest) {
      for (const rule of FORBIDDEN_STORAGE_CODE) {
        if (rule.pattern.test(text) && !(rule.allow ?? []).includes(relFile)) {
          violations.push(`${relFile}: ${rule.reason}`);
        }
      }
      if (relFile !== STORAGE_REGISTRY_FILE) {
        for (const literal of stringLiterals(text)) {
          if (FORBIDDEN_STORAGE_LITERAL.test(literal)) {
            violations.push(`${relFile}: Business storage name "${literal}"`);
          } else if (LEGACY_CONSUMER_KEY_LITERAL.test(literal)) {
            violations.push(
              `${relFile}: storage key "${literal}" outside the pinoy-one registry (${STORAGE_REGISTRY_FILE})`,
            );
          }
        }
      }
    }
    for (const spec of importSpecifiers(text)) {
      for (const rule of FORBIDDEN_IMPORTS) {
        if (rule.pattern.test(spec)) {
          violations.push(`${rel(file)}: ${rule.reason} (${spec})`);
        }
      }
      const isDesignStudio = rel(file).startsWith("src/design-studio/");
      const isRouter = rel(file) === "src/app/router.tsx";
      if (
        spec.startsWith("@/design-studio/") &&
        !isDesignStudio &&
        !isRouter &&
        !/\.test\.[tj]sx?$/.test(file)
      ) {
        violations.push(
          `${rel(file)}: production code must not import the DEV-only Design Studio (${spec})`,
        );
      }
    }
  }

  for (const file of walk(src, (p) => p.endsWith(".css"))) {
    if (rel(file).startsWith("src/design-studio/")) continue;
    const css = stripCssComments(fs.readFileSync(file, "utf8"));
    for (const rule of FORBIDDEN_CSS) {
      if (rule.pattern.test(css)) {
        violations.push(`${rel(file)}: ${rule.reason}`);
      }
    }
  }

  const entryCss = path.join(src, "styles", "consumer.css");
  if (!fs.existsSync(entryCss)) {
    violations.push("src/styles/consumer.css: Consumer stylesheet entry is missing");
  } else {
    const imports = [
      ...stripCssComments(fs.readFileSync(entryCss, "utf8")).matchAll(
        /@import\s+["']([^"']+)["']/g,
      ),
    ].map((m) => m[1]);
    for (const spec of imports) {
      if (!CONSUMER_STYLE_ENTRY_IMPORTS.includes(spec)) {
        violations.push(`src/styles/consumer.css: unexpected stylesheet import ${spec}`);
      }
    }
  }

  const routerFile = path.join(src, "app", "router.tsx");
  if (fs.existsSync(routerFile)) {
    const router = fs.readFileSync(routerFile, "utf8");
    for (const segment of FORBIDDEN_ROUTE_PATHS) {
      const re = new RegExp(`path:\\s*["']/?${segment}(?:["'/])`);
      if (
        re.test(router) &&
        !(
          segment === "ui-standards" &&
          /import\.meta\.env\.DEV/.test(router) &&
          isOnlyDevStudioRoute(router)
        )
      ) {
        violations.push(`src/app/router.tsx: Business route "/${segment}" must not be registered`);
      }
    }
    for (const lazy of ["ShadcnUiStandardsPage", "PersonalConceptsPage"]) {
      const decl = new RegExp(`const ${lazy} = import\\.meta\\.env\\.DEV\\s*\\?`);
      if (router.includes(lazy) && !decl.test(router)) {
        violations.push(`src/app/router.tsx: ${lazy} must be gated behind import.meta.env.DEV`);
      }
    }
  } else {
    violations.push("src/app/router.tsx: router is missing");
  }

  const pkgFile = path.join(appRoot, "package.json");
  if (fs.existsSync(pkgFile)) {
    const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const name of FORBIDDEN_DEPENDENCIES) {
      if (deps[name]) violations.push(`package.json: forbidden dependency ${name}`);
    }
  }

  return violations;
}

/** The only /ui-standards routes allowed are the DEV-only Design Studio pages. */
function isOnlyDevStudioRoute(router) {
  const paths = [...router.matchAll(/path:\s*["'](\/?ui-standards[^"']*)["']/g)].map((m) => m[1]);
  return paths.every((p) => /^\/?ui-standards\/(?:shadcn|personal-concepts)$/.test(p));
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const violations = checkConsumerBoundaries(appRoot);
  if (violations.length) {
    console.error(`Pinoy One boundary guard: ${violations.length} violation(s)`);
    for (const v of violations) console.error(`  - ${v}`);
    process.exit(1);
  }
  console.log("Pinoy One boundary guard: OK");
}
