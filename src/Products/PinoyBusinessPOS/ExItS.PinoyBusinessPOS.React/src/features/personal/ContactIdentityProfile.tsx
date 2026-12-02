import {
  contactSheetStatusLabel,
  formatContactSheetDueLabel,
} from "@/features/personal/ContactBalanceSummary";
import type { PeopleRowModel } from "@/features/personal/people-status";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Sheet upper profile stack (centered):
 * kind badge → overdue badge (when applicable)
 */
export function ContactIdentityProfile({
  row,
  statusFallback,
  statusId,
  testId,
}: {
  row: PeopleRowModel;
  statusFallback: string;
  statusId: string;
  testId: string;
}) {
  const { t } = useI18n();
  const kindLabel = contactSheetStatusLabel(row, statusFallback, t);
  const dueLabel = row.utang ? formatContactSheetDueLabel(row.utang.dueDateUtc, t) : null;
  const overdueBadge = dueLabel?.overdue ? dueLabel : null;

  return (
    <div
      id={statusId}
      className="personal-contact-sheet__profile"
      data-testid={testId}
    >
      <span
        className="personal-contact-sheet__kind-badge"
        data-testid={`${testId}-kind`}
      >
        {kindLabel}
      </span>

      {overdueBadge ? (
        <span
          className="personal-contact-sheet__overdue-badge"
          data-testid={`${testId}-due`}
        >
          {overdueBadge.text}
        </span>
      ) : null}
    </div>
  );
}
