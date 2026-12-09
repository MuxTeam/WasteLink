import turkish from "./tr.json";

export type Locale = "en" | "tr";
export const materialNames: Record<string, string> = {
  ferrous_filings: "Ferrous filings",
  aluminium_filings: "Aluminium filings",
  copper_filings: "Copper filings",
  container_glass: "Container glass",
  flat_glass: "Flat glass",
  clean_wood: "Clean wood",
  recyclable_paper: "Recyclable paper",
  pe_flexible: "Flexible PE",
  pp_flexible: "Flexible PP",
  mixed_po_flexible: "Mixed flexible polyolefins",
};
let locale: Locale = "en";
try {
  if (localStorage.getItem("wastelink.locale") === "tr") locale = "tr";
} catch {
  /* Storage can be disabled; English remains the default. */
}
export function getLocale(): Locale {
  return locale;
}
export function setLocale(value: Locale) {
  locale = value;
  try {
    localStorage.setItem("wastelink.locale", value);
  } catch {
    /* Session-only locale. */
  }
}
export function t(text: string): string {
  return locale === "tr"
    ? ((turkish as Record<string, string>)[text] ?? text)
    : text;
}
export const en = {
  product: "WasteLink",
  slogan: "One industry's waste. Another industry's resource.",
  pages: [
    "Industrial Map",
    "Factory Intelligence",
    "Opportunity Explorer",
    "Impact Simulator",
  ],
} as const;
export const numberFormat = new Intl.NumberFormat("en-GB");
