import { expect, it } from "vitest";
import type { Opportunity } from "./api";
import { comparisonFields, rankEvaluated, recordEvaluation } from "./scenario";

const opportunity = (id = "opp-a"): Opportunity => ({
  id,
  material_key: "ferrous_filings",
  producer_id: "producer",
  consumer_id: id,
  rule_id: "test-rule",
  status: "incomplete",
  explanation: "Synthetic unit-test lead",
  evidence: [],
  limitations: [],
  evaluation: null,
});
const fields = (id = "opp-a") => ({
  ...Object.fromEntries(comparisonFields.map((key) => [key, "1"])),
  currency: "EUR",
  period: "batch",
  proposed_origin: "producer",
  proposed_destination: id,
});
const result = (system_net: string | null = "0") => ({
  meta: { fixture: false },
  data: {
    economics: { system_net, currency: "EUR" },
    route: { status: "complete" },
    baseline_route: { status: "complete" },
  },
});
it("never economically ranks absent, incomplete, mismatched or fixture evaluations", () => {
  expect(rankEvaluated([opportunity()], {}, "")).toEqual([opportunity()]);
  expect(
    recordEvaluation(
      opportunity(),
      { ...fields(), extra_cost: null },
      result(),
      false,
    ),
  ).toBeUndefined();
  expect(
    recordEvaluation(opportunity(), fields(), result(null), false),
  ).toBeUndefined();
  expect(
    recordEvaluation(opportunity(), fields("other"), result(), false),
  ).toBeUndefined();
  expect(
    recordEvaluation(
      opportunity(),
      fields(),
      { ...result(), meta: { fixture: true } },
      false,
    ),
  ).toBeUndefined();
});
it("keeps currencies, quantities, baselines, rates and materials in separate comparison groups", () => {
  const first = recordEvaluation(opportunity(), fields(), result(), true)!;
  for (const key of [
    "currency",
    "quantity_tonnes",
    "baseline_destination",
    "transport_per_tonne_km",
    "period",
    "transport_boundary",
  ]) {
    expect(
      recordEvaluation(
        opportunity(),
        { ...fields(), [key]: "different" },
        result(),
        true,
      )!.comparisonKey,
    ).not.toBe(first.comparisonKey);
  }
  expect(
    recordEvaluation(
      { ...opportunity(), material_key: "paper" },
      fields(),
      result(),
      true,
    )!.comparisonKey,
  ).not.toBe(first.comparisonKey);
});
it("sorts evaluated net benefit exactly, including negative/zero, and leaves others unranked", () => {
  const items = [
    opportunity("unranked"),
    opportunity("a"),
    opportunity("b"),
    opportunity("c"),
  ];
  const records = [
    recordEvaluation(items[1], fields("a"), result("-2.5"), false)!,
    recordEvaluation(items[2], fields("b"), result("0"), false)!,
    recordEvaluation(items[3], fields("c"), result("1.00"), false)!,
  ];
  const evaluations = Object.fromEntries(
    records.map((record) => [record.opportunityId, record]),
  );
  expect(
    rankEvaluated(items, evaluations, records[0].comparisonKey).map(
      (item) => item.id,
    ),
  ).toEqual(["c", "b", "a", "unranked"]);
  evaluations.a.systemNet = "10000000000000000.01";
  evaluations.b.systemNet = "10000000000000000.02";
  expect(
    rankEvaluated(items, evaluations, records[0].comparisonKey)[0].id,
  ).toBe("b");
});
