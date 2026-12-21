import { platformRequest } from "@/api/platform/platform-http";

export const WEB_HANDOFF_PATH = "/api/v1/platform/auth/web-handoff";

export type BusinessHandoffTicket = {
  ticket: string;
  targetApp: string;
  returnPath: string;
  expiresAtUtc: string;
};

function pick(raw: Record<string, unknown>, camel: string, pascal: string): unknown {
  return raw[camel] ?? raw[pascal];
}

/**
 * Asks Platform for a one-time Business ticket (B3 web handoff, target `organization`).
 * From an isolated Consumer session the server mints a separate Business session for the
 * owner and keeps the Consumer session signed in. The Consumer client never receives a
 * Business session token; it only forwards the ticket to the Business host.
 */
export async function createBusinessHandoffTicket(input: {
  organizationId: string;
  returnPath?: string;
}): Promise<BusinessHandoffTicket> {
  const raw = await platformRequest<Record<string, unknown>>({
    method: "POST",
    path: WEB_HANDOFF_PATH,
    body: {
      targetApp: "organization",
      organizationId: input.organizationId,
      returnPath: input.returnPath ?? null,
    },
  });
  const ticket = String(pick(raw, "ticket", "Ticket") ?? "");
  if (!ticket) {
    throw new Error("Business handoff ticket was empty.");
  }
  return {
    ticket,
    targetApp: String(pick(raw, "targetApp", "TargetApp") ?? "organization"),
    returnPath: String(pick(raw, "returnPath", "ReturnPath") ?? "/"),
    expiresAtUtc: String(pick(raw, "expiresAtUtc", "ExpiresAtUtc") ?? ""),
  };
}
