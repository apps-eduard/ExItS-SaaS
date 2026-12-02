import { useEffect, useState } from "react";
import { PlatformApiError } from "@/api/platform/platform-http";
import { useUpdatePersonalContactMutation } from "@/features/personal/people-queries";
import { useI18n } from "@/i18n/I18nProvider";

export type EditLocalContactModel = {
  id: string;
  displayName: string;
  phone?: string | null;
  email?: string | null;
};

export function useEditLocalContactForm(contact: EditLocalContactModel, open: boolean) {
  const { t } = useI18n();
  const updateContact = useUpdatePersonalContactMutation();
  const [displayName, setDisplayName] = useState(contact.displayName);
  const [phone, setPhone] = useState(contact.phone ?? "");
  const [email, setEmail] = useState(contact.email ?? "");
  const [error, setError] = useState<string | null>(null);
  const [nameInvalid, setNameInvalid] = useState(false);

  const saving = updateContact.isPending;

  useEffect(() => {
    if (!open) {
      return;
    }
    setDisplayName(contact.displayName);
    setPhone(contact.phone ?? "");
    setEmail(contact.email ?? "");
    setError(null);
    setNameInvalid(false);
  }, [
    open,
    contact.id,
    contact.displayName,
    contact.phone,
    contact.email,
  ]);

  function submit(onSuccess: () => void) {
    const name = displayName.trim();
    if (!name) {
      setNameInvalid(true);
      setError(t("people.localAdd.nameRequired"));
      return;
    }
    setNameInvalid(false);
    setError(null);
    updateContact.mutate(
      {
        contactId: contact.id,
        body: {
          displayName: name,
          phone: phone.trim() || null,
          email: email.trim() || null,
        },
      },
      {
        onSuccess: () => onSuccess(),
        onError: (err) =>
          setError(err instanceof PlatformApiError ? err.message : t("people.loadError")),
      },
    );
  }

  return {
    displayName,
    setDisplayName,
    phone,
    setPhone,
    email,
    setEmail,
    error,
    setError,
    nameInvalid,
    setNameInvalid,
    saving,
    submit,
  };
}