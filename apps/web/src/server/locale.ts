import { accountEmailFrom } from "@millionsend/config";
import { accountLocale, type MailLocale } from "@millionsend/core";
import type { Db } from "@millionsend/db";
import { cookies, headers as requestHeaders } from "next/headers";
import {
  type AppLocale,
  DEFAULT_LOCALE,
  isAppLocale,
  LOCALE_COOKIE,
  localeFromHeaders,
} from "@/lib/locale-cookie";

export { localeFromHeaders };

/**
 * The dashboard locale of the current request: the NEXT_LOCALE cookie, then
 * the browser's own language, as src/i18n/request.ts reads it. Outside a
 * request (tests, background jobs) `cookies()` throws — fall back to the
 * default locale.
 */
export async function activeLocale(): Promise<AppLocale> {
  try {
    const value = (await cookies()).get(LOCALE_COOKIE)?.value;
    return isAppLocale(value) ? value : localeFromHeaders(await requestHeaders());
  } catch {
    return DEFAULT_LOCALE;
  }
}

/**
 * The language to write to a known account in: the one stored for it (core
 * accountLocale), else the language of the request that triggered the mail.
 * With a request, the contact row stamped at sign-up is skipped: for an
 * account from before the stored language, the browser asking is the fresher
 * signal, as it was before.
 */
export function accountMailLocale(
  db: Db,
  email: string,
  headers: Headers | null | undefined,
): Promise<MailLocale> {
  return accountLocale(db, headers ? null : accountEmailFrom(), email, localeFromHeaders(headers));
}
