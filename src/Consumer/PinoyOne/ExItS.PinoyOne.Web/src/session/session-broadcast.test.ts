import { afterEach, describe, expect, it, vi } from "vitest";
import {
  announceConsumerSessionChange,
  CONSUMER_SESSION_CHANNEL,
  listenForConsumerSessionChanges,
} from "@/session/session-broadcast";

const cleanups: Array<() => void> = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  vi.unstubAllGlobals();
});

describe("Pinoy One session broadcast", () => {
  it("uses a Pinoy One channel and carries no account data", async () => {
    expect(CONSUMER_SESSION_CHANNEL).toBe("pinoy-one.session.v1");
    const otherTab = new BroadcastChannel(CONSUMER_SESSION_CHANNEL);
    cleanups.push(() => otherTab.close());
    const received = new Promise<unknown>((resolve) => {
      otherTab.onmessage = (event) => resolve(event.data);
    });

    announceConsumerSessionChange("signed-out");

    const data = (await received) as Record<string, unknown>;
    expect(data.type).toBe("signed-out");
    expect(Object.keys(data).sort()).toEqual(["from", "type"]);
  });

  it("hears other tabs but ignores its own messages and unknown payloads", async () => {
    const heard: string[] = [];
    cleanups.push(listenForConsumerSessionChanges((signal) => heard.push(signal)));

    announceConsumerSessionChange("signed-in");
    const otherTab = new BroadcastChannel(CONSUMER_SESSION_CHANNEL);
    cleanups.push(() => otherTab.close());
    otherTab.postMessage({ type: "signed-out", from: "another-tab" });
    otherTab.postMessage({ type: "drop-business-data", from: "another-tab" });

    await vi.waitFor(() => expect(heard).toEqual(["signed-out"]));
  });

  it("degrades to a no-op without BroadcastChannel", () => {
    vi.stubGlobal("BroadcastChannel", undefined);
    expect(() => announceConsumerSessionChange("signed-out")).not.toThrow();
    const stop = listenForConsumerSessionChanges(() => undefined);
    expect(() => stop()).not.toThrow();
  });
});
