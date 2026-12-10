import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  Envelope,
  EvaluationResult,
  Facility,
  Opportunity,
  RouteResult,
} from "./api";
import { t, getLocale } from "./i18n";
import {
  pilotReference,
  recordEvaluation,
  type ScenarioEvaluation,
} from "./scenario";
import { Badge, Button } from "./ui";

interface Factor {
  value: string;
  unit: "kg_CO2e_per_tonne_km";
  source_url: string;
  reporting_date: string;
  geography: string;
  scope: string;
}

interface Calculation extends Omit<
  EvaluationResult,
  "economics" | "environment"
> {
  baseline_route: RouteResult;
  economics: Omit<EvaluationResult["economics"], "currency"> & {
    currency: string | null;
    incremental_transport_cost: string | null;
  };
  environment: EvaluationResult["environment"] & {
    residual_tonnes: string | null;
  };
  emission_factor: Factor | null;
  sensitivity?: {
    percent: number;
    freight_rate: string;
    emission_factor: string;
    system_net: string;
    transport_delta_kg_co2e: string;
  }[];
  period: string | null;
  transport_boundary: string | null;
  processing_yield: string | null;
  substitution_ratio: string | null;
  transport_payer: string | null;
  processing_payer: string | null;
}

const costInputs = [
  ["disposal_per_tonne", "Disposal cost per tonne"],
  ["virgin_material_per_tonne", "Virgin material cost per tonne"],
  ["processing_per_tonne", "Processing cost per tonne"],
  ["transport_per_tonne_km", "Transport cost per tonne-kilometre"],
  ["transfer_per_tonne", "Transfer price per tonne"],
  ["extra_cost", "Producer extra cost per period"],
] as const;
const factorKeys = [
  "factor_value",
  "factor_url",
  "factor_date",
  "factor_geography",
  "factor_scope",
] as const;
// UBA, Germany 2024; TREMOD 6.71B (10/2025). 118 g/tkm / 1000 = 0.118 kg/tkm.
// The source reports a year, not a day: the date below is an explicit period-end convention.
const ubaReference = {
  factor_value: "0.118",
  factor_url:
    "https://www.umweltbundesamt.de/system/files/medien/366/bilder/dateien/vtv_2024_gv_tab_pdf_0.pdf",
  factor_date: "2024-12-31",
  factor_geography: "Germany",
  factor_scope:
    "UBA/TREMOD 6.71B (10/2025), German 2024 fleet average for trucks >=3.5 t incl. articulated vehicles. 118 g CO2e/tkm includes energy supply/conversion, AR5 CO2/CH4/N2O; excludes vehicle/infrastructure provision. Proxy, not a measured trip, load or vehicle factor. Reporting date is reporting-year end by convention, not publication date. Transport only, not lifecycle savings.",
};
const periodLabels: Record<string, string> = {
  batch: "Batch",
  month: "Month",
  year: "Year",
};
const payerLabels: Record<string, string> = {
  producer: "Producer",
  consumer: "Consumer",
};

function fillForm(
  form: HTMLFormElement,
  values: Record<string, string | null>,
) {
  for (const [name, value] of Object.entries(values)) {
    const input = form.elements.namedItem(name);
    if (
      input instanceof HTMLInputElement ||
      input instanceof HTMLSelectElement ||
      input instanceof HTMLTextAreaElement
    )
      input.value = value ?? "";
  }
}

function TransportComparison({
  title,
  baseline,
  proposed,
  unit,
}: {
  title: string;
  baseline: string | null;
  proposed: string | null;
  unit: string;
}) {
  const max = Math.max(Number(baseline), Number(proposed));
  const format = (value: string) =>
    Number(value).toLocaleString(getLocale(), { maximumFractionDigits: 3 });
  return (
    <figure className="transport-comparison">
      <figcaption>{t(title)}</figcaption>
      {baseline === null || proposed === null ? (
        <p>{t("Comparison unavailable until both values are known.")}</p>
      ) : (
        <>
          {[
            ["Baseline", baseline],
            ["Proposed exchange", proposed],
          ].map(([label, value]) => (
            <div className="comparison-row" key={label}>
              <div>
                <span>{t(label)}</span>
                <strong>
                  {format(value)} {unit}
                </strong>
              </div>
              <div className="comparison-track" aria-hidden="true">
                <i
                  style={{
                    width: `${max > 0 ? (Number(value) / max) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
          <p>
            {t("Change (proposed minus baseline)")}:{" "}
            <strong>
              {format(String(Number(proposed) - Number(baseline)))} {unit}
            </strong>
          </p>
        </>
      )}
    </figure>
  );
}

function NumericInput({
  name,
  label,
  max,
  required,
}: {
  name: string;
  label: string;
  max?: number;
  required?: boolean;
}) {
  return (
    <label>
      {t(label)}
      <input
        name={name}
        type="number"
        min="0"
        max={max}
        step="any"
        required={required}
      />
    </label>
  );
}

function OutputList({ rows }: { rows: [string, string | null][] }) {
  return (
    <dl className="simulation-values">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{t(label)}</dt>
          <dd>{value ?? t("Not available")}</dd>
        </div>
      ))}
    </dl>
  );
}

function CalculationOutput({ response }: { response: Envelope<Calculation> }) {
  const { data, meta } = response;
  const money = (value: string | null) =>
    value === null ? null : `${value} ${data.economics.currency}`;
  const unit = (value: string | null, suffix: string) =>
    value === null ? null : `${value} ${suffix}`;
  const minutes = (seconds: string | null) =>
    seconds === null ? null : String(Number(seconds) / 60);
  const localized = (value: string, maximumFractionDigits = 3) =>
    Number(value).toLocaleString(getLocale(), { maximumFractionDigits });
  const factor = data.emission_factor;
  const offline =
    data.baseline_route.estimated_offline || data.route.estimated_offline;
  return (
    <>
      <section className="surface">
        <div className="section-heading">
          <h2>{t("Scenario comparison")}</h2>
          <Badge>
            {t(
              data.status === "complete"
                ? "Modelled results"
                : "Incomplete comparison",
            )}
          </Badge>
        </div>
        {meta.fixture && <Badge tone="amber">{t("Development fixture")}</Badge>}
        {offline && (
          <p>
            <Badge tone="amber">{t("Estimated (offline mode)")}</Badge>{" "}
            {t(
              "Distances use straight-line distance × 1.3. Truck access and travel time are unknown.",
            )}
          </p>
        )}
        <p className="footnote">
          {t(
            "Modelled estimates only, not verified commercial gains or realized emissions savings.",
          )}
        </p>
        <div className="result-kpis" aria-label={t("Economic overview")}>
          {(
            [
              ["Net system benefit", data.economics.system_net],
              ["Producer net gain", data.economics.producer_net],
              ["Consumer net gain", data.economics.consumer_net],
            ] as const
          ).map(([label, value]) => (
            <article
              key={label}
              className={value !== null && Number(value) < 0 ? "negative" : ""}
            >
              <span>{t(label)}</span>
              <strong>
                {value !== null && data.economics.currency
                  ? Number(value).toLocaleString(getLocale(), {
                      style: "currency",
                      currency: data.economics.currency,
                      maximumFractionDigits: 2,
                    })
                  : t("Not available")}
              </strong>
              <small>
                {data.period
                  ? t(periodLabels[data.period])
                  : t("Not available")}
              </small>
            </article>
          ))}
        </div>
        <div className="transport-comparisons">
          <TransportComparison
            title="Road distance comparison"
            baseline={data.baseline_route.distance_km}
            proposed={data.route.distance_km}
            unit="km"
          />
          <TransportComparison
            title="Travel time comparison"
            baseline={minutes(data.baseline_route.duration_seconds)}
            proposed={minutes(data.route.duration_seconds)}
            unit={t("min")}
          />
          <TransportComparison
            title="Transport CO₂e comparison"
            baseline={data.environment.baseline_transport_kg_co2e}
            proposed={data.environment.proposed_transport_kg_co2e}
            unit="kg CO₂e"
          />
        </div>
        {!!data.sensitivity?.length && (
          <section>
            <h3>{t("Scenario sensitivity")}</h3>
            <p>
              {t(
                "Freight rate and emission factor at −20%, base and +20%. Other inputs stay fixed.",
              )}
            </p>
            <div
              className="table-scroll sensitivity-table"
              tabIndex={0}
              role="region"
              aria-label={t("Scenario sensitivity")}
            >
              <table aria-label={t("Scenario sensitivity")}>
                <thead>
                  <tr>
                    <th scope="col">{t("Input level")}</th>
                    <th scope="col">
                      {t("Transport cost per tonne-kilometre")} (
                      {data.economics.currency})
                    </th>
                    <th scope="col">{t("kg CO₂e per tonne-kilometre")}</th>
                    <th scope="col">
                      {t("Net system benefit")} ({data.economics.currency})
                    </th>
                    <th scope="col">
                      {t("Transport emissions change")} (kg CO₂e)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.sensitivity.map((row) => (
                    <tr key={row.percent}>
                      <th scope="row">
                        {(row.percent / 100).toLocaleString(getLocale(), {
                          style: "percent",
                        })}
                      </th>
                      <td>{localized(row.freight_rate, 14)}</td>
                      <td>{localized(row.emission_factor, 14)}</td>
                      <td>{localized(row.system_net, 2)}</td>
                      <td>{localized(row.transport_delta_kg_co2e)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <details className="exact-results">
          <summary>{t("Exact calculation values")}</summary>
          <OutputList
            rows={[
              ["Producer net gain", money(data.economics.producer_net)],
              ["Consumer net gain", money(data.economics.consumer_net)],
              ["Net system benefit", money(data.economics.system_net)],
              [
                "Incremental transport cost",
                money(data.economics.incremental_transport_cost),
              ],
              [
                "Baseline road distance",
                unit(data.baseline_route.distance_km, "km"),
              ],
              ["Proposed road distance", unit(data.route.distance_km, "km")],
              [
                "Recovered material",
                unit(data.environment.recovered_tonnes, t("tonnes")),
              ],
              [
                "Residual waste",
                unit(data.environment.residual_tonnes, t("tonnes")),
              ],
              [
                "Baseline transport emissions",
                unit(data.environment.baseline_transport_kg_co2e, "kg CO₂e"),
              ],
              [
                "Proposed transport emissions",
                unit(data.environment.proposed_transport_kg_co2e, "kg CO₂e"),
              ],
              [
                "Transport emissions change",
                unit(data.environment.transport_delta_kg_co2e, "kg CO₂e"),
              ],
            ]}
          />
        </details>
      </section>
      <section className="surface">
        <h2>{t("Emission factor evidence")}</h2>
        {factor ? (
          <>
            <OutputList
              rows={[
                [
                  "Factor",
                  `${factor.value} ${t("kg CO₂e per tonne-kilometre")}`,
                ],
                ["Reporting date", factor.reporting_date],
                ["Geography", factor.geography],
                ["Factor scope", factor.scope],
              ]}
            />
            <a href={factor.source_url} target="_blank" rel="noreferrer">
              {t("Original record ↗")}
            </a>
            <p>
              {t("Factor and applicability supplied by the scenario author.")}
            </p>
          </>
        ) : (
          <p>{t("No dated emission factor supplied.")}</p>
        )}
      </section>
      <section className="surface">
        <h2>{t("Assumptions")}</h2>
        <OutputList
          rows={[
            [
              "Analysis period",
              data.period ? t(periodLabels[data.period]) : null,
            ],
            ["Common transport boundary", data.transport_boundary],
            ["Processing yield (0 to 1)", data.processing_yield],
            ["Substitution ratio", data.substitution_ratio],
            [
              "Transport payer",
              data.transport_payer
                ? t(payerLabels[data.transport_payer])
                : null,
            ],
            [
              "Processing payer",
              data.processing_payer
                ? t(payerLabels[data.processing_payer])
                : null,
            ],
          ]}
        />
        <ul className="simulation-notes">
          {data.assumptions.map((item, index) => (
            <li key={index}>{t(item)}</li>
          ))}
        </ul>
        <h3>{t("Route evidence and limitations")}</h3>
        {(
          [
            ["Baseline", data.baseline_route],
            ["Proposed exchange", data.route],
          ] as const
        ).map(([label, route]) => (
          <div key={label}>
            <strong>{t(label)}</strong>
            <ul className="simulation-notes">
              {[
                ...route.limitations,
                ...route.evidence.flatMap((evidence) => evidence.limitations),
              ].map((item, index) => (
                <li key={index}>{t(item)}</li>
              ))}
            </ul>
          </div>
        ))}
        <ul className="simulation-notes">
          {data.limitations.map((item, index) => (
            <li key={index}>{t(item)}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function ImpactSimulator({
  facilities,
  demo,
  opportunity,
  initial,
  onEvaluated,
  onStandalone,
  onBack,
  onInvalidate,
}: {
  facilities: Facility[];
  demo: boolean;
  opportunity?: Opportunity;
  initial?: ScenarioEvaluation;
  onEvaluated?: (evaluation: ScenarioEvaluation) => void;
  onStandalone?: () => void;
  onBack?: () => void;
  onInvalidate?: (id: string) => void;
}) {
  const [response, setResponse] = useState<Envelope<Calculation>>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hypothetical, setHypothetical] = useState(
    initial?.hypothetical ?? false,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!response) return;
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start" });
  }, [response]);
  useEffect(() => {
    if (initial && formRef.current) fillForm(formRef.current, initial.inputs);
  }, [initial]);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (opportunity?.id) onInvalidate?.(opportunity.id);
    pending.current?.abort();
    setResponse(undefined);
    setMessage("");
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim() || null;
    const [factorValue, sourceUrl, reportingDate, geography, scope] =
      factorKeys.map(value);
    if (
      factorKeys.some((key) => value(key)) &&
      !(factorValue && sourceUrl && reportingDate && geography && scope)
    ) {
      setMessage(
        "Complete all emission factor evidence fields or leave them blank.",
      );
      return;
    }
    if (Number(value("quantity_tonnes")) <= 0) {
      setMessage("Enter a positive material quantity.");
      return;
    }
    const route = (prefix: string) => {
      const origin = facilities.find(
        (item) => item.id === value(`${prefix}_origin`),
      );
      const destination = facilities.find(
        (item) => item.id === value(`${prefix}_destination`),
      );
      return origin && destination ? { origin, destination } : null;
    };
    const abort = new AbortController();
    pending.current = abort;
    setBusy(true);
    try {
      const networkResponse = await fetch("/api/v1/scenarios/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.signal,
        body: JSON.stringify({
          allow_offline_routes: true,
          quantity_tonnes: value("quantity_tonnes"),
          currency: value("currency"),
          assumptions: [
            "Commercial rates are scenario assumptions, not independently verified facility quotes.",
            value("cost_evidence"),
            value("assumptions"),
          ].filter(Boolean),
          baseline_route: route("baseline"),
          proposed_route: route("proposed"),
          parameters: {
            ...Object.fromEntries(costInputs.map(([key]) => [key, value(key)])),
            ...Object.fromEntries(
              [
                "period",
                "transport_boundary",
                "processing_yield",
                "substitution_ratio",
                "residual_tonnes",
                "transport_payer",
                "processing_payer",
              ].map((key) => [key, value(key)]),
            ),
            emission_factor: factorValue
              ? {
                  value: factorValue,
                  unit: "kg_CO2e_per_tonne_km",
                  source_url: sourceUrl,
                  reporting_date: reportingDate,
                  geography,
                  scope,
                }
              : null,
          },
        }),
      });
      if (networkResponse.ok) {
        const result: Envelope<Calculation> = await networkResponse.json();
        if (abort.signal.aborted) return;
        setResponse(result);
        const fields = Object.fromEntries(
          [...data.entries()].map(([key, val]) => [
            key,
            String(val).trim() || null,
          ]),
        );
        const evaluation = recordEvaluation(
          opportunity,
          fields,
          result,
          hypothetical,
        );
        if (evaluation) onEvaluated?.(evaluation);
        else if (
          opportunity &&
          !result.data.route.estimated_offline &&
          !result.data.baseline_route.estimated_offline
        )
          setMessage(
            "This scenario is not economically ranked. Complete the economic inputs and keep the proposed leg matched to the selected opportunity.",
          );
      } else if (networkResponse.status === 422)
        setMessage(
          "Check scenario units, input ranges and residual mass balance.",
        );
      else if ([404, 501].includes(networkResponse.status))
        setMessage("The calculation endpoint is awaiting API registration.");
      else if (networkResponse.status === 429)
        setMessage("Too many calculations. Wait a moment before trying again.");
      else setMessage("Calculation service unavailable. Try again.");
    } catch {
      if (!abort.signal.aborted)
        setMessage("Calculation service unavailable. Try again.");
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  }

  return (
    <section className="simulator-grid">
      <form
        ref={formRef}
        className="surface scenario-form"
        onSubmit={submit}
        onChange={() => {
          setResponse(undefined);
          setMessage("");
        }}
      >
        <h2>{t("Define the exchange.")}</h2>
        {opportunity && (
          <div className="scenario-context">
            <Badge>{t("Selected opportunity")}</Badge>
            <p>
              {facilities.find((f) => f.id === opportunity.producer_id)?.name} →{" "}
              {facilities.find((f) => f.id === opportunity.consumer_id)?.name}
            </p>
            <small>{opportunity.id}</small>
            <div className="scenario-actions">
              <Button onClick={onBack} type="button">
                {t("Back to opportunities")}
              </Button>
              <Button onClick={onStandalone} type="button">
                {t("Standalone scenario")}
              </Button>
            </div>
          </div>
        )}
        <p className="callout">
          {t(
            "Scenario quantities are user assumptions, not historical inventory. Candidates are not approved exchanges.",
          )}
        </p>
        <p>
          {t(
            "Blank inputs remain unknown. Enter zero only when the value is known to be zero.",
          )}
        </p>
        {demo && <Badge tone="amber">{t("Development fixture")}</Badge>}
        <fieldset disabled={busy} className="simulation-fields">
          {!demo && (
            <div className="scenario-context">
              <Badge tone="amber">{t("Hypothetical demonstration")}</Badge>
              <p>
                {t(
                  "Example quantities, rates and baseline destination are hypothetical. Real facility coordinates and OSRM driving estimates do not validate inventory, demand or truck suitability.",
                )}
              </p>
              <Button
                type="button"
                disabled={
                  !facilities.some((f) => f.id === pilotReference.baseline) ||
                  (!opportunity &&
                    !facilities.some((f) => f.id === pilotReference.proposed))
                }
                onClick={() => {
                  if (!formRef.current) return;
                  fillForm(formRef.current, {
                    ...ubaReference,
                    quantity_tonnes: "10",
                    period: "batch",
                    currency: "EUR",
                    transport_boundary:
                      "One loaded road leg per alternative, equal hypothetical input mass.",
                    baseline_origin:
                      opportunity?.producer_id ?? pilotReference.origin,
                    baseline_destination: pilotReference.baseline,
                    proposed_origin:
                      opportunity?.producer_id ?? pilotReference.origin,
                    proposed_destination:
                      opportunity?.consumer_id ?? pilotReference.proposed,
                    disposal_per_tonne: "12",
                    virgin_material_per_tonne: "40",
                    processing_per_tonne: "3",
                    transport_per_tonne_km: "0.5",
                    transfer_per_tonne: "2",
                    extra_cost: "4",
                    processing_yield: "0.8",
                    substitution_ratio: "0.5",
                    residual_tonnes: "2",
                    transport_payer: "producer",
                    processing_payer: "consumer",
                    cost_evidence:
                      "Hypothetical reference rates only; no facility or carrier quote.",
                    assumptions:
                      "Hypothetical demonstration: quantities, commercial rates and baseline destination are examples, not verified inventory, demand or realized savings.",
                  });
                  setHypothetical(true);
                  setResponse(undefined);
                  setMessage("");
                }}
              >
                {t(
                  opportunity
                    ? "Use hypothetical example inputs"
                    : "Load hypothetical pilot demonstration",
                )}
              </Button>
            </div>
          )}
          {hypothetical && (
            <p className="callout" role="status">
              {t(
                "Hypothetical inputs loaded. Review the assumptions before calculating; results are modelled estimates.",
              )}
            </p>
          )}
          <div className="form-pair">
            <NumericInput
              name="quantity_tonnes"
              label="Material quantity (tonnes)"
              max={1000000}
              required
            />
            <label>
              {t("Analysis period")}
              <select name="period" defaultValue="">
                <option value="">{t("Not available")}</option>
                {Object.entries(periodLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            {t("Common transport boundary")}
            <input
              name="transport_boundary"
              maxLength={500}
              placeholder={t("e.g. One loaded road leg for each alternative")}
            />
          </label>
          {(
            [
              ["baseline", "Baseline road leg"],
              ["proposed", "Proposed road leg"],
            ] as const
          ).map(([key, label]) => (
            <fieldset key={key} className="simulation-fields simulation-leg">
              <legend>{t(label)}</legend>
              <div className="form-pair">
                {["origin", "destination"].map((end) => (
                  <label key={end}>
                    {t(end === "origin" ? "Origin" : "Destination")}
                    <select
                      name={`${key}_${end}`}
                      defaultValue={
                        end === "origin"
                          ? (opportunity?.producer_id ?? "")
                          : key === "proposed"
                            ? (opportunity?.consumer_id ?? "")
                            : ""
                      }
                    >
                      <option value="">{t("Select a facility")}</option>
                      {facilities.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <details open>
            <summary>{t("Material recovery")}</summary>
            <div className="form-pair">
              <NumericInput
                name="processing_yield"
                label="Processing yield (0 to 1)"
                max={1}
              />
              <NumericInput
                name="substitution_ratio"
                label="Substitution ratio"
              />
            </div>
            <NumericInput
              name="residual_tonnes"
              label="Residual waste (tonnes)"
            />
            <p>
              {t(
                "Residual waste must equal the input mass multiplied by one minus the yield.",
              )}
            </p>
          </details>
          <details>
            <summary>{t("Economic inputs")}</summary>
            <p className="callout">
              {t(
                "Use dated facility quotes for disposal, material, processing and freight costs. No commercial rate is supplied by this pilot.",
              )}
            </p>
            <p>
              {t(
                "German toll reference: EUR 0.348 per vehicle-km for Euro VI, CO₂ class 1, over 18 t, at least 5 axles (rates since July 2024). Toll is only one cost component on tolled roads; it is not a freight rate per tonne-km. No rate is filled automatically.",
              )}{" "}
              <a
                href="https://www.toll-collect.de/en/toll_collect/bezahlen/maut_tarife/p1745_mauttarife_07_2024.html"
                target="_blank"
                rel="noreferrer"
              >
                {t("Toll Collect source ↗")}
              </a>
            </p>
            <label>
              {t("Currency")}
              <select name="currency" defaultValue="">
                <option value="">{t("Not available")}</option>
                {["EUR", "TRY"].map((code) => (
                  <option key={code}>{code}</option>
                ))}
              </select>
            </label>
            <div className="form-pair">
              {costInputs.map(([key, label]) => (
                <NumericInput key={key} name={key} label={label} />
              ))}
              {(
                [
                  ["transport_payer", "Transport payer"],
                  ["processing_payer", "Processing payer"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  {t(label)}
                  <select name={key} defaultValue="">
                    <option value="">{t("Not available")}</option>
                    {Object.entries(payerLabels).map(([payer, text]) => (
                      <option key={payer} value={payer}>
                        {t(text)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <label>
              {t("Commercial input evidence (optional)")}
              <textarea
                name="cost_evidence"
                maxLength={500}
                rows={2}
                placeholder={t(
                  "Quote or source URL, date, currency, covered costs and applicable period. Unverified until independently checked.",
                )}
              />
            </label>
          </details>
          <details>
            <summary>{t("Emission factor evidence")}</summary>
            <p>
              {t(
                "Optional German reference: UBA 2024 truck fleet average, 118 g = 0.118 kg CO₂e per tonne-km, including energy supply. This proxy does not validate a specific truck, load or trip and excludes vehicle and infrastructure provision. The source gives a reporting year; 31 December is used only as its period-end convention, not a publication date.",
              )}
            </p>
            <Button
              type="button"
              onClick={(event) => {
                const form = event.currentTarget.form;
                if (!form) return;
                for (const [name, value] of Object.entries(ubaReference)) {
                  const input = form.elements.namedItem(name) as
                    HTMLInputElement | HTMLTextAreaElement;
                  input.value = value;
                }
                setResponse(undefined);
                setMessage("");
              }}
            >
              {t("Use UBA reference estimate")}
            </Button>
            <NumericInput
              name="factor_value"
              label="kg CO₂e per tonne-kilometre"
            />
            <label>
              {t("Source URL")}
              <input name="factor_url" type="url" />
            </label>
            <div className="form-pair">
              <label>
                {t("Reporting date")}
                <input name="factor_date" type="date" />
              </label>
              <label>
                {t("Geography")}
                <input name="factor_geography" maxLength={500} />
              </label>
            </div>
            <label>
              {t("Factor scope")}
              <textarea name="factor_scope" maxLength={500} rows={2} />
            </label>
          </details>
          <label>
            {t("Assumptions")}
            <textarea name="assumptions" maxLength={500} rows={2} />
          </label>
          <Button className="primary" type="submit">
            {t(busy ? "Calculating…" : "Calculate scenario")}
          </Button>
        </fieldset>
        {message && (
          <p className="scenario-message" role="alert">
            {t(message)}
          </p>
        )}
      </form>
      <div
        className="simulator-results"
        ref={resultsRef}
        role="region"
        aria-label={t("Scenario results")}
        tabIndex={-1}
        aria-busy={busy}
      >
        {hypothetical && response && (
          <div className="callout">
            <Badge tone="amber">{t("Hypothetical demonstration")}</Badge>
            <p>
              {t(
                "Modelled estimates only, not verified commercial gains or realized emissions savings.",
              )}
            </p>
          </div>
        )}
        {response ? (
          <CalculationOutput response={response} />
        ) : (
          <section className="surface">
            <h2>{t("Scenario comparison")}</h2>
            <Badge>{t(busy ? "Calculating…" : "Awaiting calculation")}</Badge>
            <p>
              {t(
                "Results use OSRM road distances when available and the inputs supplied for this scenario.",
              )}
            </p>
          </section>
        )}
      </div>
    </section>
  );
}
