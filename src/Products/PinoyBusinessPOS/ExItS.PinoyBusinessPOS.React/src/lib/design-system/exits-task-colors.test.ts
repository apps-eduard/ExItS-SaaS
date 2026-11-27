import { describe, expect, it } from "vitest";
import {
  EXITS_TASK_COLOR_IDS,
  exitsTaskColorFromId,
  exitsTaskColorHex,
} from "@/lib/design-system/exits-task-colors";

describe("exits-task-colors", () => {
  it("exposes six decorative colors", () => {
    expect(EXITS_TASK_COLOR_IDS).toHaveLength(6);
  });

  it("assigns a stable color from task id (not index)", () => {
    const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    expect(exitsTaskColorFromId(id)).toBe(exitsTaskColorFromId(id));
    expect(exitsTaskColorHex(id)).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("spreads different ids across the palette", () => {
    const colors = new Set(
      [
        "11111111-1111-4111-8111-111111111101",
        "11111111-1111-4111-8111-111111111102",
        "11111111-1111-4111-8111-111111111103",
        "11111111-1111-4111-8111-111111111104",
        "11111111-1111-4111-8111-111111111105",
        "11111111-1111-4111-8111-111111111106",
        "22222222-2222-4222-8222-222222222201",
        "33333333-3333-4333-8333-333333333301",
      ].map(exitsTaskColorFromId),
    );
    expect(colors.size).toBeGreaterThan(1);
  });
});
