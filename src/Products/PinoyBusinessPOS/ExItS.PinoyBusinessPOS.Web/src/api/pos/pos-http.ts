import { getPosAccessToken } from "@/api/platform/pos-access-token";
import { createCorrelationId } from "@/api/platform/platform-http";
import {
  captureSessionEpoch,
  getActiveSessionEpoch,
  maybeNotifyAuthenticationLost,
} from "@/session/session-expiry";
import { getDurableInstallationDeviceId } from "@/workspace/browser-installation-identity";

export const POS_API_BASE_PATH = "/pos-api";

/** Relative POS API URL (e.g. SignalR hub under the Vite /pos-api proxy). */
export function posApiUrl(path: string): string {
  assertRelativePosBase(POS_API_BASE_PATH);
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${POS_API_BASE_PATH}${suffix}`;
}

const ABSOLUTE_API_PATTERN = /^https?:\/\//i;

export type PosProblemDetails = {
  title?: string;
  status?: number;
  detail?: string;
  errorCode?: string;
  traceId?: string;
  /** Idempotency conflict body (409): `conflict_payload_mismatch` and the recorded entity id. */
  outcomeCode?: string;
  serverReference?: string;
};

export class PosApiError extends Error {
  readonly status: number;
  readonly problem: PosProblemDetails;
  readonly requestCorrelationId?: string;

  constructor(status: number, problem: PosProblemDetails, requestCorrelationId?: string) {
    super(problem.detail ?? problem.title ?? `POS API request failed (${status})`);
    this.name = "PosApiError";
    this.status = status;
    this.problem = problem;
    this.requestCorrelationId = requestCorrelationId;
  }

  get errorCode(): string | undefined {
    return this.problem.errorCode;
  }
}

export function assertRelativePosBase(baseUrl: string): void {
  if (
    ABSOLUTE_API_PATTERN.test(baseUrl) ||
    baseUrl.includes("://") ||
    /:(?:8092)\b/.test(baseUrl)
  ) {
    throw new Error("POS API calls must stay on the relative /pos-api origin.");
  }
}

function readStringField(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === "string" ? value : undefined;
}

function parseProblem(payload: unknown): PosProblemDetails {
  if (typeof payload !== "object" || payload === null) {
    return {};
  }

  const record = payload as Record<string, unknown>;
  const extensions =
    typeof record.extensions === "object" && record.extensions !== null
      ? (record.extensions as Record<string, unknown>)
      : undefined;

  return {
    title: readStringField(record, "title"),
    status: typeof record.status === "number" ? record.status : undefined,
    detail: readStringField(record, "detail"),
    errorCode:
      readStringField(record, "errorCode") ??
      readStringField(record, "ErrorCode") ??
      (extensions ? readStringField(extensions, "errorCode") : undefined) ??
      (extensions ? readStringField(extensions, "ErrorCode") : undefined),
    traceId: readStringField(record, "traceId") ?? readStringField(record, "TraceId"),
    outcomeCode: readStringField(record, "outcomeCode") ?? readStringField(record, "OutcomeCode"),
    serverReference:
      readStringField(record, "serverReference") ?? readStringField(record, "ServerReference"),
  };
}

export type PosWorkspaceScope = {
  organizationId: string;
  /** Optional for organization-level Manage Business APIs. */
  branchId?: string | null;
};

export class PosPreDispatchAbortError extends Error {
  readonly abortedBeforeSend = true as const;

  constructor(message = "POS request aborted before dispatch because session or workspace context changed.") {
    super(message);
    this.name = "PosPreDispatchAbortError";
  }
}

export type PosHttpResponse<T> = {
  data: T;
  status: number;
};

export type PosRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  /** When set, sent as multipart; do not also set `body`. Browser sets Content-Type boundary. */
  formData?: FormData;
  signal?: AbortSignal;
  workspace: PosWorkspaceScope;
  /** Extra headers (e.g. Idempotency-Key / X-Pos-Payload-Hash for mutations). */
  headers?: Record<string, string>;
  /**
   * When provided, pins the request to the originating session's access token and refuses to
   * borrow another session's token if credentials changed before `fetch()` is dispatched.
   */
  expectedAccessToken?: string | null;
  /** When provided, verifies the originating session epoch is still active immediately before `fetch()`. */
  expectedSessionEpoch?: number;
  /** Synchronous pre-dispatch hook invoked immediately before `fetch()` (after all async preparation). */
  beforeDispatch?: () => void;
  /** Invoked synchronously once pre-dispatch validation passed and `fetch()` is about to run. */
  onDispatch?: () => void;
};

function buildPosHeaders(
  workspace: PosWorkspaceScope,
  requestCorrelationId: string,
  accept: string,
  accessToken: string | null,
): Headers {
  const headers = new Headers({
    Accept: accept,
    "X-Correlation-Id": requestCorrelationId,
    "X-Pos-Organization-Id": workspace.organizationId,
  });

  if (workspace.branchId) {
    headers.set("X-Pos-Branch-Id", workspace.branchId);
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const installation = getDurableInstallationDeviceId();
  if (installation.ok) {
    headers.set("X-Pos-Installation-Device-Id", installation.installationDeviceId);
  }

  return headers;
}

async function throwIfNotOk(
  response: Response,
  requestCorrelationId: string,
  path: string,
  authContext: { requestSessionEpoch: number; sentAccessToken: string | null },
): Promise<void> {
  if (response.ok) {
    return;
  }
  let problem: PosProblemDetails = { status: response.status };
  try {
    problem = { ...problem, ...parseProblem(await response.json()) };
  } catch {
    // Non-JSON error bodies still surface as a status-only problem.
  }
  maybeNotifyAuthenticationLost({
    status: response.status,
    errorCode: problem.errorCode,
    detail: problem.detail,
    path,
    requestSessionEpoch: authContext.requestSessionEpoch,
    isCurrentCredential:
      authContext.sentAccessToken === null
        ? true
        : getPosAccessToken() === authContext.sentAccessToken,
  });
  if (import.meta.env.DEV) {
    console.warn("[pos-api]", response.status, path, problem.errorCode ?? problem.detail ?? "");
  }
  throw new PosApiError(response.status, problem, requestCorrelationId);
}

function resolveDispatchAuthContext(options: PosRequestOptions): {
  requestSessionEpoch: number;
  sentAccessToken: string | null;
} {
  if (
    options.expectedSessionEpoch !== undefined &&
    getActiveSessionEpoch() !== options.expectedSessionEpoch
  ) {
    throw new PosPreDispatchAbortError();
  }
  const liveToken = getPosAccessToken();
  if (options.expectedAccessToken !== undefined && liveToken !== options.expectedAccessToken) {
    throw new PosPreDispatchAbortError();
  }
  options.beforeDispatch?.();
  options.onDispatch?.();
  return {
    requestSessionEpoch: options.expectedSessionEpoch ?? captureSessionEpoch(),
    sentAccessToken:
      options.expectedAccessToken !== undefined ? options.expectedAccessToken : liveToken,
  };
}

export async function posRequestWithStatus<T>(
  options: PosRequestOptions,
): Promise<PosHttpResponse<T>> {
  assertRelativePosBase(POS_API_BASE_PATH);

  const method = options.method ?? "GET";
  const requestCorrelationId = createCorrelationId();
  const authContext = resolveDispatchAuthContext(options);
  const headers = buildPosHeaders(
    options.workspace,
    requestCorrelationId,
    "application/json",
    authContext.sentAccessToken,
  );

  if (options.headers) {
    for (const [key, value] of Object.entries(options.headers)) {
      if (value) {
        headers.set(key, value);
      }
    }
  }

  let body: BodyInit | undefined;
  if (options.formData !== undefined) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  const response = await fetch(`${POS_API_BASE_PATH}${options.path}`, {
    method,
    credentials: "include",
    headers,
    body,
    signal: options.signal,
  });

  await throwIfNotOk(response, requestCorrelationId, options.path, authContext);

  if (response.status === 204) {
    return { data: undefined as T, status: response.status };
  }

  return { data: (await response.json()) as T, status: response.status };
}

export async function posRequest<T>(options: PosRequestOptions): Promise<T> {
  const result = await posRequestWithStatus<T>(options);
  return result.data;
}

export async function posRequestBlob(options: PosRequestOptions): Promise<Blob> {
  assertRelativePosBase(POS_API_BASE_PATH);

  const method = options.method ?? "GET";
  const requestCorrelationId = createCorrelationId();
  const authContext = resolveDispatchAuthContext(options);
  const headers = buildPosHeaders(
    options.workspace,
    requestCorrelationId,
    "*/*",
    authContext.sentAccessToken,
  );

  const response = await fetch(`${POS_API_BASE_PATH}${options.path}`, {
    method,
    credentials: "include",
    headers,
    signal: options.signal,
  });

  await throwIfNotOk(response, requestCorrelationId, options.path, authContext);
  return response.blob();
}
