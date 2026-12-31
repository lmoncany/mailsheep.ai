import { describe, expect, it } from "vitest";
import { localeFromHeaders } from "./locale-cookie";

const from = (headers: Record<string, string>) => localeFromHeaders(new Headers(headers));

describe("localeFromHeaders", () => {
  it("reads the browser's first language the app speaks", () => {
    expect(from({ "accept-language": "fr-FR,fr;q=0.9,en;q=0.8" })).toBe("fr");
    expect(from({ "accept-language": "fr-CA;q=0.9" })).toBe("fr");
    expect(from({ "accept-language": "it-IT,it;q=0.9,fr;q=0.8,en;q=0.7" })).toBe("fr");
    expect(from({ "accept-language": "en-GB,fr;q=0.5" })).toBe("en");
    expect(from({ "accept-language": "pt-PT" })).toBe("pt-BR");
  });

  it("puts the chosen language before the browser's", () => {
    expect(from({ cookie: "a=1; NEXT_LOCALE=en", "accept-language": "fr" })).toBe("en");
    expect(from({ cookie: "NEXT_LOCALE=fr", "accept-language": "en" })).toBe("fr");
  });

  it("falls back to English, not to a language that only starts the same", () => {
    expect(from({})).toBe("en");
    expect(localeFromHeaders(null)).toBe("en");
    expect(from({ "accept-language": "de-DE,frr;q=0.8" })).toBe("en");
  });
});
