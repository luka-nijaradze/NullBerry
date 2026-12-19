import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ka from "../../messages/ka.json";
import { isLocale } from "@/i18n/locales";
import { SECTIONS } from "@/lib/content/schema";

/** Flattens { Home: { title: "…" } } into [["Home.title", "…"]]. */
function flatten(obj: object, prefix = ""): [string, string][] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? flatten(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, String(value)] as [string, string]],
  );
}

/** Names inside {braces} at the start of an ICU placeholder, e.g. "{count, plural, …}" → count. */
const placeholders = (message: string) =>
  [...message.matchAll(/\{\s*(\w+)\s*[,}]/g)].map((m) => m[1]).sort();

const enEntries = new Map(flatten(en));
const kaEntries = new Map(flatten(ka));

describe("translation files", () => {
  it("have exactly the same keys in English and Georgian", () => {
    expect([...kaEntries.keys()].sort()).toEqual([...enEntries.keys()].sort());
  });

  it("have no empty messages", () => {
    for (const [key, value] of [...enEntries, ...kaEntries]) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("use the same placeholders in both languages", () => {
    for (const [key, enMessage] of enEntries) {
      expect(placeholders(kaEntries.get(key) ?? ""), key).toEqual(placeholders(enMessage));
    }
  });

  it("have a name and description for every course section", () => {
    for (const section of SECTIONS) {
      expect(enEntries.has(`Sections.${section}.name`), section).toBe(true);
      expect(enEntries.has(`Sections.${section}.description`), section).toBe(true);
    }
  });
});

describe("isLocale", () => {
  it("accepts supported locales only", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("ka")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
