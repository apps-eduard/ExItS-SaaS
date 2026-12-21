/**
 * Stage 1.2 CSS isolation scanner.
 * Uses PostCSS (already present via Vite/Tailwind) so grouped and nested
 * selectors are classified from parsed rules, not substring search.
 */
import postcss, { type AtRule, type Container, type Rule } from "postcss";

export type ExperienceOwner = "personal" | "business" | "shared" | "playground" | "unknown";

export type ParsedSelector = {
  file: string;
  selector: string;
  owner: ExperienceOwner;
  scopedToExperience: boolean;
  unscopedExperience: boolean;
};

export type CssScanIssue = {
  file: string;
  selector?: string;
  message: string;
};

const PERSONAL_CLASS = /(?:^|[^a-z0-9_-])\.(?:personal-|utang-|people-)[\w-]*/i;
const BUSINESS_CLASS =
  /(?:^|[^a-z0-9_-])\.(?:admin-shell|admin-sidebar|operations-shell|sell-|org-ehg)[\w-]*/i;
const PERSONAL_ATTR = /\[data-exits-experience\s*=\s*["']personal["']\]/i;
const BUSINESS_ATTR = /\[data-exits-experience\s*=\s*["']business["']\]/i;
const PLAYGROUND_CLASS = /(?:^|[^a-z0-9_-])\.(?:ui-standards-|org-ehg)[\w-]*/i;

export function splitSelectorList(selector: string): string[] {
  return selector
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function isKeyframeStep(rule: Rule): boolean {
  let parent = rule.parent as Container | undefined;
  while (parent) {
    if (parent.type === "atrule" && /keyframes$/i.test((parent as AtRule).name)) return true;
    parent = parent.parent as Container | undefined;
  }
  return false;
}

function parentRuleSelectors(rule: Rule): string[] {
  const parent = rule.parent as Container | undefined;
  if (!parent || parent.type !== "rule") return [""];
  return splitSelectorList((parent as Rule).selector).flatMap((selector) =>
    resolveNestedSelector(parent as Rule, selector),
  );
}

function resolveNestedSelector(rule: Rule, selector: string): string[] {
  const parents = parentRuleSelectors(rule);
  return parents.map((parent) => {
    if (!parent) return selector;
    if (selector.includes("&")) return selector.replaceAll("&", parent);
    return `${parent} ${selector}`;
  });
}

export function classifySelector(selector: string): {
  owner: ExperienceOwner;
  scopedToExperience: boolean;
} {
  const personal = PERSONAL_ATTR.test(selector) || PERSONAL_CLASS.test(selector);
  const business = BUSINESS_ATTR.test(selector) || BUSINESS_CLASS.test(selector);
  const playground = PLAYGROUND_CLASS.test(selector);
  const scopedToExperience = PERSONAL_ATTR.test(selector) || BUSINESS_ATTR.test(selector);

  if (personal && business) {
    return { owner: "unknown", scopedToExperience };
  }
  if (personal) return { owner: "personal", scopedToExperience };
  if (business) return { owner: "business", scopedToExperience };
  if (playground) return { owner: "playground", scopedToExperience };
  return { owner: "shared", scopedToExperience };
}

export function parseCssSelectors(file: string, css: string): ParsedSelector[] {
  const root = postcss.parse(css, { from: file });
  const out: ParsedSelector[] = [];
  root.walkRules((rule: Rule) => {
    if (isKeyframeStep(rule)) return;
    for (const raw of splitSelectorList(rule.selector)) {
      for (const selector of resolveNestedSelector(rule, raw)) {
        const { owner, scopedToExperience } = classifySelector(selector);
        out.push({
          file,
          selector,
          owner,
          scopedToExperience,
          unscopedExperience:
            (owner === "personal" || owner === "business") && !scopedToExperience,
        });
      }
    }
  });
  return out;
}

export function collectImports(css: string, file = "unknown.css"): string[] {
  const root = postcss.parse(css, { from: file });
  const imports: string[] = [];
  root.walkAtRules("import", (at: AtRule) => {
    imports.push(at.params.replace(/['"]/g, "").trim());
  });
  return imports;
}

export function collectKeyframes(css: string, file = "unknown.css"): string[] {
  const root = postcss.parse(css, { from: file });
  const names: string[] = [];
  root.walkAtRules(/^(-\w+-)?keyframes$/i, (at: AtRule) => {
    names.push(at.params.trim());
  });
  return names;
}

export function collectRootTokenOverrides(css: string, file = "unknown.css"): string[] {
  const hits: string[] = [];
  const root = postcss.parse(css, { from: file });
  root.walkRules((rule: Rule) => {
    for (const raw of splitSelectorList(rule.selector)) {
      for (const selector of resolveNestedSelector(rule, raw)) {
        if (isKeyframeStep(rule)) return;
        if (!/^(?::root|html|body)(?:\[[^\]]+\]|:[\w-]+)*$/i.test(selector.trim())) continue;
        rule.walkDecls((decl) => {
          if (decl.prop.startsWith("--exits-") || decl.prop === "color-scheme") {
            hits.push(`${selector} { ${decl.prop} }`);
          }
        });
      }
    }
  });
  return hits;
}

export function scanExperienceFolderCss(
  file: string,
  css: string,
  folder: "personal" | "business",
  options?: {
    allowOppositeOwner?: (selector: string, owner: ExperienceOwner) => boolean;
  },
): CssScanIssue[] {
  const issues: CssScanIssue[] = [];
  for (const imported of collectImports(css, file)) {
    const normalizedImport = imported.replace(/\\/g, "/");
    const personalOwnedQaGlass =
      folder === "personal" &&
      /(?:^|\/)org-ehg-qa-glass\.css$/i.test(normalizedImport) &&
      !/(?:^|[\\/])business[\\/]/i.test(normalizedImport);
    if (
      folder === "personal" &&
      /(?:^|[\\/])business[\\/]|org-ehg|admin-shell/i.test(normalizedImport) &&
      !personalOwnedQaGlass
    ) {
      issues.push({ file, message: `Personal CSS imports Business style: ${imported}` });
    }
    if (folder === "business" && /(?:^|[\\/])personal[\\/]/i.test(imported)) {
      issues.push({ file, message: `Business CSS imports Personal style: ${imported}` });
    }
  }
  for (const override of collectRootTokenOverrides(css, file)) {
    issues.push({
      file,
      selector: override,
      message: "Experience folder must not override :root/html/body --exits-* tokens",
    });
  }
  for (const parsed of parseCssSelectors(file, css)) {
    if (folder === "personal" && (parsed.owner === "business" || parsed.owner === "unknown")) {
      if (options?.allowOppositeOwner?.(parsed.selector, parsed.owner)) continue;
      issues.push({
        file,
        selector: parsed.selector,
        message: "Personal stylesheet contains a Business-owned selector",
      });
    }
    if (folder === "business" && (parsed.owner === "personal" || parsed.owner === "unknown")) {
      if (options?.allowOppositeOwner?.(parsed.selector, parsed.owner)) continue;
      issues.push({
        file,
        selector: parsed.selector,
        message: "Business stylesheet contains a Personal-owned selector",
      });
    }
  }
  return issues;
}

export function unscopedExperienceSelectors(file: string, css: string): string[] {
  return [
    ...new Set(
      parseCssSelectors(file, css)
        .filter((item) => item.unscopedExperience)
        .map((item) => item.selector),
    ),
  ].sort();
}

export function playgroundLeakSelectors(file: string, css: string): string[] {
  return parseCssSelectors(file, css)
    .filter((item) => {
      if (item.owner === "playground" || item.owner === "personal" || item.owner === "business") {
        return false;
      }
      if (/^(from|to|\d+%)$/i.test(item.selector)) return false;
      // Playground may style html/body only when the selector is still playground-qualified.
      if (/^(?::root|html|body)\b/i.test(item.selector) && !PLAYGROUND_CLASS.test(item.selector)) {
        return true;
      }
      return item.owner === "shared" && !PLAYGROUND_CLASS.test(item.selector);
    })
    .map((item) => item.selector);
}
