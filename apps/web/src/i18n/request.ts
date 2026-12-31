import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import {
  type AppLocale,
  DEFAULT_LOCALE,
  isAppLocale,
  LOCALE_COOKIE,
  LOCALES,
  localeFromHeaders,
} from "@/lib/locale-cookie";

export { type AppLocale, DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES };

const NAMESPACES = [
  "common",
  "audience",
  "block-editor",
  "auth",
  "broadcasts",
  "console",
  "deliverability",
  "nav",
  "emails",
  "bounce-guidance",
  "domains",
  "api-keys",
  "inboxes",
  "logs",
  "merge-fields",
  "metrics",
  "onboarding",
  "settings",
  "placeholders",
  "templates",
  "warmup",
  "webhooks",
  "landing",
  "help",
  "overview",
  "grow",
] as const;

/** Pages written after the Portuguese catalogs: they read in English there. */
const NOT_IN_PORTUGUESE: ReadonlySet<string> = new Set(["landing", "help", "overview", "grow"]);

/**
 * Cookie-based locale, no URL prefixes; a visitor with no cookie yet gets the
 * browser's language. Messages are namespaced by file:
 * messages/<locale>/<ns>.json → useTranslations("<ns>").
 */
export default getRequestConfig(async () => {
  const store = await cookies();
  const cookieValue = store.get(LOCALE_COOKIE)?.value;
  const locale: AppLocale = isAppLocale(cookieValue)
    ? cookieValue
    : localeFromHeaders(await headers());
  const entries = await Promise.all(
    NAMESPACES.map(async (ns) => {
      const from = locale === "pt-BR" && NOT_IN_PORTUGUESE.has(ns) ? DEFAULT_LOCALE : locale;
      return [ns, (await import(`../../messages/${from}/${ns}.json`)).default] as const;
    }),
  );
  return { locale, messages: Object.fromEntries(entries) };
});
