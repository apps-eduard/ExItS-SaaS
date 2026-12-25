import { useCallback, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * The browser's own checks (`required`, `type="email"`), shown under the field instead of in its bubble.
 * The rules stay on the inputs. The server keeps the last word.
 */
export function useFieldErrors() {
  const { t } = useI18n();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  /** Marks every field that is wrong and goes to the first. True when the form may be sent. */
  function checkFields(form: HTMLFormElement): boolean {
    const wrong = [...form.querySelectorAll<HTMLInputElement>("input[name]")].filter(
      (input) => !input.validity.valid,
    );
    setFieldErrors(
      Object.fromEntries(
        wrong.map((input) => [
          input.name,
          input.validity.valueMissing ? t("auth.fieldRequired") : input.validationMessage,
        ]),
      ),
    );
    wrong[0]?.focus();
    return wrong.length === 0;
  }

  const clearField = useCallback((name: string) => {
    setFieldErrors((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }, []);

  const clearFields = useCallback(() => setFieldErrors({}), []);

  return { fieldErrors, checkFields, clearField, clearFields };
}
