import { beforeEach, describe, expect, it, vi } from "vitest";

const platformRequest = vi.hoisted(() => vi.fn());
const listAccountProfiles = vi.hoisted(() => vi.fn());
const ensureAccountProfile = vi.hoisted(() => vi.fn());

vi.mock("@/api/platform/platform-http", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/platform/platform-http")>();
  return { ...actual, platformRequest };
});

vi.mock("@/api/platform/platform-auth-client", () => ({
  listAccountProfiles,
  ensureAccountProfile,
}));

const personalProfile = { id: "p-1", accountClass: "Personal", status: "Active" };
const organizationProfile = { id: "o-1", accountClass: "Organization", status: "Active" };

import { PlatformApiError } from "@/api/platform/platform-http";
import {
  createPinoyOneHandoff,
  PINOY_ONE_HANDOFF_TARGET,
  resolvePinoyOneOrigin,
  WEB_HANDOFF_PATH,
} from "@/handoff/pinoy-one-handoff";

const ORIGIN = "http://one.exits.localhost:2130";

describe("resolvePinoyOneOrigin", () => {
  it("accepts a bare http(s) origin", () => {
    expect(resolvePinoyOneOrigin(ORIGIN)).toBe(ORIGIN);
    expect(resolvePinoyOneOrigin("https://one.example.com/")).toBe("https://one.example.com");
  });

  it.each([
    undefined,
    "",
    "   ",
    "one.exits.localhost:2130",
    "javascript:alert(1)",
    "ftp://one.example.com",
    "http://one.example.com/app",
    "http://one.example.com/?next=/",
    "http://one.example.com/#x",
    "http://user:pass@one.example.com",
  ])("disables the transition for %s", (raw) => {
    expect(resolvePinoyOneOrigin(raw)).toBeNull();
  });
});

describe("createPinoyOneHandoff", () => {
  beforeEach(() => {
    platformRequest.mockReset();
    listAccountProfiles.mockReset();
    ensureAccountProfile.mockReset();
    listAccountProfiles.mockResolvedValue({ ok: true, profiles: [organizationProfile, personalProfile] });
  });

  it("does not call Platform when Pinoy One is not configured", async () => {
    await expect(createPinoyOneHandoff("/", null)).resolves.toEqual({
      ok: false,
      reason: "not-configured",
    });
    expect(platformRequest).not.toHaveBeenCalled();
    expect(listAccountProfiles).not.toHaveBeenCalled();
  });

  it("uses an existing Personal profile without creating or selecting one", async () => {
    platformRequest.mockResolvedValue({ ticket: "t", targetApp: "personal" });
    await createPinoyOneHandoff("/", ORIGIN);
    expect(ensureAccountProfile).not.toHaveBeenCalled();
    expect(platformRequest).toHaveBeenCalledTimes(1);
    expect(platformRequest.mock.calls[0][0].path).toBe(WEB_HANDOFF_PATH);
  });

  it("ensures a Personal profile for an owner who has none before requesting the ticket", async () => {
    listAccountProfiles.mockResolvedValue({ ok: true, profiles: [organizationProfile] });
    ensureAccountProfile.mockResolvedValue({ ok: true, profile: personalProfile });
    platformRequest.mockResolvedValue({ ticket: "t", targetApp: "personal" });

    const result = await createPinoyOneHandoff("/", ORIGIN);

    expect(ensureAccountProfile).toHaveBeenCalledWith("Personal");
    expect(ensureAccountProfile.mock.invocationCallOrder[0]).toBeLessThan(
      platformRequest.mock.invocationCallOrder[0],
    );
    expect(result.ok).toBe(true);
  });

  it("treats an inactive Personal profile as missing", async () => {
    listAccountProfiles.mockResolvedValue({
      ok: true,
      profiles: [organizationProfile, { ...personalProfile, status: "Suspended" }],
    });
    ensureAccountProfile.mockResolvedValue({ ok: true, profile: personalProfile });
    platformRequest.mockResolvedValue({ ticket: "t", targetApp: "personal" });
    await createPinoyOneHandoff("/", ORIGIN);
    expect(ensureAccountProfile).toHaveBeenCalledWith("Personal");
  });

  it("stops without a ticket when the Personal profile cannot be ensured", async () => {
    listAccountProfiles.mockResolvedValue({ ok: true, profiles: [organizationProfile] });
    ensureAccountProfile.mockResolvedValue({ ok: false, status: 403, body: null });
    await expect(createPinoyOneHandoff("/", ORIGIN)).resolves.toEqual({
      ok: false,
      reason: "rejected",
      status: 403,
    });
    expect(platformRequest).not.toHaveBeenCalled();
  });

  it("stops without a ticket when profiles cannot be listed", async () => {
    listAccountProfiles.mockResolvedValue({ ok: false, status: 401, body: null });
    await expect(createPinoyOneHandoff("/", ORIGIN)).resolves.toEqual({
      ok: false,
      reason: "rejected",
      status: 401,
    });
    expect(ensureAccountProfile).not.toHaveBeenCalled();
    expect(platformRequest).not.toHaveBeenCalled();
  });

  it("requests a Consumer ticket and builds the Pinoy One establish URL", async () => {
    platformRequest.mockResolvedValue({
      ticket: "tkt-123",
      targetApp: PINOY_ONE_HANDOFF_TARGET,
      returnPath: "/",
      expiresAtUtc: "2026-12-21T00:00:00Z",
    });

    const result = await createPinoyOneHandoff("/start-business", ORIGIN);

    expect(platformRequest).toHaveBeenCalledWith({
      method: "POST",
      path: WEB_HANDOFF_PATH,
      body: { targetApp: "personal", returnPath: "/start-business" },
    });
    expect(result).toEqual({
      ok: true,
      url: "http://one.exits.localhost:2130/session/establish?ticket=tkt-123",
    });
  });

  it.each(["//evil.example.com", "https://evil.example.com/x", "\\\\evil", "relative"])(
    "sends a root return path instead of %s",
    async (returnPath) => {
      platformRequest.mockResolvedValue({ ticket: "t", targetApp: "personal" });
      await createPinoyOneHandoff(returnPath, ORIGIN);
      expect(platformRequest.mock.calls[0][0].body.returnPath).toBe("/");
    },
  );

  it("never forwards a Business session token in the URL", async () => {
    platformRequest.mockResolvedValue({ ticket: "only-ticket", targetApp: "personal" });
    const result = await createPinoyOneHandoff("/", ORIGIN);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const url = new URL(result.url);
      expect([...url.searchParams.keys()]).toEqual(["ticket"]);
    }
  });

  it("reports a Platform refusal, e.g. staff without a Personal profile", async () => {
    platformRequest.mockRejectedValue(
      new PlatformApiError(409, { title: "AccountProfileNotAvailable" }),
    );
    await expect(createPinoyOneHandoff("/", ORIGIN)).resolves.toEqual({
      ok: false,
      reason: "rejected",
      status: 409,
    });
  });

  it("rejects a ticket minted for another application", async () => {
    platformRequest.mockResolvedValue({ ticket: "t", targetApp: "organization" });
    await expect(createPinoyOneHandoff("/", ORIGIN)).resolves.toEqual({
      ok: false,
      reason: "invalid-response",
    });
  });

  it("rejects an empty ticket", async () => {
    platformRequest.mockResolvedValue({ ticket: " ", targetApp: "personal" });
    await expect(createPinoyOneHandoff("/", ORIGIN)).resolves.toEqual({
      ok: false,
      reason: "invalid-response",
    });
  });
});
