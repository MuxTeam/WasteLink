import type { Opportunity } from "./api";

export interface ScenarioEvaluation {
  opportunityId: string;
  comparisonKey: string;
  systemNet: string;
  currency: string;
  period: string;
  quantity: string;
  hypothetical: boolean;
  inputs: Record<string, string | null>;
}

export type Evaluations = Record<string, ScenarioEvaluation>;
// Include every economic assumption and baseline, so unlike scenarios never share a rank.
export const comparisonFields = [
  "quantity_tonnes",
  "currency",
  "period",
  "transport_boundary",
  "baseline_origin",
  "baseline_destination",
  "disposal_per_tonne",
  "virgin_material_per_tonne",
  "processing_per_tonne",
  "transport_per_tonne_km",
  "transfer_per_tonne",
  "extra_cost",
  "processing_yield",
  "substitution_ratio",
  "residual_tonnes",
  "transport_payer",
  "processing_payer",
  "cost_evidence",
  "assumptions",
] as const;

export function recordEvaluation(
  opportunity: Opportunity | undefined,
  fields: Record<string, string | null>,
  result: {
    meta: { fixture: boolean };
    data: {
      economics: { system_net: string | null; currency: string | null };
      route: { status: string; estimated_offline?: boolean };
      baseline_route: { status: string; estimated_offline?: boolean };
    };
  },
  hypothetical: boolean,
): ScenarioEvaluation | undefined {
  const { data, meta } = result;
  if (
    !opportunity?.id ||
    !opportunity.material_key ||
    opportunity.evidence.some((item) => item.reliability === "fixture") ||
    meta.fixture ||
    !data.economics.currency ||
    data.economics.system_net === null ||
    !/^-?\d+(\.\d+)?$/.test(data.economics.system_net) ||
    data.route.status !== "complete" ||
    data.baseline_route.status !== "complete" ||
    data.route.estimated_offline ||
    data.baseline_route.estimated_offline ||
    fields.proposed_origin !== opportunity.producer_id ||
    fields.proposed_destination !== opportunity.consumer_id ||
    comparisonFields.slice(0, -2).some((key) => !fields[key])
  )
    return;
  return {
    opportunityId: opportunity.id,
    comparisonKey: JSON.stringify([
      opportunity.material_key,
      ...comparisonFields.map((key) => fields[key]),
    ]),
    systemNet: data.economics.system_net,
    currency: data.economics.currency,
    period: fields.period!,
    quantity: fields.quantity_tonnes!,
    hypothetical,
    inputs: fields,
  };
}

export function rankEvaluated(
  items: Opportunity[],
  evaluations: Evaluations,
  group: string,
) {
  const ranked = items.filter(
    (item) => group && evaluations[item.id ?? ""]?.comparisonKey === group,
  );
  ranked.sort(
    (a, b) =>
      compareMoney(
        evaluations[b.id!].systemNet,
        evaluations[a.id!].systemNet,
      ) || a.id!.localeCompare(b.id!),
  );
  const rankedIds = new Set(ranked.map((item) => item.id));
  return [...ranked, ...items.filter((item) => !rankedIds.has(item.id))];
}

function compareMoney(a: string, b: string) {
  const scale = Math.max(
    a.split(".")[1]?.length ?? 0,
    b.split(".")[1]?.length ?? 0,
  );
  const integer = (value: string) => {
    const [whole, fraction = ""] = value.split(".");
    return BigInt(`${whole}${fraction.padEnd(scale, "0")}`);
  };
  return integer(a) > integer(b) ? 1 : integer(a) < integer(b) ? -1 : 0;
}

// Stable PRTR IDs from the documented live-road reference; never array offsets.
export const pilotReference = {
  origin: "de-prtr-004c51b476ff04d1547d",
  baseline: "de-prtr-061b018d143f3c791bdf",
  proposed: "de-prtr-0a48015704b6b6625dad",
};
