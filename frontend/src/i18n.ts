// Add Turkish keys here in Sprint 6. Format numbers, money and dates through Intl.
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
