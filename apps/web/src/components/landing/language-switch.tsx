"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTransition } from "react";
import { setLocaleCookie } from "@/lib/locale-cookie";

/** The languages the public pages are written in. */
const LANGUAGES = [
  { locale: "en", short: "EN", name: "English" },
  { locale: "fr", short: "FR", name: "Français" },
] as const;

/** EN / FR on the public pages: remembers the choice in the cookie and draws the page again. */
export function LanguageSwitch({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Anything without its own copy of these pages reads them in English.
  const current = useLocale() === "fr" ? "fr" : "en";
  return (
    // biome-ignore lint/a11y/useSemanticElements: two toggle buttons, not a form's fieldset
    <div className="lc-lang" role="group" aria-label={label}>
      {LANGUAGES.map(({ locale, short, name }) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={name}
          aria-pressed={current === locale}
          disabled={pending}
          onClick={() => {
            if (current === locale) return;
            setLocaleCookie(locale);
            startTransition(() => router.refresh());
          }}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
