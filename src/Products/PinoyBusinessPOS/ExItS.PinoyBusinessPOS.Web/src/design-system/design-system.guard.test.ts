import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { motionCurve, motionLoop, motionTime } from "@/design-system/motion/motion";

const root = resolve(import.meta.dirname);
const srcRoot = resolve(root, "..");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

const files = walk(root).filter((file) => !/\.test\.tsx?$/.test(file));
const read = (file: string) => readFileSync(file, "utf8");
const withoutComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "");

function declarations(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/(--ds-[\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2].trim()]),
  );
}

describe("ExItS Business Design System", () => {
  it("can be taken out: it imports nothing from the application", () => {
    const escapes = files
      .filter((file) => /\.tsx?$/.test(file))
      .flatMap((file) =>
        [...read(file).matchAll(/from\s+"([^"]+)"|import\s+"([^"]+)"/g)]
          .map((match) => match[1] ?? match[2])
          .filter((spec) => spec.startsWith("@/") || resolvesOutside(file, spec))
          .map((spec) => `${relative(root, file)} -> ${spec}`),
      );
    expect(escapes).toEqual([]);
  });

  it("is used only through its one public entry", () => {
    const deep = walk(srcRoot)
      .filter((file) => /\.tsx?$/.test(file) && !file.startsWith(root))
      .filter((file) => /from\s+"@\/design-system\//.test(read(file)))
      .map((file) => relative(srcRoot, file));
    expect(deep).toEqual([]);
  });

  it("keeps color values in the themes only", () => {
    const hits = files
      .filter((file) => file.endsWith(".css") && !file.endsWith("themes.css"))
      .filter((file) => /#[0-9a-f]{3,8}\b/i.test(withoutComments(read(file))))
      .map((file) => relative(root, file));
    expect(hits).toEqual([]);
  });

  it("styles nothing outside its own root and names", () => {
    const leaks = files
      .filter((file) => file.endsWith(".css"))
      .flatMap((file) =>
        [...withoutComments(read(file)).matchAll(/([^{}]+)\{/g)]
          .flatMap((match) => match[1].split(/,(?![^(]*\))/))
          .map((selector) => selector.trim())
          .filter((selector) => selector && !/^(@|to$|from$|[\d.]+%$|prefers|\(|min-|max-)/.test(selector))
          .filter((selector) => !/\.ds(?![\w])|\.ds-/.test(selector))
          .map((selector) => `${relative(root, file)}: ${selector}`),
      );
    expect(leaks).toEqual([]);
  });

  it("shows the same dark theme when it is chosen and when the device asks for it", () => {
    const css = read(join(root, "tokens/themes.css"));
    const [light, chosen, followed] = [...css.matchAll(/\.ds \{([^}]+)\}/g)].map((match) => declarations(match[1]));
    expect(Object.keys(chosen)).toEqual(Object.keys(light));
    expect(followed).toEqual(chosen);
  });

  it("has one set of motion values for CSS and for Motion", () => {
    const css = declarations(read(join(root, "motion/motion.css")).split(":root")[0]);
    for (const [name, ms] of Object.entries(motionTime)) expect(css[`--ds-time-${name}`]).toBe(`${ms}ms`);
    for (const [name, ms] of Object.entries(motionLoop)) expect(css[`--ds-loop-${name}`]).toBe(`${ms}ms`);
    for (const [name, curve] of Object.entries(motionCurve)) {
      expect(css[`--ds-curve-${name}`]).toBe(`cubic-bezier(${curve.join(", ")})`);
    }
  });

  it("keeps text and controls readable in light and dark", () => {
    const css = read(join(root, "tokens/themes.css"));
    const [light, dark] = [...css.matchAll(/\.ds \{([^}]+)\}/g)].map((match) => declarations(match[1]));
    const pairs: [string, string, number][] = [
      ["ink", "sheet", 4.5],
      ["ink-soft", "sheet", 4.5],
      ["primary", "sheet", 4.5],
      ["on-primary", "primary", 4.5],
      ["danger", "sheet", 4.5],
      ["ink", "danger-soft", 4.5],
      ["ink", "success-soft", 4.5],
      ["ink", "warning-soft", 4.5],
      ["on-ground", "ground", 4.5],
      ["on-ground-soft", "ground", 4.5],
      ["line-strong", "sheet", 3],
      ["focus", "sheet", 3],
    ];
    for (const theme of [light, dark]) {
      for (const [ink, surface, least] of pairs) {
        const ratio = contrast(theme[`--ds-${ink}`], theme[`--ds-${surface}`]);
        expect(ratio, `${ink} on ${surface}`).toBeGreaterThanOrEqual(least);
      }
    }
  });
});

function resolvesOutside(file: string, spec: string): boolean {
  return spec.startsWith(".") && !resolve(file, "..", spec).startsWith(root);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}
