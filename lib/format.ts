/** Philippine palette (solid colors only) and number formatters shared by the charts. */

export const PH = {
  blue: "#0038A8",
  blueLight: "#6684C9",
  red: "#CE1126",
  redLight: "#E58C97",
  gold: "#FCD116",
  goldDark: "#B8960B",
  ink: "#111827",
  muted: "#4B5563",
  grid: "#E5E7EB",
  raw: "#A3A3A3",
} as const;

export const ISLAND_COLORS: Record<string, string> = {
  Luzon: PH.blue,
  Visayas: PH.red,
  Mindanao: PH.gold,
};

export const SPENDING_COLORS: Record<string, string> = {
  Food: PH.blue,
  "Housing & water": PH.blueLight,
  Transport: PH.red,
  Education: PH.redLight,
  Medical: PH.gold,
  Communication: "#E8C547",
  Clothing: "#374151",
  "Alcohol & tobacco": "#6B7280",
  Other: "#D1D5DB",
};

export const peso = (v: number) =>
  `₱${Math.round(v).toLocaleString("en-PH")}`;

export const pesoShort = (v: number) =>
  v >= 1000 ? `₱${(v / 1000).toLocaleString("en-PH", { maximumFractionDigits: 1 })}k` : `₱${Math.round(v)}`;

export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`;

export const count = (v: number) => Math.round(v).toLocaleString("en-PH");

/** Short axis labels for the monthly income brackets ("10k-19,999" → "10–20k"). */
const BRACKET_SHORT: Record<string, string> = {
  "Below 10k": "<10k",
  "10k-19,999": "10–20k",
  "20k-39,999": "20–40k",
  "40k-69,999": "40–70k",
  "70k-119,999": "70–120k",
  "120k and above": "120k+",
};
export const shortBracket = (v: unknown) => BRACKET_SHORT[String(v)] ?? String(v);
