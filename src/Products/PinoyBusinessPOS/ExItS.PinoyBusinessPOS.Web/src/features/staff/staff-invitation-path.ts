/** Staff invitation accept route in Pinoy Business POS. */
export const STAFF_INVITATION_ACCEPT_PATH = "/staff/invitations/accept";

/** Invitation links issued before the application split. Redirected to the Business route. */
export const LEGACY_STAFF_INVITATION_ACCEPT_PATH = "/personal/invitations/accept";

export function staffInvitationAcceptHref(token: string): string {
  return `${STAFF_INVITATION_ACCEPT_PATH}?token=${encodeURIComponent(token)}`;
}
