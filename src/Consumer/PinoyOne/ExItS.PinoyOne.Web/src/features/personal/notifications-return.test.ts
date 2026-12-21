import { afterEach, describe, expect, it } from "vitest";
import {
  isNotificationsDestination,
  isNotificationsReturnPath,
  peekNotificationsReturnTo,
  rememberNotificationsReturnTo,
  resolveNotificationsReturnTo,
  takeNotificationsReturnTo,
} from "@/features/personal/notifications-return";

describe("notifications-return", () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it("rejects notifications self-path and external urls", () => {
    expect(isNotificationsReturnPath("/personal/notifications")).toBe(false);
    expect(isNotificationsReturnPath("/personal/notifications?x=1")).toBe(false);
    expect(isNotificationsReturnPath("//evil.example")).toBe(false);
    expect(isNotificationsReturnPath("https://evil.example")).toBe(false);
    expect(isNotificationsReturnPath("/org/products")).toBe(true);
    expect(isNotificationsReturnPath("/personal/utang")).toBe(true);
  });

  it("identifies notifications overlay destinations", () => {
    expect(isNotificationsDestination("/personal/notifications")).toBe(true);
    expect(isNotificationsDestination("/personal/notifications?x=1")).toBe(true);
    expect(isNotificationsDestination("/personal/notifications/archived")).toBe(false);
    expect(isNotificationsDestination("/personal/more")).toBe(false);
  });

  it("remembers and resolves personal return path", () => {
    rememberNotificationsReturnTo("/personal/utang");
    expect(peekNotificationsReturnTo(null)?.returnTo).toBe("/personal/utang");
    expect(resolveNotificationsReturnTo(null)?.returnTo).toBe("/personal/utang");
    expect(takeNotificationsReturnTo()).toBeNull();
  });

  it("prefers location state and clears storage", () => {
    rememberNotificationsReturnTo("/personal/more");
    const resolved = resolveNotificationsReturnTo({ returnTo: "/personal/utang" });
    expect(resolved).toEqual({ returnTo: "/personal/utang" });
    expect(sessionStorage.getItem("exits.notifications.returnTo")).toBeNull();
  });
});
