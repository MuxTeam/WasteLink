import { useEffect, useState } from "react";
import {
  getProfile,
  type Facility,
  type MaterialFlow,
  type Profile,
} from "./api";
import { t } from "./i18n";
import { Badge, EmptyState } from "./ui";

function Flow({ flow }: { flow: MaterialFlow }) {
  const historical = flow.evidence.reliability === "sourced";
  return (
    <article className="flow-card">
      <Badge tone={historical ? "teal" : "amber"}>
        {t(historical ? "Historical aggregate" : "Sector hypothesis")}
      </Badge>
      <p>
        <strong>{flow.material_code ?? t("Material unknown")}</strong> ·{" "}
        {t(
          {
            non_hazardous: "Non-hazardous",
            hazardous: "Hazardous",
            unknown: "Unknown hazard",
          }[flow.hazard],
        )}
      </p>
      <p>
        {historical
          ? `${flow.quantity_tonnes ?? "—"} ${t("tonnes")} / ${t(flow.period ?? "Not available")}`
          : t("Quantity and availability unknown")}
      </p>
      <p className="footnote">
        {t(
          historical
            ? "Not available inventory"
            : "Low confidence · demand unconfirmed",
        )}
      </p>
      <details>
        <summary>{t("Evidence & limitations")}</summary>
        {flow.evidence.source_url && (
          <a href={flow.evidence.source_url} target="_blank" rel="noreferrer">
            {t("Original record ↗")}
          </a>
        )}
        <ul>
          {flow.evidence.limitations.map((line, i) => (
            <li key={i} lang={t(line) === line ? "en" : undefined}>
              {t(line)}
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

export function FacilityProfile({
  facility,
  demo,
}: {
  facility?: Facility;
  demo: boolean;
}) {
  const [state, setState] = useState<{
    id: string;
    data?: Profile;
    error?: string;
  }>();
  const [retry, setRetry] = useState(0);
  const id = facility?.id;
  useEffect(() => {
    if (!id || demo) return;
    const abort = new AbortController();
    getProfile(id, abort.signal)
      .then((response) => {
        if (!abort.signal.aborted) setState({ id, data: response.data });
      })
      .catch(() => {
        if (!abort.signal.aborted)
          setState({ id, error: "Profile service unavailable. Try again." });
      });
    return () => abort.abort();
  }, [id, demo, retry]);
  if (demo)
    return (
      <EmptyState title={t("Development fixture")}>
        {t("No real material claims in fixture mode.")}
      </EmptyState>
    );
  if (!id)
    return (
      <EmptyState title={t("Select a facility")}>
        {t("Import source records or enable development fixtures.")}
      </EmptyState>
    );
  if (!state || state.id !== id)
    return <p role="status">{t("Loading profile…")}</p>;
  if (state.error)
    return (
      <div role="alert">
        <p>{t(state.error)}</p>
        <button className="button" onClick={() => setRetry((v) => v + 1)}>
          {t("Retry connection")}
        </button>
      </div>
    );
  const profile = state.data!;
  return (
    <>
      <div className="material-columns">
        {(
          [
            ["POTENTIAL OUTPUTS", profile.potential_outputs],
            ["MATERIAL REQUIREMENTS", profile.material_requirements],
          ] as const
        ).map(([title, flows]) => (
          <div key={title}>
            <span className="eyebrow">{t(title)}</span>
            {flows.length ? (
              flows.map((flow, i) => <Flow key={i} flow={flow} />)
            ) : (
              <p>{t("No reviewed material mapping for this sector.")}</p>
            )}
          </div>
        ))}
      </div>
      <ul className="simulation-notes">
        {profile.limitations.map((line, i) => (
          <li key={i} lang={t(line) === line ? "en" : undefined}>
            {t(line)}
          </li>
        ))}
      </ul>
    </>
  );
}
