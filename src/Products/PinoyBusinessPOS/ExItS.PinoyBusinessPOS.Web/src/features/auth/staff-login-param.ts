/** Query key Pinoy One uses to hand a generated staff login to Business sign-in. */
export const STAFF_LOGIN_QUERY_KEY = "login";

/** Platform `StaffLoginNameRules`: alphanumeric local part (≤32 plus collision digits) @ ORG######. */
const GENERATED_STAFF_LOGIN = /^[a-z0-9]{1,40}@ORG\d{6}$/i;

/**
 * Generated `<local>@ORG######` login from `?login=`, or null. Anything else (emails, free text,
 * oversized values) is ignored so the query string can only prefill a staff login, never sign in.
 */
export function readStaffLoginParam(search: string | URLSearchParams): string | null {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const value = params.get(STAFF_LOGIN_QUERY_KEY)?.trim() ?? "";
  return GENERATED_STAFF_LOGIN.test(value) ? value : null;
}
