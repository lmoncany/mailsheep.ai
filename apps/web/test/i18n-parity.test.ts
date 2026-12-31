import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { AUDIT_ACTIONS } from "@millionsend/core/audit-actions";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../messages", import.meta.url));

function keysOf(node: unknown, prefix = ""): string[] {
  if (typeof node !== "object" || node === null) return [prefix];
  return Object.entries(node).flatMap(([key, value]) =>
    keysOf(value, prefix ? `${prefix}.${key}` : key),
  );
}

function leavesOf(node: unknown, prefix = ""): [string, string][] {
  if (typeof node !== "object" || node === null) return [[prefix, String(node)]];
  return Object.entries(node).flatMap(([key, value]) =>
    leavesOf(value, prefix ? `${prefix}.${key}` : key),
  );
}

/** Values for whatever an English message could take: 2 for each argument, a pass-through for each tag. */
function valuesOf(message: string): Record<string, number | ((chunks: string) => string)> {
  const names = (pattern: RegExp) => [...message.matchAll(pattern)].map((m) => m[1] ?? "");
  return Object.fromEntries([
    ...names(/\{(\w+)\s*[,}]/g).map((name) => [name, 2] as const),
    ...names(/<(\w+)>/g).map((name) => [name, (chunks: string) => chunks] as const),
  ]);
}

describe("i18n catalog parity", () => {
  const files = readdirSync(join(root, "en")).sort();
  const load = (locale: string, file: string): unknown =>
    JSON.parse(readFileSync(join(root, locale, file), "utf8"));
  // src/i18n/request.ts serves these in English to Portuguese readers.
  const notInPortuguese = ["grow.json", "help.json", "landing.json", "overview.json"];

  for (const [locale, missing] of [
    ["pt-BR", notInPortuguese],
    ["fr", []],
  ] as const) {
    const expected = files.filter((file) => !(missing as readonly string[]).includes(file));

    it(`${locale} carries the same namespace files as en`, () => {
      expect(readdirSync(join(root, locale)).sort()).toEqual(expected);
    });

    for (const file of expected) {
      it(`${file}: en and ${locale} carry the same keys`, () => {
        expect(keysOf(load(locale, file)).sort()).toEqual(keysOf(load("en", file)).sort());
      });
    }
  }

  // next-intl throws here on a message that does not parse, or that asks for
  // an argument or a tag its English original never gets.
  for (const file of files) {
    it(`${file}: every fr message formats with what en is given`, () => {
      const t = createTranslator({
        locale: "fr",
        messages: { m: Object.fromEntries(leavesOf(load("fr", file)).map(([, v], i) => [i, v])) },
        namespace: "m",
        onError: (error) => {
          throw error;
        },
      });
      const keys = leavesOf(load("fr", file)).map(([key]) => key);
      const english = new Map(leavesOf(load("en", file)));
      keys.forEach((key, i) => {
        const values = valuesOf(english.get(key) ?? "");
        expect(() => t.markup(String(i), values), key).not.toThrow();
        // An argument French drops would leave the reader without that value.
        for (const slot of (english.get(key) ?? "").match(/\{\w+\}|<\w+>/g) ?? []) {
          if (/\{\w+\}/.test(slot) && / (plural|select),/.test(english.get(key) ?? "")) continue;
          expect(leavesOf(load("fr", file))[i]?.[1], key).toContain(slot);
        }
      });
    });
  }
});

describe("hosted unsubscribe catalogs", () => {
  const dir = join(root, "unsubscribe");
  const load = (file: string): Record<string, string> =>
    JSON.parse(readFileSync(join(dir, file), "utf8"));
  const en = load("en.json");

  for (const file of readdirSync(dir).filter((f) => f !== "en.json")) {
    it(`${file}: carries the English keys, slots included`, () => {
      const catalog = load(file);
      expect(Object.keys(catalog).sort()).toEqual(Object.keys(en).sort());
      for (const [key, value] of Object.entries(en)) {
        for (const slot of value.match(/\{\w+\}/g) ?? []) expect(catalog[key], key).toContain(slot);
      }
    });
  }
});

// Keys built from a value at runtime escape the parity check above: it only
// compares the two catalogs, so a key missing from both passes.
describe("i18n keys built from code values", () => {
  it("every audit action has a label", () => {
    const actions = (
      JSON.parse(readFileSync(join(root, "en", "settings.json"), "utf8")) as {
        audit: { actions: Record<string, string> };
      }
    ).audit.actions;
    const missing = AUDIT_ACTIONS.map((a) => a.replace(".", "_")).filter((k) => !(k in actions));
    expect(missing).toEqual([]);
  });
});
