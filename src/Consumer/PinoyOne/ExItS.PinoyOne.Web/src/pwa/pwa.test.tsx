import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProviders } from "@/app/providers";
import { PwaUpdateNotice } from "@/pwa/PwaUpdateNotice";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createPwaManifest,
  PWA_API_PATH_PATTERN,
  PWA_AUTH_PATH_PATTERN,
  PWA_CACHE_PREFIX,
  PWA_PLATFORM_API_PATH_PATTERN,
  PWA_THEME_COLOR,
} from "@/pwa/pwa-manifest";
import { UI_PREFERENCES_STORAGE_KEY } from "@/lib/preferences/ui-preferences";

describe("PWA manifest", () => {
  it("declares the installable standalone Pinoy One identity", () => {
    const manifest = createPwaManifest();
    expect(manifest.id).toBe("/?app=pinoy-one");
    expect(manifest.name).toBe("Pinoy One");
    expect(manifest.short_name).toBe("Pinoy One");
    expect(manifest.start_url).toBe("/personal/home");
    expect(manifest.scope).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toBe(PWA_THEME_COLOR);
    expect(PWA_API_PATH_PATTERN.test("/api/v1/sales")).toBe(true);
    expect(PWA_AUTH_PATH_PATTERN.test("/api/v1/platform/auth/me")).toBe(true);
    expect(PWA_API_PATH_PATTERN.test("/appearance")).toBe(false);
    expect(PWA_PLATFORM_API_PATH_PATTERN.test("/platform-api/api/v1/platform/auth/me")).toBe(true);
  });

  it("ships one manifest, Pinoy One caches, and NetworkOnly API/auth routes", () => {
    const manifest = createPwaManifest();
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual([
      "192x192",
      "512x512",
      "192x192",
      "512x512",
    ]);
    expect(manifest.icons.filter((icon) => icon.purpose === "maskable")).toHaveLength(2);
    expect(PWA_CACHE_PREFIX).toBe("pinoy-one");
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const vite = readFileSync(path.join(root, "vite.config.ts"), "utf8");
    expect(vite).toContain("cacheId: PWA_CACHE_PREFIX");
    expect(vite).toContain('handler: "NetworkOnly"');
    expect(vite).toContain("/platform-api/");
    expect(vite).toContain("/pos-api/");
    expect(vite).toContain("auth|session");
    expect(vite).not.toContain("manifest-personal");
  });
});

describe("PWA update notice", () => {
  it("stays hidden until an update is waiting", () => {
    render(
      <AppProviders>
        <PwaUpdateNotice visible={false} onRefresh={vi.fn()} />
      </AppProviders>,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("requires an explicit Refresh and never auto-applies", async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    render(
      <AppProviders>
        <PwaUpdateNotice visible onRefresh={onRefresh} />
      </AppProviders>,
    );
    expect(onRefresh).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("Refresh to get the latest version");
    await user.click(screen.getByRole("button", { name: "Refresh now" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows Filipino copy", () => {
    window.localStorage.setItem(
      UI_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ theme: "light", locale: "fil-PH" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("requires an explicit Refresh and never auto-applies", async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    render(
      <AppProviders>
        <PwaUpdateNotice visible onRefresh={onRefresh} />
      </AppProviders>,
    );
    expect(onRefresh).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Refresh to get the latest version");
    expect(dialog).toHaveTextContent("A new version of ExItS is ready on this device.");
    await user.click(screen.getByRole("button", { name: "Refresh now" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100"));
    expect(screen.getByRole("button", { name: "Loading 100%" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Loading 100%" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows Filipino copy", async () => {
    window.localStorage.setItem(
      UI_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ theme: "light", locale: "fil-PH" }),
    );
    render(
      <AppProviders>
        <PwaUpdateNotice visible onRefresh={vi.fn()} />
      </AppProviders>,
    );
    expect(
      await screen.findByText("I-refresh para sa pinakabagong bersyon"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "I-refresh ngayon" })).toBeInTheDocument();
  });

  it("offers only refresh and cannot be postponed", () => {
    const onRefresh = vi.fn();
    render(
      <AppProviders>
        <PwaUpdateNotice visible onRefresh={onRefresh} guard={() => false} />
      </AppProviders>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Refresh to get the latest version");
    expect(screen.getByRole("button", { name: "Refresh now" })).toBeEnabled();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(onRefresh).not.toHaveBeenCalled();
  });
});