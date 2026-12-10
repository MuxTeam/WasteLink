export type Reliability = "sourced" | "estimated" | "unverified" | "fixture";
export interface Evidence {
  source_url: string | null;
  reporting_date: string | null;
  reliability: Reliability;
  limitations: string[];
}
export interface Facility {
  id: string;
  name: string;
  sector: string;
  latitude: number;
  longitude: number;
  evidence: Evidence;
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
  const result: Envelope<Facility[]> = await response.json();
  if (
    result.meta.fixture ||
    result.data.some((record) => record.evidence.reliability === "fixture")
  ) {
    throw new Error(
      "The API returned development fixtures. Switch to fixture mode to preview synthetic records.",
    );
  }
  return result;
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

type AnalysisStatus = "complete" | "incomplete" | "not_implemented";
interface AnalysisResult {
  status: AnalysisStatus;
  evidence: Evidence[];
  limitations: string[];
}
export interface RouteResult extends AnalysisResult {
  estimated_offline?: boolean;
  distance_km: string | null;
  duration_seconds: string | null;
}
export interface EvaluationResult extends AnalysisResult {
  route: RouteResult;
  economics: {
    currency: string;
    producer_net: string | null;
    consumer_net: string | null;
    system_net: string | null;
  };
  environment: {
    recovered_tonnes: string | null;
    baseline_transport_kg_co2e: string | null;
    proposed_transport_kg_co2e: string | null;
    transport_delta_kg_co2e: string | null;
  };
  assumptions: string[];
}
export interface Opportunity extends AnalysisResult {
  id?: string;
  confidence?: "low";
  material_key?: string;
  material_code?: string;
  geographic_distance_km?: string;
  producer_id: string;
  consumer_id: string;
  rule_id: string;
  explanation: string;
  evaluation: EvaluationResult | null;
}

export interface MaterialFlow {
  material_code: string | null;
  hazard: "non_hazardous" | "hazardous" | "unknown";
  quantity_tonnes: string | null;
  period: "year" | "month" | "batch" | null;
  evidence: Evidence;
}
export interface Profile {
  facility: Facility;
  potential_outputs: MaterialFlow[];
  material_requirements: MaterialFlow[];
  limitations: string[];
}

async function getSource<T>(
  path: string,
  signal?: AbortSignal,
): Promise<Envelope<T>> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error("Source service unavailable. Try again.");
  const result: Envelope<T> = await response.json();
  if (result.meta.fixture)
    throw new Error("Source service returned development fixtures.");
  return result;
}
export function getProfile(id: string, signal?: AbortSignal) {
  return getSource<Profile>(
    `/api/v1/facilities/${encodeURIComponent(id)}/profile`,
    signal,
  );
}
export function getOpportunities(
  filters: Record<string, string> = {},
  signal?: AbortSignal,
) {
  const query = new URLSearchParams(filters);
  return getSource<Opportunity[]>(`/api/v1/opportunities?${query}`, signal);
}
const fixtureEvidence: Evidence = {
  source_url: null,
  reporting_date: null,
  reliability: "fixture",
  limitations: ["No real match or commercial claim"],
};
export const opportunityFixture: Envelope<Opportunity[]> = {
  meta: {
    request_id: "00000000-0000-4000-8000-000000000002",
    fixture: true,
    api_version: "v1",
  },
  data: [
    {
      producer_id: "fixture-0",
      consumer_id: "fixture-1",
      rule_id: "fixture-rule-1",
      explanation:
        "Synthetic UI contract example. Compatibility is unverified.",
      status: "not_implemented",
      evidence: [fixtureEvidence],
      limitations: ["Awaiting reviewed rules, route and economics"],
      evaluation: null,
    },
  ],
};
export const evaluationFixture: Envelope<EvaluationResult> = {
  meta: {
    request_id: "00000000-0000-4000-8000-000000000003",
    fixture: true,
    api_version: "v1",
  },
  data: {
    status: "not_implemented",
    route: {
      status: "not_implemented",
      distance_km: null,
      duration_seconds: null,
      evidence: [],
      limitations: ["No road route calculated"],
    },
    economics: {
      currency: "EUR",
      producer_net: null,
      consumer_net: null,
      system_net: null,
    },
    environment: {
      recovered_tonnes: null,
      baseline_transport_kg_co2e: null,
      proposed_transport_kg_co2e: null,
      transport_delta_kg_co2e: null,
    },
    assumptions: ["Synthetic contract fixture only"],
    evidence: [
      {
        ...fixtureEvidence,
        limitations: ["No calculated or verified results"],
      },
    ],
    limitations: ["Calculation engines not implemented"],
  },
};
