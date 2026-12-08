export type Reliability = "sourced" | "estimated" | "unverified" | "fixture";
export interface Facility {
  id: string;
  name: string;
  sector: string;
  latitude: number;
  longitude: number;
  evidence: {
    source_url: string | null;
    reporting_date: string | null;
    reliability: Reliability;
    limitations: string[];
  };
}
export interface Envelope<T> {
  data: T;
  meta: { request_id: string; fixture: boolean; api_version: string };
}
export async function getFacilities(
  signal?: AbortSignal,
): Promise<Envelope<Facility[]>> {
  const response = await fetch("/api/v1/facilities", { signal });
  if (!response.ok)
    throw new Error(
      "The facility service is unavailable. Check the backend connection and try again.",
    );
  return response.json();
}
export const fixtures: Facility[] = [
  ["Rhine Materials", "Metals", 51.45, 6.74],
  ["Ruhr Paperworks", "Paper", 51.51, 7.01],
  ["West Glass Studio", "Glass", 51.26, 6.79],
  ["Circular Polymers", "Plastics", 51.36, 7.13],
].map(([name, sector, latitude, longitude], i) => ({
  id: `fixture-${i}`,
  name: `Demo · ${name}`,
  sector: String(sector),
  latitude: Number(latitude),
  longitude: Number(longitude),
  evidence: {
    source_url: null,
    reporting_date: null,
    reliability: "fixture",
    limitations: [
      "Synthetic development fixture. No verified supply, demand, capacity or performance.",
    ],
  },
}));
