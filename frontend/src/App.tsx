import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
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
import {
  evaluationFixture,
  fixtures,
  getFacilities,
  opportunityFixture,
  type Facility,
} from "./api";
import { OpportunityExplorer } from "./OpportunityExplorer";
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
const allowFixtures = import.meta.env.DEV;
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
  const [demo, setDemo] = useState(allowFixtures);
  const [sourceRecords, setRecords] = useState<Facility[]>([]);
  const records = demo ? fixtures : sourceRecords;
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All sectors");
  const [selectedId, setSelectedId] = useState("fixture-0");
  const [panel, setPanel] = useState(true);
  const [dark, setDark] = useState(false);
  const [about, setAbout] = useState(false);
  const [status, setStatus] = useState("Connecting");
  const [loading, setLoading] = useState(!allowFixtures);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [scenarioDraft, setScenarioDraft] = useState<FormData>();
  const [scenarioError, setScenarioError] = useState(false);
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
        if (abort.signal.aborted) return;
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
  const sectors = demo
    ? ["Metals", "Paper", "Glass", "Plastics", "Wood"]
    : [...new Set(records.map((facility) => facility.sector))].sort();
  const facilities = useMemo(
    () =>
      records.filter(
        (f) =>
          f.name.toLowerCase().includes(query.trim().toLowerCase()) &&
          (sector === "All sectors" || f.sector === sector),
      ),
    [records, query, sector],
  );
  const selectionPool = page === 0 ? facilities : records;
  const selected =
    selectionPool.find((f) => f.id === selectedId) ?? selectionPool[0];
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
          {allowFixtures && (
            <Button
              onClick={() => {
                setLoading(demo);
                setError("");
                setDemo((v) => !v);
                setSelectedId("");
                setQuery("");
                setSector("All sectors");
                setRecords([]);
                setScenarioDraft(undefined);
                setScenarioError(false);
              }}
            >
              {demo ? t("View source data") : t("Use development fixtures")}
              <ArrowRight size={14} />
            </Button>
          )}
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
                        {["All sectors", ...sectors].map((s) => (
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
                        {facilities.map((f) => (
                          <button
                            key={f.id}
                            className={`facility-row ${selected?.id === f.id ? "selected" : ""}`}
                            onClick={() => select(f.id)}
                            aria-pressed={selected?.id === f.id}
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
                                {f.id}
                              </span>
                            </div>
                            <ChevronRight size={14} />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <EmptyState title={t("No facilities found")}>
                        {records.length
                          ? t("Try another search or sector.")
                          : t("The source API returned no facilities.")}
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
                    connection={demo ? opportunityFixture.data[0] : undefined}
                    language={language}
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
                  <Button
                    onClick={() => {
                      select(selected.id);
                      navigate(1);
                    }}
                  >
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
              {loading ? (
                <Skeleton />
              ) : error ? (
                <div role="alert" className="error-state">
                  <p>{t(error)}</p>
                  <Button
                    onClick={() => {
                      setLoading(true);
                      setRetry((value) => value + 1);
                    }}
                  >
                    {t("Retry connection")}
                  </Button>
                </div>
              ) : selected ? (
                <>
                  <div className="profile-mark">
                    <Factory size={32} />
                  </div>
                  <h2>{selected.name}</h2>
                  <p>{t(selected.sector)}</p>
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
                          t(
                            selected.evidence.reliability === "fixture"
                              ? "Development fixture"
                              : "Not available",
                          )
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
        {page === 2 && <OpportunityExplorer demo={demo} />}
        {page === 3 && (
          <section className="simulator-grid">
            <form
              className="surface scenario-form"
              onChange={() => {
                setScenarioDraft(undefined);
                setScenarioError(false);
              }}
              onSubmit={(e) => {
                e.preventDefault();
                const draft = new FormData(e.currentTarget);
                const invalid =
                  Number(draft.get("quantity")) <= 0 ||
                  !String(draft.get("assumptions")).trim();
                setScenarioError(invalid);
                setScenarioDraft(invalid ? undefined : draft);
              }}
            >
              <span className="eyebrow">{t("SCENARIO BUILDER")}</span>
              <h2>{t("Define the exchange.")}</h2>
              <p>{t("Make assumptions explicit before comparing outcomes.")}</p>
              <label>
                {t("Scenario name")}
                <input
                  required
                  name="name"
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
                      min="0"
                      name="quantity"
                      step="any"
                      max="1000000"
                      placeholder={t("0")}
                    />
                    <span>{t("tonnes")}</span>
                  </span>
                </label>
                <label>
                  {t("Road distance")}
                  <span className="input-unit">
                    <input
                      required
                      type="number"
                      min="0"
                      name="distance"
                      aria-describedby="road-distance-source"
                      step="any"
                      max="20000"
                      placeholder={t("0")}
                    />
                    <span>{t("km")}</span>
                  </span>
                </label>
              </div>
              <p id="road-distance-source" className="footnote">
                {t(
                  "Enter a road distance manually. Live routing is unavailable in this simulator.",
                )}
              </p>
              <label>
                {t("Analysis period")}
                <select name="period" required defaultValue="">
                  <option value="" disabled>
                    {t("Select a period")}
                  </option>
                  <option value="month">{t("Month")}</option>
                  <option value="year">{t("Year")}</option>
                  <option value="batch">{t("Batch")}</option>
                </select>
              </label>
              <label>
                {t("Currency")}
                <select name="currency">
                  <option value="EUR">{t("EUR \u00B7 Euro")}</option>
                  <option value="TRY">{t("TRY \u00B7 Turkish lira")}</option>
                </select>
              </label>
              <label>
                {t("Assumptions")}
                <textarea
                  required
                  name="assumptions"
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
              {scenarioError && (
                <p className="scenario-message" role="alert">
                  {t("Enter a positive quantity and a nonblank assumption.")}
                </p>
              )}
              {scenarioDraft && (
                <p className="scenario-message" role="status">
                  <strong>{String(scenarioDraft.get("name"))}</strong>
                  <br />
                  {new Intl.NumberFormat(language).format(
                    Number(scenarioDraft.get("quantity")),
                  )}{" "}
                  {t("tonnes")}
                  {" · "}
                  {new Intl.NumberFormat(language).format(
                    Number(scenarioDraft.get("distance")),
                  )}{" "}
                  km
                  {" · "}
                  {t(
                    { month: "Month", year: "Year", batch: "Batch" }[
                      String(scenarioDraft.get("period"))
                    ] ?? "",
                  )}
                  {" · "}
                  {String(scenarioDraft.get("currency"))}
                  <br />
                  {t(
                    "Parameters reviewed locally. No results have been generated.",
                  )}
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
                    note={t("Analysis period")}
                  />
                  <Metric
                    label={t("Transport activity")}
                    value="—"
                    note={t("tonne-kilometres")}
                  />
                  <Metric
                    label={t("Transport emissions")}
                    value="—"
                    note={t("kg CO?e")}
                  />
                </div>
                {demo && (
                  <div className="callout">
                    <FlaskConical size={18} />
                    <div>
                      <Badge>{t("Fixture preview")}</Badge>
                      <p>{t(evaluationFixture.data.route.limitations[0])}</p>
                      <p>
                        {t(evaluationFixture.data.evidence[0].limitations[0])}
                      </p>
                    </div>
                  </div>
                )}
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
