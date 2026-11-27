import { describe, expect, it } from "vitest";
import {
  applyControlShape,
  applyMotion,
  applyNavigationMode,
  applyPrimaryColor,
  applyUiPreferences,
  defaultUiPreferences,
  nextNavigationModeCycle,
  parseUiPreferences,
  PRIMARY_COLOR_OPTIONS,
  UI_PREFERENCES_STORAGE_KEY,
} from "@/lib/preferences/ui-preferences";

describe("ui preferences", () => {
  it("defaults to System, English, Balance, Green, Standard, System motion, Standard navigation", () => {
    expect(defaultUiPreferences).toEqual({
      theme: "system",
      locale: "en",
      density: "balance",
      primaryColor: "green",
      backgroundColor: "theme",
      controlShape: "standard",
      motion: "system",
      navigationMode: "standard",
      tabStyle: "tabs",
    });
    expect(parseUiPreferences(null)).toEqual(defaultUiPreferences);
  });

  it("rejects malformed storage values", () => {
    expect(parseUiPreferences("{")).toEqual(defaultUiPreferences);
    expect(parseUiPreferences(JSON.stringify({ theme: "neon", locale: "en" }))).toEqual(
      defaultUiPreferences,
    );
  });

  it("uses a POS-client storage key and never stores tokens", () => {
    expect(UI_PREFERENCES_STORAGE_KEY).toBe("exits.pos-client.ui-preferences.v1");
    expect(UI_PREFERENCES_STORAGE_KEY).not.toMatch(/token|session|auth/i);
  });

  it("accepts Philippine locales and rejects unknown ones", () => {
    expect(parseUiPreferences(JSON.stringify({ theme: "light", locale: "ceb-PH" }))).toEqual({
      theme: "light",
      locale: "ceb-PH",
      density: "balance",
      primaryColor: "green",
      backgroundColor: "theme",
      controlShape: "standard",
      motion: "system",
      navigationMode: "standard",
      tabStyle: "tabs",
    });
    expect(parseUiPreferences(JSON.stringify({ theme: "light", locale: "ar" }))).toEqual(
      defaultUiPreferences,
    );
  });

  it("defaults missing appearance fields from older storage", () => {
    expect(parseUiPreferences(JSON.stringify({ theme: "dark", locale: "en" }))).toEqual({
      theme: "dark",
      locale: "en",
      density: "balance",
      primaryColor: "green",
      backgroundColor: "theme",
      controlShape: "standard",
      motion: "system",
      navigationMode: "standard",
      tabStyle: "tabs",
    });
  });

  it("migrates saved density values to design-system balance", () => {
    expect(
      parseUiPreferences(JSON.stringify({ theme: "light", locale: "en", density: "comfort" })),
    ).toMatchObject({ theme: "light", locale: "en", density: "balance" });
    expect(
      parseUiPreferences(JSON.stringify({ theme: "light", locale: "en", density: "compact" })),
    ).toMatchObject({ theme: "light", locale: "en", density: "balance" });
    applyUiPreferences(
      parseUiPreferences(JSON.stringify({ theme: "light", locale: "en", density: "compact" })),
    );
    expect(document.documentElement.dataset.density).toBe("balance");
  });

  it("accepts nine primary colors and control shape / motion", () => {
    expect(PRIMARY_COLOR_OPTIONS).toEqual([
      "green",
      "teal",
      "cyan",
      "blue",
      "indigo",
      "violet",
      "fuchsia",
      "rose",
      "orange",
    ]);
    expect(PRIMARY_COLOR_OPTIONS).toHaveLength(9);
    for (const primaryColor of PRIMARY_COLOR_OPTIONS) {
      expect(
        parseUiPreferences(
          JSON.stringify({
            theme: "light",
            locale: "en",
            density: "balance",
            primaryColor,
            controlShape: "pill",
            motion: "reduced",
          }),
        ),
      ).toMatchObject({ primaryColor, controlShape: "pill", motion: "reduced" });
    }
    expect(
      parseUiPreferences(
        JSON.stringify({
          theme: "light",
          locale: "en",
          controlShape: "soft",
        }),
      ),
    ).toMatchObject({ controlShape: "soft" });
  });

  it("migrates retired Amber primary to Orange", () => {
    expect(
      parseUiPreferences(
        JSON.stringify({
          theme: "light",
          locale: "en",
          primaryColor: "amber",
        }),
      ),
    ).toMatchObject({ primaryColor: "orange" });
  });

  it("applies primary, control shape, motion, and navigation mode to documentElement", () => {
    applyPrimaryColor("violet");
    expect(document.documentElement.dataset.primary).toBe("violet");
    expect(document.documentElement.dataset.accent).toBe("violet");

    applyPrimaryColor("teal");
    expect(document.documentElement.dataset.primary).toBe("teal");

    applyPrimaryColor("cyan");
    expect(document.documentElement.dataset.primary).toBe("cyan");
    expect(document.documentElement.dataset.accent).toBe("cyan");

    applyPrimaryColor("orange");
    expect(document.documentElement.dataset.primary).toBe("orange");
    expect(document.documentElement.dataset.accent).toBe("orange");

    applyControlShape("pill");
    expect(document.documentElement.dataset.controlShape).toBe("pill");

    applyControlShape("soft");
    expect(document.documentElement.dataset.controlShape).toBe("soft");

    applyMotion("reduced");
    expect(document.documentElement.dataset.motion).toBe("reduced");

    applyNavigationMode("compact");
    expect(document.documentElement.dataset.navigationMode).toBe("compact");

    applyNavigationMode("reveal");
    expect(document.documentElement.dataset.navigationMode).toBe("reveal");

    applyNavigationMode("hidden");
    expect(document.documentElement.dataset.navigationMode).toBe("hidden");

    applyUiPreferences(defaultUiPreferences);
    expect(document.documentElement.dataset.primary).toBe("green");
    expect(document.documentElement.dataset.background).toBe("theme");
    expect(document.documentElement.dataset.controlShape).toBe("standard");
    expect(document.documentElement.dataset.motion).toBe("system");
    expect(document.documentElement.dataset.navigationMode).toBe("standard");
  });

  it("accepts standard, compact, hidden, and reveal navigation mode", () => {
    expect(
      parseUiPreferences(
        JSON.stringify({
          theme: "light",
          locale: "en",
          navigationMode: "compact",
        }),
      ),
    ).toMatchObject({ navigationMode: "compact" });
    expect(
      parseUiPreferences(
        JSON.stringify({
          theme: "light",
          locale: "en",
          navigationMode: "reveal",
        }),
      ),
    ).toMatchObject({ navigationMode: "reveal" });
    expect(
      parseUiPreferences(
        JSON.stringify({
          theme: "light",
          locale: "en",
          navigationMode: "hidden",
        }),
      ),
    ).toMatchObject({ navigationMode: "hidden" });
    expect(
      parseUiPreferences(
        JSON.stringify({
          theme: "light",
          locale: "en",
          navigationMode: "standard",
        }),
      ),
    ).toMatchObject({ navigationMode: "standard" });
  });

  it("cycles navigation mode full → icons → hidden → full", () => {
    expect(nextNavigationModeCycle("standard")).toBe("compact");
    expect(nextNavigationModeCycle("compact")).toBe("hidden");
    expect(nextNavigationModeCycle("hidden")).toBe("standard");
    expect(nextNavigationModeCycle("reveal")).toBe("standard");
  });
});
