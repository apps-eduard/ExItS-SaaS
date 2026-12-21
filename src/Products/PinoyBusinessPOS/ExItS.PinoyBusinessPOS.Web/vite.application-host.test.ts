import type { ClientRequest, IncomingMessage } from "node:http";
import { describe, expect, it } from "vitest";
import {
  POS_WEB_APPLICATION_HOST,
  preserveIsolatedApplicationHost,
  requestHostName,
  resolveBusinessAppHosts,
  resolveIsolatedAppHosts,
} from "./vite.application-host";

function proxyRequest() {
  const headers: Record<string, string> = { host: "127.0.0.1:8091" };
  return {
    headers,
    request: {
      setHeader: (name: string, value: string) => {
        headers[name.toLowerCase()] = value;
      },
    } as unknown as ClientRequest,
  };
}

describe("vite isolated application hosts", () => {
  it("is empty unless explicitly configured, keeping legacy combined-client behaviour", () => {
    expect(resolveIsolatedAppHosts(undefined)).toEqual([]);
    expect(resolveIsolatedAppHosts("")).toEqual([]);
  });

  it("parses comma-separated *.localhost host names", () => {
    expect(resolveIsolatedAppHosts(" Consumer.localhost, business.localhost,consumer.localhost ")).toEqual([
      "consumer.localhost",
      "business.localhost",
    ]);
  });

  it.each(["consumer.localhost:5177", "http://consumer.localhost", "consumer.example.com", "*.localhost"])(
    "rejects %s",
    (value) => {
      expect(() => resolveIsolatedAppHosts(value)).toThrow(/EXITS_ISOLATED_APP_HOSTS/);
    },
  );

  it("always includes the Pinoy Business POS development host", () => {
    expect(resolveBusinessAppHosts(undefined)).toEqual([POS_WEB_APPLICATION_HOST]);
    expect(POS_WEB_APPLICATION_HOST).toBe("pos.exits.localhost");
    expect(resolveBusinessAppHosts("pos.exits.localhost,tenant.localhost")).toEqual([
      "pos.exits.localhost",
      "tenant.localhost",
    ]);
  });

  it("drops the port from the browser Host header", () => {
    expect(requestHostName("Business.localhost:5177")).toBe("business.localhost");
    expect(requestHostName(undefined)).toBeUndefined();
  });

  it("forwards the browser host only for configured isolated application hosts", () => {
    const preserve = preserveIsolatedApplicationHost(["business.localhost"]);

    const isolated = proxyRequest();
    preserve(isolated.request, { headers: { host: "business.localhost:5177" } } as IncomingMessage);
    expect(isolated.headers.host).toBe("business.localhost");

    const legacy = proxyRequest();
    preserve(legacy.request, { headers: { host: "127.0.0.1:5177" } } as IncomingMessage);
    expect(legacy.headers.host).toBe("127.0.0.1:8091");
  });
});
