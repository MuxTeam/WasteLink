import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Factory,
  FlaskConical,
  Globe2,
  Info,
  Map,
  Moon,
  Network,
  PanelLeftClose,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { fixtures, getFacilities, type Facility } from "./api";
import { en, t, getLocale, setLocale } from "./i18n";
import {
  Badge,
  Button,
  ComparisonChart,
  Dialog,
  EmptyState,
  Metric,
  Skeleton,
  Tooltip,
} from "./ui";
const icons = [Map, Factory, Network, FlaskConical];
const IndustrialMap = lazy(() =>
  import("./IndustrialMap").then((module) => ({
    default: module.IndustrialMap,
  })),
);
export function App() {
  const [language, setLanguage] = useState(getLocale);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const [page, setPage] = useState(() =>
    Math.max(
      0,
      en.pages.findIndex((_, i) => window.location.hash === `#${i}`),
    ),
  );
  const [demo, setDemo] = useState(true);
  const [sourceRecords, setRecords] = useState<Facility[]>([]);
  const records = demo ? fixtures : sourceRecords;
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All sectors");
  const [selectedId, setSelectedId] = useState("fixture-0");
  const [panel, setPanel] = useState(true);
  const [dark, setDark] = useState(false);
  const [about, setAbout] = useState(false);
  const [status, setStatus] = useState("Connecting");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [scenarioMessage, setScenarioMessage] = useState("");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    const onHash = () =>
      setPage(
        Math.max(
          0,
          en.pages.findIndex((_, i) => location.hash === `#${i}`),
        ),
      );
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/health/live", { signal: abort.signal })
      .then((r) => setStatus(r.ok ? "API connected" : "API unavailable"))
      .catch(() => {
        if (!abort.signal.aborted) setStatus("API unavailable");
      });
    if (demo) return () => abort.abort();
    getFacilities(abort.signal)
      .then((result) => {
        setRecords(result.data);
        setError("");
      })
      .catch((e) => {
        if (!abort.signal.aborted) {
          setError(e.message);
          setRecords([]);
        }
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [demo, retry]);
  const select = useCallback((id: string) => setSelectedId(id), []);
  const facilities = records.filter(
    (f) =>
      f.name.toLowerCase().includes(query.toLowerCase()) &&
      (sector === "All sectors" || f.sector === sector),
  );
  const selected = records.find((f) => f.id === selectedId) ?? records[0];
  const navigate = (i: number) => {
    setPage(i);
    window.location.assign(`#${i}`);
  };
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#0" aria-label={t("WasteLink home")}>
          <img src="/brand/mark.svg" alt="" />
          <span>
            {t("WasteLink")}
            <span className="brand-period">{t(".")}</span>
          </span>
        </a>
        <div className="workspace-label">{t("INTELLIGENCE WORKSPACE")}</div>
        <nav aria-label={t("Main navigation")}>
          {en.pages.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={t(name)}
                aria-label={t(name)}
                title={t(name)}
                className={page === i ? "nav-item active" : "nav-item"}
                onClick={() => navigate(i)}
                aria-current={page === i ? "page" : undefined}
              >
                <Icon size={19} />
                <span>{t(name)}</span>
                {page === i && <ChevronRight size={14} />}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <span className="sidebar-note-icon">
            <Network size={22} />
          </span>
          <h3>
            {t("See the connections.")}
            <br />
            {t("Find the potential.")}
          </h3>
          <p>{t("Industrial intelligence for a more circular economy.")}</p>
          <button onClick={() => setAbout(true)}>
            {t("Our approach")}
            <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="sidebar-bottom">
          <button onClick={() => setAbout(true)}>
            <CircleHelp size={17} />
            {t("About this workspace")}
          </button>
          <div className="user">
            <div className="avatar">{t("WL")}</div>
            <div>
              <strong>{t("Foundation workspace")}</strong>
              <small>{t("Shared \u00B7 Sprint 0")}</small>
            </div>
            <ShieldCheck size={17} />
          </div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div className="breadcrumb">
            {t("Workspace")}
            <ChevronRight size={13} />
            <strong>{t(en.pages[page])}</strong>
          </div>
          <div className="topbar-actions">
            <span
              className={`connection ${status === "API connected" ? "connected" : ""}`}
            >
              <i />
              {t(status)}
            </span>
            <Button
              aria-label={dark ? t("Use light theme") : t("Use dark theme")}
              onClick={() => setDark((v) => !v)}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </Button>
            <button
              className="language"
              aria-label={t("Switch language")}
              onClick={() => {
                const next = language === "en" ? "tr" : "en";
                setLocale(next);
                setLanguage(next);
              }}
            >
              <Globe2 size={15} />
              {language.toUpperCase()}
            </button>
          </div>
        </header>
        <div className="page-heading">
          <div>
            <div className="eyebrow">
              {t("INDUSTRIAL INTELLIGENCE /")}
              {String(page + 1).padStart(2, "0")}
            </div>
            <h1>{t(en.pages[page])}</h1>
            <p>
              {
                [
                  t(
                    "Discover the industrial landscape. Connect materials with possibility.",
                  ),
                  t(
                    "Understand the facility. Know the evidence behind every insight.",
                  ),
                  t(
                    "From material compatibility to potential industrial partnerships.",
                  ),
                  t(
                    "Explore the assumptions before evaluating the opportunity.",
                  ),
                ][page]
              }
            </p>
          </div>
          <Button className="outline" onClick={() => setAbout(true)}>
            <ShieldCheck size={16} />
            {t("Evidence first")}
            <ArrowUpRight size={14} />
          </Button>
        </div>
        <div className="fixture-banner">
          <div>
            <FlaskConical size={17} />
            <strong>
              {demo ? t("Development fixture mode") : t("Source data mode")}
            </strong>
            <span>
              {demo
                ? t(
                    "Synthetic facilities and illustrative connections. No verified industrial results.",
                  )
                : t(
                    "Only source-backed records from the facility API are displayed.",
                  )}
            </span>
          </div>
          <Button
            onClick={() => {
              setLoading(demo);
              setError("");
              setDemo((v) => !v);
              setSelectedId("");
            }}
          >
            {demo ? t("View source data") : t("Use development fixtures")}
            <ArrowRight size={14} />
          </Button>
        </div>
        {page === 0 && (
          <>
            <section
              className="map-section"
              aria-label={t("Industrial workspace")}
            >
              <div className="workspace-toolbar">
                <div>
                  <Button
                    aria-label={
                      panel
                        ? t("Collapse facility panel")
                        : t("Expand facility panel")
                    }
                    onClick={() => setPanel((v) => !v)}
                  >
                    <PanelLeftClose size={17} />
                  </Button>
                  <strong>{t("Regional explorer")}</strong>
                  <Badge tone="teal">
                    {demo ? t("Fixture preview") : t("Source records")}
                  </Badge>
                </div>
                <span className="toolbar-caption">
                  {t("51.39\u00B0 N \u00B7 6.94\u00B0 E")}
                </span>
              </div>
              <div className={`map-layout ${panel ? "" : "panel-collapsed"}`}>
                {panel && (
                  <aside className="facility-panel">
                    <div className="panel-heading">
                      <h2>
                        {t("Facilities")}
                        <span>{facilities.length}</span>
                      </h2>
                      <SlidersHorizontal size={16} />
                    </div>
                    <label className="search">
                      <Search size={16} />
                      <input
                        aria-label={t("Search facilities")}
                        placeholder={t("Search facilities\u2026")}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      {query && (
                        <button
                          aria-label={t("Clear search")}
                          onClick={() => setQuery("")}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </label>
                    <label className="select-label">
                      <span>{t("Sector")}</span>
                      <select
                        aria-label={t("Filter by sector")}
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                      >
                        {[
                          "All sectors",
                          "Metals",
                          "Paper",
                          "Glass",
                          "Plastics",
                          "Wood",
                        ].map((s) => (
                          <option key={s} value={s}>
                            {t(s)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="list-label">
                      {demo
                        ? t("SYNTHETIC DEVELOPMENT RECORDS")
                        : t("SOURCE FACILITIES")}
                    </div>
                    {loading ? (
                      <Skeleton />
                    ) : error ? (
                      <div role="alert" className="error-state">
                        <h3>{t("Unable to load facilities")}</h3>
                        <p>{t(error)}</p>
                        <Button
                          onClick={() => {
                            setLoading(true);
                            setRetry((v) => v + 1);
                          }}
                        >
                          {t("Retry connection")}
                        </Button>
                      </div>
                    ) : facilities.length ? (
                      <div className="facility-list">
                        {facilities.map((f, i) => (
                          <button
                            key={f.id}
                            className={`facility-row ${selected?.id === f.id ? "selected" : ""}`}
                            onClick={() => select(f.id)}
                          >
                            <div
                              className={`sector-icon sector-${f.sector.toLowerCase()}`}
                            >
                              <Factory size={18} />
                            </div>
                            <div>
                              <strong>{f.name.replace("Demo · ", "")}</strong>
                              <span>
                                {t(f.sector)} <i />
                                {t(" ")}
                                {demo ? `Fixture 00${i + 1}` : f.id}
                              </span>
                            </div>
                            <ChevronRight size={14} />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <EmptyState title={t("No facilities found")}>
                        {demo
                          ? t("Try another search or sector.")
                          : t(
                              "The source dataset has not been imported. Real ingestion starts in Sprint 1.",
                            )}
                      </EmptyState>
                    )}
                    <div className="panel-footer">
                      <ShieldCheck size={15} />
                      <span>{t("Provenance stays with every record.")}</span>
                    </div>
                  </aside>
                )}
                <Suspense
                  fallback={
                    <div className="map-workspace">
                      <Skeleton />
                    </div>
                  }
                >
                  <IndustrialMap
                    facilities={facilities}
                    selected={selected?.id}
                    onSelect={select}
                  />
                </Suspense>
              </div>
              {selected && (
                <div className="selected-strip">
                  <div className="sector-icon">
                    <Factory size={20} />
                  </div>
                  <div>
                    <small>{t("SELECTED FACILITY")}</small>
                    <strong>{selected.name}</strong>
                  </div>
                  <Badge>{t(selected.evidence.reliability)}</Badge>
                  <span className="selected-note">
                    {t("Supply, demand and capacity are unverified.")}
                  </span>
                  <Button onClick={() => navigate(1)}>
                    {t("Facility intelligence")}
                    <ArrowRight size={16} />
                  </Button>
                </div>
              )}
            </section>
            <div className="context-grid">
              <section>
                <div className="eyebrow">{t("01 / DISCOVERY")}</div>
                <h3>{t("Start with the industrial landscape.")}</h3>
                <p>
                  {t(
                    "Explore facilities by sector and location. Every future insight will retain its source and reporting period.",
                  )}
                </p>
              </section>
              <section>
                <div className="eyebrow">{t("02 / EVIDENCE")}</div>
                <h3>{t("Potential is a starting point.")}</h3>
                <p>
                  {t(
                    "Material quality, available quantities and buyer requirements need business and engineering validation.",
                  )}
                </p>
              </section>
              <button onClick={() => navigate(2)}>
                <span className="eyebrow">{t("03 / OPPORTUNITY")}</span>
                <h3>
                  {t("Follow the material.")}
                  <ArrowUpRight size={20} />
                </h3>
                <p>
                  {t(
                    "Preview the workspace for explainable, evidence-led matching.",
                  )}
                </p>
              </button>
            </div>
          </>
        )}
        {page === 1 && (
          <section className="intelligence-grid">
            <div className="surface facility-overview">
              <div className="section-heading">
                <span className="eyebrow">{t("FACILITY PROFILE")}</span>
                <Badge>{t(selected?.evidence.reliability ?? "No data")}</Badge>
              </div>
              {selected ? (
                <>
                  <div className="profile-mark">
                    <Factory size={32} />
                  </div>
                  <h2>{selected.name}</h2>
                  <p>
                    {t(selected.sector)}
                    {t("\u00B7 Rhine\u2013Ruhr candidate region")}
                  </p>
                  <label className="select-label">
                    <span>{t("Select facility")}</span>
                    <select
                      aria-label={t("Select facility")}
                      value={selected.id}
                      onChange={(e) => select(e.target.value)}
                    >
                      {records.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <dl>
                    <div>
                      <dt>{t("Record ID")}</dt>
                      <dd>{selected.id}</dd>
                    </div>
                    <div>
                      <dt>{t("Coordinates")}</dt>
                      <dd>
                        {selected.latitude}
                        {t("\u00B0 N,")}
                        {selected.longitude}
                        {t("\u00B0 E")}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Reporting date")}</dt>
                      <dd>
                        {selected.evidence.reporting_date ?? t("Not available")}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Source")}</dt>
                      <dd>
                        {selected.evidence.source_url ? (
                          <a href={selected.evidence.source_url}>
                            {t("Original record \u2197")}
                          </a>
                        ) : (
                          "Development fixture"
                        )}
                      </dd>
                    </div>
                  </dl>
                </>
              ) : (
                <EmptyState title={t("Select a facility")}>
                  {t("Import source records or enable development fixtures.")}
                </EmptyState>
              )}
            </div>
            <div className="intelligence-details">
              <section className="surface">
                <div className="section-heading">
                  <h2>{t("Material profile")}</h2>
                  <Tooltip text="Sector-level inference is not confirmed facility supply or demand." />
                </div>
                <div className="material-columns">
                  <div>
                    <span className="eyebrow">{t("POTENTIAL OUTPUTS")}</span>
                    <EmptyState title={t("Awaiting evidence")}>
                      {t("Source-supported sector profiles will appear here.")}
                    </EmptyState>
                  </div>
                  <div>
                    <span className="eyebrow">
                      {t("MATERIAL REQUIREMENTS")}
                    </span>
                    <EmptyState title={t("Not yet established")}>
                      {t("Buyer demand requires independent verification.")}
                    </EmptyState>
                  </div>
                </div>
              </section>
              <section className="surface provenance">
                <div className="section-heading">
                  <h2>{t("Evidence & reliability")}</h2>
                  <ShieldCheck size={19} />
                </div>
                <div className="evidence-row">
                  <Badge tone="teal">{t("Sourced")}</Badge>
                  <p>
                    {t(
                      "Reported by an identified source, with a date and scope.",
                    )}
                  </p>
                </div>
                <div className="evidence-row">
                  <Badge tone="amber">{t("Estimated")}</Badge>
                  <p>
                    {t(
                      "Derived from a model, with assumptions and uncertainty.",
                    )}
                  </p>
                </div>
                <div className="evidence-row">
                  <Badge>{t("Unverified")}</Badge>
                  <p>
                    {t("Requires business, laboratory or engineering review.")}
                  </p>
                </div>
                <p className="footnote">
                  {selected?.evidence.limitations.map(t).join(" ") ??
                    t("No selected record.")}
                </p>
              </section>
            </div>
          </section>
        )}
        {page === 2 && (
          <section className="opportunity-grid">
            <div className="surface">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">{t("CANDIDATE CONNECTIONS")}</span>
                  <h2>{t("Opportunity pipeline")}</h2>
                </div>
                <Badge>{t("Engine pending")}</Badge>
              </div>
              <div className="opportunity-controls">
                <label className="search">
                  <Search size={16} />
                  <input
                    placeholder={t("Search opportunities")}
                    aria-label={t("Search opportunities")}
                  />
                </label>
                <label className="sort">
                  <ArrowDownUp size={15} />
                  <select aria-label={t("Sort opportunities")}>
                    <option>{t("Economic potential")}</option>
                    <option>{t("Distance")}</option>
                    <option>{t("Evidence quality")}</option>
                  </select>
                </label>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Material flow",
                        "Producer / receiver",
                        "Potential",
                        "Evidence",
                      ].map((s) => (
                        <th key={s}>{t(s)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={4}>
                        <EmptyState
                          title={t("The next connection starts with evidence.")}
                        >
                          {t(
                            "No matching engine has run. Validated material rules and imported facilities are required before opportunities can be suggested.",
                          )}
                        </EmptyState>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="metrics-row">
                <Metric
                  label={t("Candidate matches")}
                  value="—"
                  note={t("Not yet calculated")}
                />
                <Metric
                  label={t("Economic potential")}
                  value="—"
                  note={t("No validated inputs")}
                />
                <Metric
                  label={t("Road distance")}
                  value="—"
                  note={t("Route service required")}
                />
              </div>
            </div>
            <aside className="surface explanation">
              <Network size={27} />
              <h2>{t("Why this match?")}</h2>
              <p>{t("A useful opportunity explains its reasoning.")}</p>
              {[
                "Material classification",
                "Compatibility rule & source",
                "Distance & route evidence",
                "Separate producer / buyer value",
                "Assumptions & uncertainty",
              ].map((s, i) => (
                <div className="explanation-step" key={s}>
                  <span>
                    {t("0")}
                    {i + 1}
                  </span>
                  {t(s)}
                </div>
              ))}
              <div className="callout">
                <ShieldCheck size={18} />
                <p>
                  {t(
                    "Potential compatibility is never presented as a verified commercial agreement.",
                  )}
                </p>
              </div>
            </aside>
          </section>
        )}
        {page === 3 && (
          <section className="simulator-grid">
            <form
              className="surface scenario-form"
              onSubmit={(e) => {
                e.preventDefault();
                setScenarioMessage(
                  "Parameters captured locally. Calculation engines are scheduled for Sprint 2; no results have been generated.",
                );
              }}
            >
              <span className="eyebrow">{t("SCENARIO BUILDER")}</span>
              <h2>{t("Define the exchange.")}</h2>
              <p>{t("Make assumptions explicit before comparing outcomes.")}</p>
              <label>
                {t("Scenario name")}
                <input
                  required
                  placeholder={t("e.g. Regional material recovery")}
                />
              </label>
              <div className="form-pair">
                <label>
                  {t("Material quantity")}
                  <span className="input-unit">
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder={t("0")}
                    />
                    <span>{t("t/month")}</span>
                  </span>
                </label>
                <label>
                  {t("Road distance")}
                  <span className="input-unit">
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder={t("0")}
                    />
                    <span>{t("km")}</span>
                  </span>
                </label>
              </div>
              <label>
                {t("Currency")}
                <select>
                  <option>{t("EUR \u00B7 Euro")}</option>
                  <option>{t("TRY \u00B7 Turkish lira")}</option>
                </select>
              </label>
              <label>
                {t("Assumptions")}
                <textarea
                  required
                  placeholder={t(
                    "Record material quality, substitution ratio, processing and baseline assumptions\u2026",
                  )}
                  rows={4}
                />
              </label>
              <div className="callout">
                <Info size={18} />
                <p>
                  {t(
                    "Costs and emission factors need dated sources. No default savings or carbon claims are applied.",
                  )}
                </p>
              </div>
              <Button className="primary" type="submit">
                {t("Review scenario parameters")}
                <ArrowRight size={16} />
              </Button>
              {scenarioMessage && (
                <p className="scenario-message" role="status">
                  {t(scenarioMessage)}
                </p>
              )}
            </form>
            <div className="simulator-results">
              <div className="surface">
                <div className="section-heading">
                  <h2>{t("Scenario comparison")}</h2>
                  <Badge>{t("Awaiting calculation")}</Badge>
                </div>
                <div className="metrics-row">
                  <Metric
                    label={t("Net system benefit")}
                    value="—"
                    note={t("EUR / month")}
                  />
                  <Metric
                    label={t("Transport activity")}
                    value="—"
                    note={t("tonne-kilometres")}
                  />
                  <Metric
                    label={t("Transport emissions")}
                    value="—"
                    note={t("kg CO\u2082e / month")}
                  />
                </div>
                <ComparisonChart />
                <div className="chart-legend">
                  <span>
                    <i />
                    {t("Baseline")}
                  </span>
                  <span>
                    <i />
                    {t("Proposed exchange")}
                  </span>
                </div>
              </div>
              <section className="surface">
                <h2>{t("One boundary. A fair comparison.")}</h2>
                <p>
                  {t(
                    "Evaluate the baseline and proposed exchange over the same period, material quantity and system boundary.",
                  )}
                </p>
                <div className="comparison-notes">
                  <div>
                    <span>{t("ECONOMICS")}</span>
                    <p>
                      {t(
                        "Avoided disposal + avoided virgin material \u2212 transport \u2212 processing \u2212 additional costs.",
                      )}
                    </p>
                  </div>
                  <div>
                    <span>{t("ENVIRONMENT")}</span>
                    <p>
                      {t(
                        "Transport activity \u00D7 sourced emission factor. Lifecycle impacts require a separate evidence base.",
                      )}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </section>
        )}
        <footer>
          <span>
            {t("WasteLink")}
            <i /> {t(en.slogan)}
          </span>
          <span>
            {t("Foundation v0.1")}
            <ChevronDown size={12} />
          </span>
        </footer>
      </main>
      {about && <Dialog onClose={() => setAbout(false)} />}
    </div>
  );
}
