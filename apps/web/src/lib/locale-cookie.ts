// Client-safe half of the locale plumbing: src/i18n/request.ts reads
// next/headers and cannot be imported from client components, so the cookie
// name and the languages live here and it imports them from here.
export const LOCALES = ["en", "pt-BR", "fr"] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * The locale of bare request headers: the NEXT_LOCALE cookie the app sets,
 * then the first language of Accept-Language the app speaks, else English.
 * Also what mail sent from an auth endpoint reads, where next-intl's request
 * scope does not exist.
 */
export function localeFromHeaders(headers: Headers | null | undefined): AppLocale {
  const cookie = headers?.get("cookie")?.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)?.[1];
  const acceptLanguage = headers?.get("accept-language") ?? "";
  for (const candidate of [cookie, ...acceptLanguage.split(",")]) {
    const language = candidate?.trim().toLowerCase().split(/[-;]/)[0];
    if (language === "pt") return "pt-BR";
    if (language === "fr" || language === "en") return language;
  }
  return DEFAULT_LOCALE;
}

/** Remembers the interface language for a year; the caller refreshes the tree so the server re-renders in it. */
export function setLocaleCookie(locale: AppLocale): void {
  // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API is unavailable in Safari.
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}`;
}
