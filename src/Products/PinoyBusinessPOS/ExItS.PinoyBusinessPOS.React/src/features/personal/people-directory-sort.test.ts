import { describe, expect, it } from "vitest";
import {
  filterPeopleRows,
  groupPeopleRowsByLetter,
} from "@/features/personal/PeopleListSection";
import type { PeopleRowModel } from "@/features/personal/people-status";

function row(id: string, name: string, status: PeopleRowModel["connectionStatus"] = "local"): PeopleRowModel {
  return {
    contact: {
      id,
      displayName: name,
      resolvedUserIdentityId: null,
      resolvedPublicUserId: null,
      linkedUserIdentityId: null,
      status: "Active",
      createdAtUtc: "2026-01-01T00:00:00.000Z",
    },
    connectionStatus: status,
    identityLine: status === "local" ? "local" : "exits",
    publicUserId: undefined,
    utang: undefined,
    previousClosed: [],
    lentTotal: 0,
    lentCount: 0,
    oweTotal: 0,
    oweCount: 0,
  };
}

describe("People directory name sort", () => {
  const rows = [
    row("j", "Juan Dela Cruz", "request_sent"),
    row("a", "Ana Cruz", "connected"),
    row("e", "Eduard Uytoco", "local"),
  ];

  it("defaults to A–Z with letter groups A → E → J", () => {
    const filtered = filterPeopleRows(rows, "all", "");
    expect(filtered.map((r) => r.contact.displayName)).toEqual([
      "Ana Cruz",
      "Eduard Uytoco",
      "Juan Dela Cruz",
    ]);
    expect(groupPeopleRowsByLetter(filtered).map(([letter]) => letter)).toEqual(["A", "E", "J"]);
  });

  it("toggles to Z–A with letter groups J → E → A", () => {
    const filtered = filterPeopleRows(rows, "all", "", "desc");
    expect(filtered.map((r) => r.contact.displayName)).toEqual([
      "Juan Dela Cruz",
      "Eduard Uytoco",
      "Ana Cruz",
    ]);
    expect(groupPeopleRowsByLetter(filtered, "desc").map(([letter]) => letter)).toEqual([
      "J",
      "E",
      "A",
    ]);
  });

  it("preserves active filter while reversing name order", () => {
    const filtered = filterPeopleRows(rows, "connected", "", "desc");
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.contact.displayName).toBe("Ana Cruz");
  });

  it("preserves search while reversing name order", () => {
    const filtered = filterPeopleRows(rows, "all", "cruz", "desc");
    expect(filtered.map((r) => r.contact.displayName)).toEqual([
      "Juan Dela Cruz",
      "Ana Cruz",
    ]);
  });
});
