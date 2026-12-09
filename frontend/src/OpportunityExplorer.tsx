import { useEffect, useState } from "react";
import { Network, Search } from "lucide-react";
import {
  getOpportunities,
  opportunityFixture,
  type Facility,
  type Opportunity,
} from "./api";
import { t, getLocale, materialNames } from "./i18n";
import { Badge, Button, EmptyState } from "./ui";
import { rankEvaluated, type Evaluations } from "./scenario";

export function OpportunityExplorer({
  demo,
  facilities,
  onSelect,
  onEvaluate,
  evaluations,
  onClearEvaluations,
  initialFacility,
}: {
  demo: boolean;
  facilities: Facility[];
  onSelect: (item: Opportunity) => void;
  onEvaluate: (item: Opportunity) => void;
  evaluations: Evaluations;
  onClearEvaluations: () => void;
  initialFacility?: string;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string>();
  const [material, setMaterial] = useState("");
  const [facility, setFacility] = useState(initialFacility ?? "");
  const [radius, setRadius] = useState("50");
  const [source, setSource] = useState<{
    key: string;
    data?: Opportunity[];
    error?: string;
  }>();
  const [retry, setRetry] = useState(0);
  const [shown, setShown] = useState(50);
  const [ranking, setRanking] = useState("");
  const key = JSON.stringify([demo, material, facility, radius, retry]);
  useEffect(() => {
    if (demo) return;
    const abort = new AbortController();
    const filters: Record<string, string> = { max_distance_km: radius };
    if (material) filters.material_key = material;
    if (facility) filters.facility_id = facility;
    getOpportunities(filters, abort.signal)
      .then((response) => {
        if (!abort.signal.aborted) {
          setSource({ key, data: response.data });
          setShown(50);
        }
      })
      .catch(() => {
        if (!abort.signal.aborted)
          setSource({
            key,
            error: "Opportunity service unavailable. Try again.",
          });
      });
    return () => abort.abort();
  }, [demo, material, facility, radius, retry, key]);
  const name = (id: string) =>
    facilities.find((item) => item.id === id)?.name ?? id;
  const items = demo
    ? opportunityFixture.data
    : source?.key === key
      ? (source.data ?? [])
      : [];
  const loading = !demo && source?.key !== key;
  const error = !demo && source?.key === key ? source.error : undefined;
  const visible = rankEvaluated(
    items.filter((item) =>
      [
        item.rule_id,
        name(item.producer_id),
        name(item.consumer_id),
        item.material_key ?? "",
      ].some((value) =>
        value.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    ),
    evaluations,
    ranking,
  );
  const groups = [
    ...new Map(
      Object.values(evaluations).map((evaluation) => [
        evaluation.comparisonKey,
        evaluation,
      ]),
    ).values(),
  ];
  const id = (item: Opportunity) =>
    item.id ?? `${item.producer_id}/${item.consumer_id}/${item.rule_id}`;
  const detail = visible.find((item) => id(item) === selected) ?? visible[0];
  const materials = [
    "ferrous_filings",
    "aluminium_filings",
    "copper_filings",
    "container_glass",
    "flat_glass",
    "clean_wood",
    "recyclable_paper",
    "pe_flexible",
    "pp_flexible",
    "mixed_po_flexible",
  ];
  return (
    <section className="opportunity-grid">
      <div className="surface">
        <div className="section-heading">
          <h2>{t("Opportunity pipeline")}</h2>
          <Badge>
            {demo
              ? t("Fixture preview")
              : `${visible.length} ${t(visible.length === 1 ? "research lead" : "research leads")}`}
          </Badge>
        </div>
        <div className="opportunity-controls">
          <label className="search">
            <Search size={16} />
            <input
              placeholder={t("Search opportunities")}
              aria-label={t("Search opportunities")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        {!demo && (
          <div className="candidate-filters">
            <label>
              {t("Material")}
              <select
                aria-label={t("Filter by material")}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
              >
                <option value="">{t("All materials")}</option>
                {materials.map((value) => (
                  <option key={value} value={value}>
                    {t(materialNames[value] ?? value)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Facility")}
              <select
                aria-label={t("Filter by facility")}
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
              >
                <option value="">{t("All facilities")}</option>
                {facilities.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Geographic radius")}
              <select
                aria-label={t("Geographic radius")}
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
              >
                {[0, 5, 25, 50, 100, 200].map((value) => (
                  <option key={value} value={value}>
                    {value} km
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        <p className="footnote">
          {t(
            "Research leads only · not approved exchanges. Geographic distance is not road distance.",
          )}
        </p>
        {!demo && (
          <div className="ranking-controls">
            <label>
              {t("Economic ranking")}
              <select
                aria-label={t("Economic ranking")}
                value={ranking}
                onChange={(event) => setRanking(event.target.value)}
              >
                <option value="">
                  {t("Geographic order · no economic ranking")}
                </option>
                {groups.map((group, index) => (
                  <option key={group.comparisonKey} value={group.comparisonKey}>
                    {t("Comparison group")} {index + 1} · {group.currency} ·{" "}
                    {group.quantity} {t("tonnes")} / {t(group.period)}
                  </option>
                ))}
              </select>
            </label>
            <p className="footnote">
              {t(
                "Only explicitly evaluated scenarios with the same material, quantity, currency, period, baseline and economic assumptions share a ranking. Other opportunities remain economically unranked. Evaluations exist only in this session.",
              )}
            </p>
            {groups.length > 0 && (
              <Button
                onClick={() => {
                  onClearEvaluations();
                  setRanking("");
                }}
              >
                {t("Clear session evaluations")}
              </Button>
            )}
          </div>
        )}
        {loading ? (
          <p role="status">{t("Loading opportunities…")}</p>
        ) : error ? (
          <div role="alert">
            <p>{t(error)}</p>
            <Button onClick={() => setRetry((v) => v + 1)}>
              {t("Retry connection")}
            </Button>
          </div>
        ) : visible.length ? (
          <>
            <div className="opportunity-list">
              {visible.slice(0, shown).map((item) => (
                <Button
                  key={id(item)}
                  className="outline"
                  aria-pressed={detail && id(detail) === id(item)}
                  onClick={() => setSelected(id(item))}
                >
                  <span>
                    <strong>
                      {name(item.producer_id)} → {name(item.consumer_id)}
                    </strong>
                    <small>
                      {t(
                        materialNames[item.material_key ?? ""] ??
                          "Development fixture",
                      )}{" "}
                      ·{" "}
                      {item.geographic_distance_km
                        ? `${Number(item.geographic_distance_km).toLocaleString(getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`
                        : "—"}{" "}
                      · {t("Low confidence")}
                    </small>
                    <small className="economic-status">
                      {evaluations[item.id ?? ""] ? (
                        <>
                          {t("Modelled net system benefit")}:{" "}
                          {Number(
                            evaluations[item.id!].systemNet,
                          ).toLocaleString(getLocale(), {
                            style: "currency",
                            currency: evaluations[item.id!].currency,
                          })}{" "}
                          ·{" "}
                          {t(
                            evaluations[item.id!].hypothetical
                              ? "Hypothetical demonstration"
                              : "Unverified scenario assumptions",
                          )}
                          {ranking &&
                          evaluations[item.id!].comparisonKey === ranking
                            ? ` · ${t("Economic rank")} ${visible.filter((candidate) => evaluations[candidate.id ?? ""]?.comparisonKey === ranking).findIndex((candidate) => id(candidate) === id(item)) + 1}`
                            : ` · ${t("Not economically ranked")}`}
                        </>
                      ) : (
                        t("Not economically ranked")
                      )}
                    </small>
                  </span>
                </Button>
              ))}
            </div>
            {visible.length > shown && (
              <Button onClick={() => setShown((v) => v + 50)}>
                {t("Show more")}
              </Button>
            )}
          </>
        ) : (
          <EmptyState title={t("No opportunities found")}>
            {t("Try another material, facility or distance filter.")}
          </EmptyState>
        )}
      </div>
      <aside className="surface explanation">
        <Network size={27} />
        <h2>{t("Opportunity evidence")}</h2>
        {detail ? (
          <>
            <Badge tone="amber">
              {t(demo ? "Development fixture" : "Low confidence")}
            </Badge>
            <p>
              {t(
                "Sector-based hypothesis. Material availability, quality and receiver demand require verification.",
              )}
            </p>
            <details>
              <summary>{t("Original explanation")}</summary>
              <p lang="en">{detail.explanation}</p>
            </details>
            <p>
              {t("Compatibility rule")} · {detail.rule_id}
            </p>
            <Button onClick={() => onSelect(detail)}>
              {t("View candidate on map")}
            </Button>
            <Button
              className="primary"
              disabled={demo || !detail.id}
              onClick={() => onEvaluate(detail)}
            >
              {t("Evaluate opportunity")}
            </Button>
            {evaluations[detail.id ?? ""] && (
              <p className="footnote">
                {t(
                  "The latest evaluated inputs will reopen for review. Recalculate after editing; previous results are snapshots, not live prices.",
                )}
              </p>
            )}
            <p className="footnote">{t("Quantity and availability unknown")}</p>
            <details className="candidate-evidence">
              <summary>{t("Original evidence & checks")}</summary>
              <ul className="opportunity-limitations">
                {[
                  ...new Set([
                    ...detail.evidence.flatMap((item) => item.limitations),
                    ...detail.limitations,
                  ]),
                ].map((line) => (
                  <li key={line} lang={t(line) === line ? "en" : undefined}>
                    {t(line)}
                  </li>
                ))}
              </ul>
            </details>
            <h3>{t("Sources")}</h3>
            {[
              ...new Set(
                detail.evidence.flatMap((item) =>
                  item.source_url ? [item.source_url] : [],
                ),
              ),
            ].map((url) => (
              <a
                className="candidate-source"
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                {url}
              </a>
            ))}
          </>
        ) : (
          <p>{t("Select an opportunity to review its evidence.")}</p>
        )}
      </aside>
    </section>
  );
}
