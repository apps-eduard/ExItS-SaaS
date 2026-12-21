import { stripLocalValidationRunStamp } from "@/lib/local-validation-run-stamp";

/** Store name shown on customer documents, without Local Validation run stamps. */
export function storeDisplayName(organizationDisplayName: string | null | undefined): string {
  const raw = organizationDisplayName?.trim() ?? "";
  if (!raw) {
    return "";
  }
  return stripLocalValidationRunStamp(raw) || raw;
}
