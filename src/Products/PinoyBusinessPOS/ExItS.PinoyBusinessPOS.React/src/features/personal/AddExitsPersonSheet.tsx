import { Loader2, UserRoundPlus, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { PersonalContactDto, ResolvedPublicUserDto } from "@/api/platform/personal-types";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { Notice } from "@/components/exits/Notice";
import { Button } from "@/components/shadcn/button";
import { PersonalIdentityResolvePanel } from "@/features/personal/PersonalIdentityResolvePanel";
import {
  findExistingContact,
  isAlreadyAddedConflict,
  isPublicUserNotFound,
} from "@/features/personal/person-form-helpers";
import {
  useCreateContactMutation,
  usePersonalContactsQuery,
  useResolvePublicUserMutation,
} from "@/features/personal/people-queries";
import { useI18n } from "@/i18n/I18nProvider";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import "@/features/personal/people-connect-sheet.css";

type AddExitsPersonSheetProps = {
  open: boolean;
  onClose: () => void;
  linkPublicId?: string | null;
};

/**
 * Connect with people — floating Form Sheet with segmented ID / scan / upload.
 */
export function AddExitsPersonSheet({
  open,
  onClose,
  linkPublicId = null,
}: AddExitsPersonSheetProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const contactsQuery = usePersonalContactsQuery();
  const resolveMutation = useResolvePublicUserMutation();
  const createMutation = useCreateContactMutation();
  const connectProps = buttonPropsFromActionPreset("add");

  const [resolved, setResolved] = useState<ResolvedPublicUserDto | null>(null);
  const [existingContact, setExistingContact] = useState<PersonalContactDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    setResolved(null);
    setExistingContact(null);
    setError(null);
    setSaving(false);
    setResolving(false);
  }, [open]);

  const handleResolve = useCallback(
    async (subjectOrPayload: string) => {
      setError(null);
      setResolved(null);
      setExistingContact(null);
      setResolving(true);
      try {
        const result = await resolveMutation.mutateAsync(subjectOrPayload);
        if (result.isSelf) {
          setError(t("people.add.cannotAddSelf"));
          return;
        }

        const contacts =
          contactsQuery.data ??
          (await contactsQuery.refetch().then((response) => response.data ?? []));
        const existing = findExistingContact(contacts, result);
        if (existing) {
          setExistingContact(existing);
          setResolved(result);
          setError(
            t("people.add.alreadyAdded").replace(
              "{name}",
              existing.displayName || result.displayName,
            ),
          );
          return;
        }

        setResolved(result);
      } catch (err) {
        if (isPublicUserNotFound(err)) {
          setError(t("people.add.notFound"));
          return;
        }
        setError(err instanceof Error ? err.message : t("people.add.notFound"));
      } finally {
        setResolving(false);
      }
    },
    [contactsQuery, resolveMutation, t],
  );

  function clearResolved() {
    setResolved(null);
    setExistingContact(null);
    setError(null);
  }

  async function onConnect() {
    if (!resolved || existingContact) {
      setError(t("people.add.requiredId"));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const contact = await createMutation.mutateAsync({
        displayName: resolved.displayName,
        phone: null,
        email: null,
        resolvedUserIdentityId: resolved.userIdentityId,
        resolvedPublicUserId: resolved.publicUserId,
      });
      onClose();
      void navigate(`/personal/people/${contact.id}`, { replace: true });
    } catch (err) {
      if (isAlreadyAddedConflict(err)) {
        const contacts =
          contactsQuery.data ??
          (await contactsQuery.refetch().then((response) => response.data ?? []));
        const existing = findExistingContact(contacts, resolved);
        if (existing) {
          setExistingContact(existing);
        }
        setError(
          t("people.add.alreadyAdded").replace(
            "{name}",
            existing?.displayName || resolved.displayName || "",
          ),
        );
        return;
      }
      setError(err instanceof Error ? err.message : t("error.body"));
    } finally {
      setSaving(false);
    }
  }

  const busy = saving || resolving;

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) {
          onClose();
        }
      }}
      title={t("people.connectSheet.title")}
      closeLabel={t("people.add.cancel")}
      panelId="people-add-exits-sheet"
      testId="people-add-dialog"
      formTestId="person-form-page"
      dismissible={!busy}
      presentation="sheet-mobile-dialog-desktop"
      className="people-connect-sheet"
    >
      <div className="people-connect-sheet__content px-3 pb-3 pt-1 md:px-4 md:pb-4">
        <div className="people-connect-sheet__intro">
          <span className="people-connect-sheet__intro-icon" aria-hidden>
            <UserRoundPlus className="size-5" strokeWidth={2.1} />
          </span>
          <p className="people-connect-sheet__intro-title">{t("people.connectSheet.lede")}</p>
          <p className="people-connect-sheet__intro-body">{t("people.connectSheet.introBody")}</p>
        </div>
        <span className="sr-only" data-testid="people-add-exits-hint">
          {t("people.formLedeExits")}
        </span>

        {error ? (
          <Notice
            tone="danger"
            testId="people-add-error"
            action={
              existingContact ? (
                <Link
                  to={`/personal/people/${existingContact.id}`}
                  className="font-semibold text-primary"
                  data-testid="people-add-open-existing"
                >
                  {t("people.add.openExisting")}
                </Link>
              ) : undefined
            }
          >
            {error}
          </Notice>
        ) : null}

        <PersonalIdentityResolvePanel
          disabled={saving}
          busy={resolving}
          sheetActive={open}
          initialSubject={linkPublicId}
          resolved={resolved}
          existingContact={existingContact}
          onResolve={(value) => void handleResolve(value)}
          onClear={clearResolved}
        />

        {resolved && !existingContact ? (
          <div className="people-add-search-sheet__actions">
            <Button
              type="button"
              variant={connectProps?.variant ?? "solid"}
              tone={connectProps?.tone ?? "primary"}
              className="w-full min-w-0"
              data-testid="person-save"
              disabled={busy}
              onClick={() => void onConnect()}
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                  {t("people.saving")}
                </>
              ) : (
                <>
                  <Users className="size-4 shrink-0" aria-hidden />
                  {t("people.connectSheet.connect")}
                </>
              )}
            </Button>
          </div>
        ) : null}
      </div>
    </ExitsFormSheet>
  );
}