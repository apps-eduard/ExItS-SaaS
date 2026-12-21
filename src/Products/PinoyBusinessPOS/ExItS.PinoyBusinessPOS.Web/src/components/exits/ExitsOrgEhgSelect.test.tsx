import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ExitsOrgEhgSelect } from "@/components/exits/ExitsOrgEhgSelect";
import {
  ORG_EHG_SELECT_GLASS_DEFAULT_COMMAND,
  ORG_EHG_SELECT_GLASS_MENU_RADIUS,
} from "@/features/ui-standards/org-enterprise-hybrid-glass/org-ehg-select-glass-global-default";
import {
  applyControlShape,
  applyDensity,
  defaultUiPreferences,
} from "@/lib/preferences/ui-preferences";

describe("ExitsOrgEhgSelect", () => {
  afterEach(() => {
    document.documentElement.dataset.theme = "system";
    applyDensity(defaultUiPreferences.density);
    applyControlShape(defaultUiPreferences.controlShape);
  });

  it("locks Org EHG select-glass recipe and selects an option", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ExitsOrgEhgSelect
        label="Status"
        value=""
        onChange={onChange}
        testId="ehg-status"
        options={[
          { value: "open", label: "Open" },
          { value: "closed", label: "Closed" },
        ]}
      />,
    );

    const field = screen.getByTestId("ehg-status-field");
    expect(field).toHaveAttribute("data-recipe", ORG_EHG_SELECT_GLASS_DEFAULT_COMMAND);
    expect(field).toHaveAttribute("data-appearance", "stacked");
    expect(field).toHaveAttribute("data-size", "md");
    expect(field).toHaveAttribute("data-card-shape", "auto");
    expect(field).toHaveAttribute("data-org-ehg", "product");
    expect(field).toHaveClass("org-ehg-qa-glass--size-md");
    expect(field.style.getPropertyValue("--org-ehg-qa-radius")).toBe("");

    const trigger = screen.getByTestId("ehg-status");
    expect(trigger).toHaveAttribute("data-size", "md");
    expect(trigger).toHaveAttribute("data-card-shape", "auto");
    expect(trigger).toHaveClass("org-ehg-qa-glass--size-md");
    expect(trigger.style.getPropertyValue("--org-ehg-qa-radius")).toBe("");

    await user.click(trigger);
    await user.click(screen.getByTestId("ehg-status-option-open"));
    expect(onChange).toHaveBeenCalledWith("open");
  });

  it("adopts Preferences density and control shape on the document", () => {
    applyDensity("comfort");
    applyControlShape("pill");
    expect(document.documentElement.dataset.density).toBe("comfort");
    expect(document.documentElement.dataset.controlShape).toBe("pill");

    render(
      <ExitsOrgEhgSelect
        label="Trend period"
        value="previous-month"
        onChange={vi.fn()}
        testId="ehg-trend-prefs"
        options={[
          { value: "this-month", label: "This month" },
          { value: "previous-month", label: "Previous month" },
        ]}
      />,
    );

    const field = screen.getByTestId("ehg-trend-prefs-field");
    expect(field).toHaveAttribute("data-card-shape", "auto");
    expect(field).not.toHaveAttribute("data-density");
    expect(screen.getByTestId("ehg-trend-prefs")).toHaveAttribute("data-card-shape", "auto");
  });

  it("keeps menu Soft-control radius under Pill Preferences (not circular)", async () => {
    applyControlShape("pill");
    expect(document.documentElement.dataset.controlShape).toBe("pill");

    const selectCss = readFileSync(
      resolve(
        __dirname,
        "../../features/ui-standards/org-enterprise-hybrid-glass/org-enterprise-hybrid-glass.css",
      ),
      "utf8",
    );
    expect(selectCss).toMatch(
      /\.org-ehg-qa-select-glass-menu\s*\{[^}]*--org-ehg-glass-menu-radius:\s*var\(--exits-radius-soft,\s*0\.6875rem\)/s,
    );
    expect(selectCss).not.toMatch(
      /\.org-ehg-qa-select-glass-menu\s*\{[^}]*--org-ehg-glass-menu-radius:\s*var\(--exits-control-radius\)/s,
    );
    expect(ORG_EHG_SELECT_GLASS_MENU_RADIUS).toBe("var(--exits-radius-soft, 0.6875rem)");
    expect(ORG_EHG_SELECT_GLASS_MENU_RADIUS).not.toContain("--exits-control-radius");

    const user = userEvent.setup();
    render(
      <ExitsOrgEhgSelect
        label="Trend period"
        value="last-3-months"
        onChange={vi.fn()}
        testId="ehg-trend-pill-menu"
        options={[
          { value: "this-month", label: "This month" },
          { value: "last-3-months", label: "Last 3 months" },
          { value: "last-6-months", label: "Last 6 months" },
        ]}
      />,
    );

    await user.click(screen.getByTestId("ehg-trend-pill-menu"));
    await waitFor(() => {
      const menu = screen
        .getByTestId("ehg-trend-pill-menu-menu")
        .closest(".org-ehg-qa-select-glass-menu");
      expect(menu).toBeTruthy();
      expect(screen.getByText("This month")).toBeVisible();
      expect(screen.getByText("Last 6 months")).toBeVisible();
    });
  });

  it("applies org-ehg-glass-menu--dark when document theme is dark", async () => {
    document.documentElement.dataset.theme = "dark";
    const user = userEvent.setup();
    render(
      <ExitsOrgEhgSelect
        label="Trend period"
        value="previous-month"
        onChange={vi.fn()}
        testId="ehg-trend"
        options={[
          { value: "this-month", label: "This month" },
          { value: "previous-month", label: "Previous month" },
        ]}
      />,
    );

    await user.click(screen.getByTestId("ehg-trend"));
    await waitFor(() => {
      const menu = screen.getByTestId("ehg-trend-menu").closest(".org-ehg-qa-select-glass-menu");
      expect(menu).toHaveClass("org-ehg-glass-menu--dark");
    });
  });

  it("keeps light menu surface when document theme is light", async () => {
    document.documentElement.dataset.theme = "light";
    const user = userEvent.setup();
    render(
      <ExitsOrgEhgSelect
        label="Trend period"
        value="previous-month"
        onChange={vi.fn()}
        testId="ehg-trend-light"
        options={[
          { value: "this-month", label: "This month" },
          { value: "previous-month", label: "Previous month" },
        ]}
      />,
    );

    await user.click(screen.getByTestId("ehg-trend-light"));
    await waitFor(() => {
      const menu = screen
        .getByTestId("ehg-trend-light-menu")
        .closest(".org-ehg-qa-select-glass-menu");
      expect(menu).not.toHaveClass("org-ehg-glass-menu--dark");
    });
  });
});
