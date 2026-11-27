import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  Card,
  CardContent,
  CardExpandPanel,
  CardFace,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import {
  CARD_MOTION_DEFAULT,
  CARD_MOTION_PRESETS,
  CARD_MOTION_USAGE,
} from "@/components/shadcn/card-motion";
import { resetExitsReducedMotionStoreForTests } from "@/lib/motion/use-exits-reduced-motion";

function installMatchMediaMock() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

beforeEach(() => {
  installMatchMediaMock();
  resetExitsReducedMotionStoreForTests();
  document.documentElement.removeAttribute("data-reduced-motion");
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-reduced-motion");
  resetExitsReducedMotionStoreForTests();
  vi.unstubAllGlobals();
});

describe("Card motion presets", () => {
  it("defaults to none and keeps static API", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Static</CardTitle>
        </CardHeader>
        <CardContent>Body</CardContent>
      </Card>,
    );
    const card = screen.getByText("Static").closest("[data-slot=card]");
    expect(card).toHaveAttribute("data-motion", CARD_MOTION_DEFAULT);
    expect(card).toHaveClass("exits-card");
    expect(card).not.toHaveAttribute("data-interactive");
  });

  it("exposes every preset and usage strings", () => {
    expect(CARD_MOTION_PRESETS).toEqual([
      "none",
      "lift",
      "press",
      "reveal",
      "flip",
      "expand",
    ]);
    for (const preset of CARD_MOTION_PRESETS) {
      expect(CARD_MOTION_USAGE[preset]).toContain("Card");
    }
  });

  it("documents CSS ownership and no idle will-change", () => {
    const css = readFileSync(resolve(__dirname, "card-motion.css"), "utf8");
    const ts = readFileSync(resolve(__dirname, "card-motion.ts"), "utf8");
    expect(ts).toMatch(/CSS-first/);
    expect(css).not.toMatch(/will-change:\s*transform/);
    expect(css).toContain("@keyframes exits-card-reveal");
  });

  it("fires onClick once for press (no duplicate)", () => {
    const onClick = vi.fn();
    render(
      <Card motion="press" onClick={onClick} aria-label="Press card">
        Press
      </Card>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Press card" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("flips on click and keyboard without duplicate toggles from effects", () => {
    const onFlipped = vi.fn();
    render(
      <Card
        motion="flip"
        onFlippedChange={onFlipped}
        aria-label="Flip card"
      >
        <CardFace face="front">Front</CardFace>
        <CardFace face="back">Back</CardFace>
      </Card>,
    );
    const card = screen.getByRole("button", { name: "Flip card" });
    fireEvent.click(card);
    expect(card).toHaveAttribute("data-flipped", "true");
    expect(onFlipped).toHaveBeenCalledTimes(1);
    expect(onFlipped).toHaveBeenCalledWith(true);

    fireEvent.keyDown(card, { key: "Enter" });
    expect(onFlipped).toHaveBeenCalledTimes(2);
    expect(card).not.toHaveAttribute("data-flipped", "true");
  });

  it("expands and collapses the panel", () => {
    render(
      <Card motion="expand" aria-label="Expand card">
        <CardContent>Summary</CardContent>
        <CardExpandPanel>
          <p>Detail</p>
        </CardExpandPanel>
      </Card>,
    );
    const card = screen.getByRole("button", { name: "Expand card" });
    expect(card).not.toHaveAttribute("data-expanded", "true");
    fireEvent.click(card);
    expect(card).toHaveAttribute("data-expanded", "true");
    fireEvent.keyDown(card, { key: " " });
    expect(card).not.toHaveAttribute("data-expanded", "true");
  });

  it("clears reveal flag after animation end", () => {
    render(
      <Card motion="reveal" aria-label="Reveal">
        Hello
      </Card>,
    );
    const card = screen.getByText("Hello").closest("[data-slot=card]");
    expect(card).toHaveAttribute("data-revealing", "true");
    fireEvent.animationEnd(card!);
    expect(card).not.toHaveAttribute("data-revealing");
  });

  it("suppresses reveal when reduced-motion turns on", async () => {
    render(
      <Card motion="reveal" aria-label="Reveal">
        Hello
      </Card>,
    );
    const card = screen.getByText("Hello").closest("[data-slot=card]");
    expect(card).toHaveAttribute("data-revealing", "true");
    await act(async () => {
      document.documentElement.setAttribute("data-reduced-motion", "true");
    });
    expect(card).not.toHaveAttribute("data-revealing", "true");
  });

  it("does not activate when aria-disabled", () => {
    const onFlipped = vi.fn();
    render(
      <Card
        motion="flip"
        aria-disabled="true"
        onFlippedChange={onFlipped}
        aria-label="Disabled flip"
      >
        X
      </Card>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Disabled flip" }));
    expect(onFlipped).not.toHaveBeenCalled();
  });
});
