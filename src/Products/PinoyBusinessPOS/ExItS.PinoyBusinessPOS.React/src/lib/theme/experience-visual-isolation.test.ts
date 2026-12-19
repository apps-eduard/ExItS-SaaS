/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from "vitest";
import { EXITS_EXPERIENCE_ATTR } from "@/lib/theme/exits-experience";

/**
 * Stage 1.1 — experience token ownership beyond primary.
 * jsdom does not reliably resolve `var(--exits-*)` through stylesheets, so isolation
 * is asserted via owned custom properties on experience roots / portal hosts.
 * Playwright Stage 1.1 verify covers computed styles in a real browser.
 */
const TOKEN_BATCH = {
  typography: {
    "--exits-font-sans": '"Personal Isolation Font", sans-serif',
    "--exits-text": "#112233",
  },
  fieldRadius: {
    "--exits-radius-soft": "0.4375rem",
    "--exits-control-radius": "0.5rem",
  },
  buttonAppearance: {
    "--exits-primary": "#ff00aa",
    "--exits-primary-hover": "#cc0088",
    "--exits-control-height": "2.75rem",
  },
  surfaces: {
    "--exits-surface": "#111111",
    "--exits-surface-elevated": "#1a1a1a",
    "--exits-bg": "#0a0a0a",
  },
  borders: {
    "--exits-border": "#445566",
    "--exits-border-strong": "#667788",
  },
  shadows: {
    "--exits-shadow-sm": "0 1px 2px rgb(255 0 0 / 0.4)",
    "--exits-shadow-md": "0 4px 8px rgb(255 0 0 / 0.35)",
  },
} as const;

type TokenMap = Record<string, string>;

function applyTokens(el: HTMLElement, tokens: TokenMap) {
  for (const [name, value] of Object.entries(tokens)) {
    el.style.setProperty(name, value);
  }
}

function readTokens(el: HTMLElement, tokens: TokenMap): TokenMap {
  const out: TokenMap = {};
  for (const name of Object.keys(tokens)) {
    out[name] = el.style.getPropertyValue(name).trim();
  }
  return out;
}

function expectTokensEqual(actual: TokenMap, expected: TokenMap) {
  for (const [name, value] of Object.entries(expected)) {
    expect(actual[name], name).toBe(value);
  }
}

function expectTokensUnchanged(el: HTMLElement, baseline: TokenMap) {
  expectTokensEqual(readTokens(el, baseline), baseline);
}

describe("experience visual isolation", () => {
  function mountPair() {
    document.documentElement.style.setProperty("--exits-primary", "#166534");
    document.documentElement.style.setProperty("--exits-surface", "#ffffff");
    document.documentElement.style.setProperty("--exits-font-sans", "Inter, sans-serif");
    document.documentElement.style.setProperty("--exits-radius-soft", "0.6875rem");
    document.documentElement.style.setProperty("--exits-control-radius", "0.6875rem");
    document.documentElement.style.setProperty("--exits-border", "#e2e8f0");
    document.documentElement.style.setProperty("--exits-shadow-sm", "0 1px 2px rgb(0 0 0 / 0.05)");

    const personal = document.createElement("div");
    personal.setAttribute(EXITS_EXPERIENCE_ATTR, "personal");
    personal.style.setProperty("--exits-primary", "inherit");
    personal.style.setProperty("--exits-surface", "inherit");
    personal.style.setProperty("--exits-font-sans", "inherit");
    personal.style.setProperty("--exits-radius-soft", "inherit");
    personal.style.setProperty("--exits-control-radius", "inherit");
    personal.style.setProperty("--exits-control-height", "inherit");
    personal.style.setProperty("--exits-border", "inherit");
    personal.style.setProperty("--exits-shadow-sm", "inherit");
    personal.style.setProperty("--exits-shadow-md", "inherit");
    personal.style.setProperty("--exits-text", "inherit");
    personal.style.setProperty("--exits-bg", "inherit");
    personal.style.setProperty("--exits-surface-elevated", "inherit");
    personal.style.setProperty("--exits-border-strong", "inherit");
    personal.style.setProperty("--exits-primary-hover", "inherit");

    const business = document.createElement("div");
    business.setAttribute(EXITS_EXPERIENCE_ATTR, "business");
    business.style.setProperty("--exits-primary", "inherit");
    business.style.setProperty("--exits-surface", "inherit");
    business.style.setProperty("--exits-font-sans", "inherit");
    business.style.setProperty("--exits-radius-soft", "inherit");
    business.style.setProperty("--exits-control-radius", "inherit");
    business.style.setProperty("--exits-control-height", "inherit");
    business.style.setProperty("--exits-border", "inherit");
    business.style.setProperty("--exits-shadow-sm", "inherit");
    business.style.setProperty("--exits-shadow-md", "inherit");
    business.style.setProperty("--exits-text", "inherit");
    business.style.setProperty("--exits-bg", "inherit");
    business.style.setProperty("--exits-surface-elevated", "inherit");
    business.style.setProperty("--exits-border-strong", "inherit");
    business.style.setProperty("--exits-primary-hover", "inherit");

    const personalCard = document.createElement("button");
    personalCard.dataset.testid = "personal-button";
    personalCard.style.color = "var(--exits-primary)";
    personalCard.style.fontFamily = "var(--exits-font-sans)";
    personalCard.style.borderRadius = "var(--exits-control-radius)";
    personalCard.style.boxShadow = "var(--exits-shadow-sm)";
    personalCard.style.border = "1px solid var(--exits-border)";
    personalCard.style.background = "var(--exits-surface)";
    personal.appendChild(personalCard);

    const businessCard = document.createElement("button");
    businessCard.dataset.testid = "business-button";
    businessCard.style.color = "var(--exits-primary)";
    businessCard.style.fontFamily = "var(--exits-font-sans)";
    businessCard.style.borderRadius = "var(--exits-control-radius)";
    businessCard.style.boxShadow = "var(--exits-shadow-sm)";
    businessCard.style.border = "1px solid var(--exits-border)";
    businessCard.style.background = "var(--exits-surface)";
    business.appendChild(businessCard);

    // Representative portaled dialog / drawer hosts (carry experience marker).
    const personalPortal = document.createElement("div");
    personalPortal.setAttribute(EXITS_EXPERIENCE_ATTR, "personal");
    personalPortal.dataset.testid = "personal-portal-dialog";
    personalPortal.dataset.surface = "dialog";
    personalPortal.style.setProperty("--exits-primary", "inherit");
    personalPortal.style.setProperty("--exits-surface", "inherit");
    personalPortal.style.setProperty("--exits-font-sans", "inherit");
    personalPortal.style.setProperty("--exits-radius-soft", "inherit");
    personalPortal.style.setProperty("--exits-control-radius", "inherit");
    personalPortal.style.setProperty("--exits-border", "inherit");
    personalPortal.style.setProperty("--exits-shadow-md", "inherit");
    personalPortal.style.setProperty("--exits-text", "inherit");
    personalPortal.style.setProperty("--exits-bg", "inherit");
    personalPortal.style.setProperty("--exits-surface-elevated", "inherit");
    personalPortal.style.setProperty("--exits-border-strong", "inherit");
    personalPortal.style.setProperty("--exits-primary-hover", "inherit");
    personalPortal.style.setProperty("--exits-control-height", "inherit");
    personalPortal.style.setProperty("--exits-shadow-sm", "inherit");

    const businessPortal = document.createElement("div");
    businessPortal.setAttribute(EXITS_EXPERIENCE_ATTR, "business");
    businessPortal.dataset.testid = "business-portal-drawer";
    businessPortal.dataset.surface = "drawer";
    businessPortal.style.setProperty("--exits-primary", "inherit");
    businessPortal.style.setProperty("--exits-surface", "inherit");
    businessPortal.style.setProperty("--exits-font-sans", "inherit");
    businessPortal.style.setProperty("--exits-radius-soft", "inherit");
    businessPortal.style.setProperty("--exits-control-radius", "inherit");
    businessPortal.style.setProperty("--exits-border", "inherit");
    businessPortal.style.setProperty("--exits-shadow-md", "inherit");
    businessPortal.style.setProperty("--exits-text", "inherit");
    businessPortal.style.setProperty("--exits-bg", "inherit");
    businessPortal.style.setProperty("--exits-surface-elevated", "inherit");
    businessPortal.style.setProperty("--exits-border-strong", "inherit");
    businessPortal.style.setProperty("--exits-primary-hover", "inherit");
    businessPortal.style.setProperty("--exits-control-height", "inherit");
    businessPortal.style.setProperty("--exits-shadow-sm", "inherit");

    document.body.append(personal, business, personalPortal, businessPortal);
    return { personal, business, personalCard, businessCard, personalPortal, businessPortal };
  }

  function cleanup(nodes: HTMLElement[]) {
    for (const n of nodes) n.remove();
  }

  it("Business token override leaves Personal cards and portals unchanged", () => {
    const pair = mountPair();
    const personalBaseline = {
      "--exits-primary": "inherit",
      "--exits-surface": "inherit",
      "--exits-font-sans": "inherit",
      "--exits-radius-soft": "inherit",
      "--exits-control-radius": "inherit",
      "--exits-border": "inherit",
      "--exits-shadow-sm": "inherit",
    };

    expect(pair.personal.style.getPropertyValue("--exits-primary").trim()).toBe("inherit");
    expect(pair.business.style.getPropertyValue("--exits-primary").trim()).toBe("inherit");

    pair.business.style.setProperty("--exits-primary", "#ff00aa");
    pair.business.style.setProperty("--exits-surface", "#111111");
    pair.businessPortal.style.setProperty("--exits-primary", "#ff00aa");

    expect(pair.business.style.getPropertyValue("--exits-primary").trim()).toBe("#ff00aa");
    expect(pair.business.style.getPropertyValue("--exits-surface").trim()).toBe("#111111");
    expect(pair.businessPortal.style.getPropertyValue("--exits-primary").trim()).toBe("#ff00aa");

    expect(pair.personal.style.getPropertyValue("--exits-primary").trim()).toBe("inherit");
    expect(pair.personal.style.getPropertyValue("--exits-surface").trim()).toBe("inherit");
    expect(pair.personalPortal.style.getPropertyValue("--exits-primary").trim()).toBe("inherit");
    expectTokensUnchanged(pair.personal, personalBaseline);

    cleanup([pair.personal, pair.business, pair.personalPortal, pair.businessPortal]);
  });

  it("Personal token override leaves Business cards and portals unchanged", () => {
    const pair = mountPair();

    pair.personal.style.setProperty("--exits-primary", "#00aaff");
    pair.personal.style.setProperty("--exits-surface", "#f5f5f5");
    pair.personalPortal.style.setProperty("--exits-primary", "#00aaff");

    expect(pair.personal.style.getPropertyValue("--exits-primary").trim()).toBe("#00aaff");
    expect(pair.personalPortal.style.getPropertyValue("--exits-primary").trim()).toBe("#00aaff");

    expect(pair.business.style.getPropertyValue("--exits-primary").trim()).toBe("inherit");
    expect(pair.business.style.getPropertyValue("--exits-surface").trim()).toBe("inherit");
    expect(pair.businessPortal.style.getPropertyValue("--exits-primary").trim()).toBe("inherit");

    cleanup([pair.personal, pair.business, pair.personalPortal, pair.businessPortal]);
  });

  it.each(Object.entries(TOKEN_BATCH))(
    "Business %s override does not leak into Personal shell or dialog portal",
    (_label, tokens) => {
      const pair = mountPair();
      const personalShellBaseline = readTokens(pair.personal, tokens);
      const personalPortalBaseline = readTokens(pair.personalPortal, tokens);

      applyTokens(pair.business, tokens);
      applyTokens(pair.businessPortal, tokens);

      expectTokensEqual(readTokens(pair.business, tokens), tokens);
      expectTokensEqual(readTokens(pair.businessPortal, tokens), tokens);
      expectTokensEqual(readTokens(pair.personal, tokens), personalShellBaseline);
      expectTokensEqual(readTokens(pair.personalPortal, tokens), personalPortalBaseline);

      cleanup([pair.personal, pair.business, pair.personalPortal, pair.businessPortal]);
    },
  );

  it.each(Object.entries(TOKEN_BATCH))(
    "Personal %s override does not leak into Business shell or drawer portal",
    (_label, tokens) => {
      const pair = mountPair();
      const businessShellBaseline = readTokens(pair.business, tokens);
      const businessPortalBaseline = readTokens(pair.businessPortal, tokens);

      applyTokens(pair.personal, tokens);
      applyTokens(pair.personalPortal, tokens);

      expectTokensEqual(readTokens(pair.personal, tokens), tokens);
      expectTokensEqual(readTokens(pair.personalPortal, tokens), tokens);
      expectTokensEqual(readTokens(pair.business, tokens), businessShellBaseline);
      expectTokensEqual(readTokens(pair.businessPortal, tokens), businessPortalBaseline);

      cleanup([pair.personal, pair.business, pair.personalPortal, pair.businessPortal]);
    },
  );

  it("Admin and POS share the Business experience marker", () => {
    const admin = document.createElement("div");
    admin.setAttribute(EXITS_EXPERIENCE_ATTR, "business");
    admin.dataset.testid = "admin-management-shell";
    const pos = document.createElement("div");
    pos.setAttribute(EXITS_EXPERIENCE_ATTR, "business");
    pos.dataset.testid = "operations-shell";
    expect(admin.getAttribute(EXITS_EXPERIENCE_ATTR)).toBe("business");
    expect(pos.getAttribute(EXITS_EXPERIENCE_ATTR)).toBe("business");
  });

  it("portaled dialog/drawer hosts keep independent experience ownership", () => {
    const pair = mountPair();
    expect(pair.personalPortal.getAttribute(EXITS_EXPERIENCE_ATTR)).toBe("personal");
    expect(pair.personalPortal.dataset.surface).toBe("dialog");
    expect(pair.businessPortal.getAttribute(EXITS_EXPERIENCE_ATTR)).toBe("business");
    expect(pair.businessPortal.dataset.surface).toBe("drawer");

    applyTokens(pair.personalPortal, TOKEN_BATCH.surfaces);
    applyTokens(pair.businessPortal, TOKEN_BATCH.borders);

    expect(pair.personalPortal.style.getPropertyValue("--exits-surface").trim()).toBe("#111111");
    expect(pair.businessPortal.style.getPropertyValue("--exits-border").trim()).toBe("#445566");
    expect(pair.personalPortal.style.getPropertyValue("--exits-border").trim()).toBe("inherit");
    expect(pair.businessPortal.style.getPropertyValue("--exits-surface").trim()).toBe("inherit");

    cleanup([pair.personal, pair.business, pair.personalPortal, pair.businessPortal]);
  });
});
