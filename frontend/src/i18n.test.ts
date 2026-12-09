import { afterEach, expect, it } from "vitest";
import { en, materialNames, setLocale, t } from "./i18n";
import turkish from "./tr.json";

afterEach(() => setLocale("en"));

it("covers literal UI copy, input labels, navigation and material names in Turkish", () => {
  const sources = import.meta.glob("./*.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;
  const copy = new Set([...en.pages, ...Object.values(materialNames)]);
  for (const source of Object.values(sources)) {
    for (const match of source.matchAll(
      /\bt\(\s*("(?:[^"\\]|\\.)*")|\blabel=("(?:[^"\\]|\\.)*")/g,
    )) {
      copy.add(JSON.parse(match[1] ?? match[2]));
    }
  }
  const unchanged = new Set([
    "WasteLink",
    ".",
    "WL",
    "51.39° N · 6.94° E",
    " ",
    "° N,",
    "° E",
  ]);
  setLocale("tr");
  for (const text of copy) {
    if (unchanged.has(text)) continue;
    expect(turkish, `Missing Turkish copy: ${text}`).toHaveProperty(text);
    expect(t(text).trim(), text).not.toBe("");
  }
});
