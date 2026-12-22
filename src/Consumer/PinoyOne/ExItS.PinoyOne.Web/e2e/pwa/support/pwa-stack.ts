import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import type { Page, Route } from "@playwright/test";
import { installPersonalFixtures, ME } from "../../support/consumer-fixtures";

/**
 * One loopback server for service-worker E2E. It serves a copy of the production `dist` (so tests
 * can publish an upgraded worker) and answers `/platform-api` and `/pos-api` with the synthetic
 * Consumer fixtures. Requests the service worker forwards reach this server, which Playwright route
 * mocks cannot see. No real API, database or Business application is involved.
 */

export type StubAccount = "ana" | "ben";

export const PWA_STACK_CONTROL_PREFIX = "/__pwa-e2e";

export const ACCOUNTS: Record<
  StubAccount,
  { userId: string; username: string; displayName: string }
> = {
  ana: { userId: ME, username: "ana@example.com", displayName: "Ana Reyes" },
  ben: {
    userId: "eeeeeeee-0000-4000-8000-0000000000b2",
    username: "ben@example.com",
    displayName: "Ben Cruz",
  },
};

export type PwaStackState = {
  account: StubAccount | null;
  posDown: boolean;
  apiRequests: string[];
};

export type PwaStack = {
  origin: string;
  root: string;
  state: PwaStackState;
  reset(): void;
  publishUpgrade(): string;
  close(): Promise<void>;
};

type StubRequest = {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
};
type StubResponse = { status: number; contentType?: string; body: string };
type Handler = (route: Route) => Promise<unknown> | unknown;

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

/** A worker another application could register on the same origin under its own scope. */
const FOREIGN_WORKER = "self.addEventListener('fetch', () => undefined);";

/** Records the handlers `installPersonalFixtures` registers so plain HTTP requests can reuse them. */
async function captureFixtureHandlers(empty: boolean) {
  const handlers: Array<{ pattern: string; handler: Handler }> = [];
  const page = {
    route: async (pattern: string, handler: Handler) => {
      handlers.push({ pattern, handler });
    },
  } as unknown as Page;
  await installPersonalFixtures(page, empty);
  return handlers;
}

async function runHandler(handler: Handler, request: StubRequest): Promise<StubResponse | null> {
  let response: StubResponse | null = null;
  const route = {
    request: () => ({
      url: () => request.url,
      method: () => request.method,
      headers: () => request.headers,
      postDataJSON: () => (request.body ? JSON.parse(request.body) : null),
    }),
    fulfill: async (options: { status?: number; contentType?: string; body?: string }) => {
      response = {
        status: options.status ?? 200,
        contentType: options.contentType,
        body: options.body ?? "",
      };
    },
    fallback: async () => undefined,
  } as unknown as Route;
  await handler(route);
  return response;
}

function json(body: unknown, status = 200): StubResponse {
  return { status, contentType: "application/json", body: JSON.stringify(body) };
}

function sessionResponse(state: PwaStackState, request: StubRequest): StubResponse | null {
  const { url, method } = request;
  if (url.includes("/api/v1/platform/antiforgery/token")) {
    return json({ headerName: "X-XSRF-TOKEN", token: "pwa-e2e-csrf" });
  }
  if (url.includes("/api/v1/platform/auth/me") && method === "GET") {
    if (!state.account) return json({ errorCode: "application.auth.session_invalid" }, 401);
    const account = ACCOUNTS[state.account];
    return json({
      sessionId: `session-${state.account}`,
      userId: account.userId,
      username: account.username,
      displayName: account.displayName,
      email: account.username,
      accountClass: "Personal",
      homeOrganizationId: null,
      organizationContextLocked: false,
    });
  }
  if (url.includes("/api/v1/platform/auth/login") && method === "POST") {
    const login = JSON.parse(request.body || "{}") as { usernameOrEmail?: string };
    state.account = login.usernameOrEmail?.startsWith("ben") ? "ben" : "ana";
    const account = ACCOUNTS[state.account];
    return json({
      sessionId: `session-${state.account}`,
      userId: account.userId,
      username: account.username,
      displayName: account.displayName,
      email: account.username,
      accountClass: "Personal",
      homeOrganizationId: null,
      organizationContextLocked: false,
    });
  }
  if (url.includes("/api/v1/platform/auth/logout") && method === "POST") {
    if (!request.headers["x-xsrf-token"]) return json({ detail: "antiforgery required" }, 400);
    state.account = null;
    return { status: 204, body: "" };
  }
  if (url.includes("/api/v1/platform/auth/token") && method === "POST") {
    if (!state.account) return json({ detail: "session invalid" }, 401);
    return json({ accessToken: `pwa-e2e-buyer-${state.account}`, productAccessAllowed: false });
  }
  if (url.includes("/api/v1/platform/auth/organizations")) {
    return json([]);
  }
  if (url.includes("/api/v1/platform/auth/")) {
    return json({}, 404);
  }
  return null;
}

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function send(res: http.ServerResponse, response: StubResponse) {
  res.writeHead(response.status, {
    "Content-Type": response.contentType ?? "text/plain",
    "Cache-Control": "no-store",
  });
  res.end(response.body);
}

export async function startPwaStack(options: { distDir: string; port: number }): Promise<PwaStack> {
  const pristine = path.resolve(options.distDir);
  if (!fs.existsSync(path.join(pristine, "sw.js"))) {
    throw new Error(`Production build with sw.js not found in ${pristine}. Run npm run build.`);
  }
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pinoy-one-pwa-e2e-"));
  const copyDist = () => {
    fs.rmSync(root, { recursive: true, force: true });
    fs.cpSync(pristine, root, { recursive: true });
  };
  copyDist();

  const fixtures = {
    ana: await captureFixtureHandlers(false),
    ben: await captureFixtureHandlers(true),
  };
  const state: PwaStackState = { account: null, posDown: false, apiRequests: [] };
  const origin = `http://127.0.0.1:${options.port}`;

  async function handleApi(req: http.IncomingMessage, res: http.ServerResponse, pathname: string) {
    const isPos = pathname.startsWith("/pos-api/");
    const request: StubRequest = {
      url: `${origin}${req.url ?? pathname}`,
      method: req.method ?? "GET",
      headers: Object.fromEntries(
        Object.entries(req.headers).map(([key, value]) => [key, String(value)]),
      ),
      body: await readBody(req),
    };
    state.apiRequests.push(`${request.method} ${pathname}`);

    if (isPos && state.posDown) {
      return send(res, { status: 502, body: "POS unavailable" });
    }
    if (!isPos) {
      const session = sessionResponse(state, request);
      if (session) return send(res, session);
    }
    if (!state.account) {
      return send(res, json({ errorCode: "application.auth.session_invalid" }, 401));
    }
    const scope = isPos ? "pos-api" : "platform-api";
    for (const { pattern, handler } of fixtures[state.account]) {
      if (!pattern.includes(scope)) continue;
      const response = await runHandler(handler, request);
      if (response) return send(res, response);
    }
    return send(res, json({ detail: "not mocked" }, 404));
  }

  function serveFile(res: http.ServerResponse, pathname: string) {
    if (pathname === "/business/sw.js") {
      res.writeHead(200, { "Content-Type": CONTENT_TYPES[".js"], "Cache-Control": "no-cache" });
      return res.end(FOREIGN_WORKER);
    }
    const relative = decodeURIComponent(pathname).replace(/^\/+/, "");
    const file = path.resolve(root, relative);
    const inside = file.startsWith(root + path.sep);
    if (inside && relative && fs.existsSync(file) && fs.statSync(file).isFile()) {
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, {
        "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
        "Cache-Control":
          relative === "sw.js" || ext === ".html" ? "no-cache" : "public, max-age=31536000",
      });
      return res.end(fs.readFileSync(file));
    }
    if (path.extname(pathname)) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": CONTENT_TYPES[".html"], "Cache-Control": "no-cache" });
    return res.end(fs.readFileSync(path.join(root, "index.html")));
  }

  function reset() {
    state.account = null;
    state.posDown = false;
    state.apiRequests = [];
    copyDist();
  }

  /** Publishes a new build: a changed shell revision makes the browser install a new worker. */
  function publishUpgrade() {
    const swPath = path.join(root, "sw.js");
    const sw = fs.readFileSync(swPath, "utf8");
    const revision = `e2e-upgrade-${Date.now()}`;
    const upgraded = sw.replace(
      /(url:"index\.html",revision:")[^"]+"/,
      (_match, prefix: string) => `${prefix}${revision}"`,
    );
    if (upgraded === sw) throw new Error("index.html precache revision not found in sw.js");
    fs.writeFileSync(swPath, upgraded);
    return revision;
  }

  /** Test control channel, called from Playwright's request context (never through the worker). */
  async function handleControl(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    pathname: string,
  ) {
    const body = await readBody(req);
    if (pathname === `${PWA_STACK_CONTROL_PREFIX}/reset`) {
      reset();
      return send(res, json(state));
    }
    if (pathname === `${PWA_STACK_CONTROL_PREFIX}/upgrade`) {
      return send(res, json({ revision: publishUpgrade() }));
    }
    if (pathname === `${PWA_STACK_CONTROL_PREFIX}/state`) {
      if (req.method === "POST") {
        const update = JSON.parse(body || "{}") as Partial<PwaStackState>;
        if ("account" in update) state.account = update.account ?? null;
        if ("posDown" in update) state.posDown = Boolean(update.posDown);
      }
      return send(res, json(state));
    }
    return send(res, json({ detail: "unknown control" }, 404));
  }

  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", origin).pathname;
    if (pathname.startsWith(`${PWA_STACK_CONTROL_PREFIX}/`)) {
      handleControl(req, res, pathname).catch((error: unknown) => {
        send(res, { status: 500, body: String(error) });
      });
      return;
    }
    if (pathname.startsWith("/platform-api/") || pathname.startsWith("/pos-api/")) {
      handleApi(req, res, pathname).catch((error: unknown) => {
        send(res, { status: 500, body: String(error) });
      });
      return;
    }
    serveFile(res, pathname);
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(options.port, "127.0.0.1", () => resolve());
  });

  return {
    origin,
    root,
    state,
    reset,
    publishUpgrade,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => {
          fs.rmSync(root, { recursive: true, force: true });
          resolve();
        });
      }),
  };
}
