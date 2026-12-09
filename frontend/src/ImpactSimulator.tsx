import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Envelope, EvaluationResult, Facility, RouteResult } from "./api";
import { t } from "./i18n";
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
const periodLabels: Record<string, string> = {
  batch: "Batch",
  month: "Month",
  year: "Year",
};
const payerLabels: Record<string, string> = {
  producer: "Producer",
  consumer: "Consumer",
};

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
  const factor = data.emission_factor;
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
}: {
  facilities: Facility[];
  demo: boolean;
}) {
  const [response, setResponse] = useState<Envelope<Calculation>>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
          quantity_tonnes: value("quantity_tonnes"),
          currency: value("currency"),
          assumptions: [value("assumptions")].filter(Boolean),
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
      if (networkResponse.ok) setResponse(await networkResponse.json());
      else if (networkResponse.status === 422)
        setMessage(
          "Check scenario units, input ranges and residual mass balance.",
        );
      else if ([404, 501].includes(networkResponse.status))
        setMessage("The calculation endpoint is awaiting API registration.");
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
        className="surface scenario-form"
        onSubmit={submit}
        onChange={() => {
          setResponse(undefined);
          setMessage("");
        }}
      >
        <h2>{t("Define the exchange.")}</h2>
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
                    <select name={`${key}_${end}`} defaultValue="">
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
          </details>
          <details>
            <summary>{t("Emission factor evidence")}</summary>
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
      <div className="simulator-results" aria-busy={busy}>
        {response ? (
          <CalculationOutput response={response} />
        ) : (
          <section className="surface">
            <h2>{t("Scenario comparison")}</h2>
            <Badge>{t(busy ? "Calculating…" : "Awaiting calculation")}</Badge>
            <p>
              {t(
                "Results use OSRM road distances and the inputs supplied for this scenario.",
              )}
            </p>
          </section>
        )}
      </div>
    </section>
  );
}
