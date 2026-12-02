import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/shadcn/button";
import { Badge } from "@/components/shadcn/badge";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { QrScanOrEnter } from "@/features/qr/QrScanOrEnter";
import { useI18n } from "@/i18n/I18nProvider";
import type { PersonalContactDto, ResolvedPublicUserDto } from "@/api/platform/personal-types";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";

type Props = {
  disabled?: boolean;
  initialSubject?: string | null;
  resolved: ResolvedPublicUserDto | null;
  existingContact: PersonalContactDto | null;
  busy?: boolean;
  sheetActive?: boolean;
  onResolve: (subjectOrPayload: string) => void;
  onClear: () => void;
};

/** Personal People create: resolve Personal QR/ID and confirm identity before add. */
export function PersonalIdentityResolvePanel({
  disabled,
  initialSubject,
  resolved,
  existingContact,
  busy,
  sheetActive = true,
  onResolve,
  onClear,
}: Props) {
  const { t } = useI18n();
  const [seeded, setSeeded] = useState(false);
  const seededInitialSubject = useRef(false);
  const clearProps = buttonPropsFromActionPreset("reset");

  useEffect(() => {
    const seed = initialSubject?.trim();
    if (!seed || seededInitialSubject.current || seeded) {
      return;
    }
    seededInitialSubject.current = true;
    setSeeded(true);
    onResolve(seed);
  }, [initialSubject, onResolve, seeded]);

  return (
    <section className="flex min-w-0 flex-col gap-3" data-testid="personal-identity-resolve-panel">
      {!resolved ? (
        <QrScanOrEnter
          expectedPurpose="personal"
          entryChooser="segmented"
          sheetActive={sheetActive}
          disabled={disabled || busy}
          onResolvedPayload={(value) => onResolve(value)}
        />
      ) : null}

      {resolved ? (
        <div
          className="people-add-search-sheet__result"
          data-testid="identity-confirmation"
        >
          <PersonAvatar name={resolved.displayName} size="directory" soft />
          <div className="people-add-search-sheet__result-copy min-w-0 flex-1">
            <p className="people-add-search-sheet__result-name m-0 font-semibold">
              {existingContact
                ? t("people.add.alreadyAddedTitle")
                : t("people.add.identityFound")}
            </p>
            <p className="people-add-search-sheet__result-name m-0">{resolved.displayName}</p>
            <p className="people-add-search-sheet__result-id m-0 break-all">
              {resolved.publicUserId}
            </p>
            {resolved.maskedEmail ? (
              <p className="people-add-search-sheet__result-meta m-0">{resolved.maskedEmail}</p>
            ) : null}
            {!existingContact ? (
              <p className="people-add-search-sheet__result-meta m-0">
                {t("people.identityPanel.confirmHint")}
              </p>
            ) : null}
          </div>
          <Badge
            variant="outline"
            size="sm"
            tone={existingContact ? "warning" : "success"}
          >
            {existingContact
              ? t("people.add.alreadyAddedTitle")
              : t("people.connectSheet.ready")}
          </Badge>
          <div className="people-add-search-sheet__result-clear mt-1 w-full">
            <Button
              type="button"
              variant={clearProps?.variant ?? "ghost"}
              tone={clearProps?.tone ?? "neutral"}
              size="sm"
              data-testid="personal-identity-clear"
              disabled={busy}
              onClick={onClear}
            >
              {t("qr.clear")}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
