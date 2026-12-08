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
import { en } from "./i18n";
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
        <a className="brand" href="#0" aria-label="WasteLink home">
          <img src="/brand/mark.svg" alt="" />
          <span>
            WasteLink<span className="brand-period">.</span>
          </span>
        </a>
        <div className="workspace-label">INTELLIGENCE WORKSPACE</div>
        <nav aria-label="Main navigation">
          {en.pages.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                aria-label={name}
                title={name}
                className={page === i ? "nav-item active" : "nav-item"}
                onClick={() => navigate(i)}
                aria-current={page === i ? "page" : undefined}
              >
                <Icon size={19} />
                <span>{name}</span>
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
            See the connections.
            <br />
            Find the potential.
          </h3>
          <p>Industrial intelligence for a more circular economy.</p>
          <button onClick={() => setAbout(true)}>
            Our approach <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="sidebar-bottom">
          <button onClick={() => setAbout(true)}>
            <CircleHelp size={17} />
            About this workspace
          </button>
          <div className="user">
            <div className="avatar">WL</div>
            <div>
              <strong>Foundation workspace</strong>
              <small>Shared · Sprint 0</small>
            </div>
            <ShieldCheck size={17} />
          </div>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <ChevronRight size={13} />
            <strong>{en.pages[page]}</strong>
          </div>
          <div className="topbar-actions">
            <span
              className={`connection ${status === "API connected" ? "connected" : ""}`}
            >
              <i />
              {status}
            </span>
            <Button
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={() => setDark((v) => !v)}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </Button>
            <span className="language">
              <Globe2 size={15} /> EN
            </span>
          </div>
        </header>
        <div className="page-heading">
          <div>
            <div className="eyebrow">
              INDUSTRIAL INTELLIGENCE / {String(page + 1).padStart(2, "0")}
            </div>
            <h1>{en.pages[page]}</h1>
            <p>
              {
                [
                  "Discover the industrial landscape. Connect materials with possibility.",
                  "Understand the facility. Know the evidence behind every insight.",
                  "From material compatibility to potential industrial partnerships.",
                  "Explore the assumptions before evaluating the opportunity.",
                ][page]
              }
            </p>
          </div>
          <Button className="outline" onClick={() => setAbout(true)}>
            <ShieldCheck size={16} />
            Evidence first
            <ArrowUpRight size={14} />
          </Button>
        </div>
        <div className="fixture-banner">
          <div>
            <FlaskConical size={17} />
            <strong>
              {demo ? "Development fixture mode" : "Source data mode"}
            </strong>
            <span>
              {demo
                ? "Synthetic facilities and illustrative connections. No verified industrial results."
                : "Only source-backed records from the facility API are displayed."}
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
            {demo ? "View source data" : "Use development fixtures"}
            <ArrowRight size={14} />
          </Button>
        </div>
        {page === 0 && (
          <>
            <section className="map-section" aria-label="Industrial workspace">
              <div className="workspace-toolbar">
                <div>
                  <Button
                    aria-label={
                      panel
                        ? "Collapse facility panel"
                        : "Expand facility panel"
                    }
                    onClick={() => setPanel((v) => !v)}
                  >
                    <PanelLeftClose size={17} />
                  </Button>
                  <strong>Regional explorer</strong>
                  <Badge tone="teal">
                    {demo ? "Fixture preview" : "Source records"}
                  </Badge>
                </div>
                <span className="toolbar-caption">51.39° N · 6.94° E</span>
              </div>
              <div className={`map-layout ${panel ? "" : "panel-collapsed"}`}>
                {panel && (
                  <aside className="facility-panel">
                    <div className="panel-heading">
                      <h2>
                        Facilities <span>{facilities.length}</span>
                      </h2>
                      <SlidersHorizontal size={16} />
                    </div>
                    <label className="search">
                      <Search size={16} />
                      <input
                        aria-label="Search facilities"
                        placeholder="Search facilities…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      {query && (
                        <button
                          aria-label="Clear search"
                          onClick={() => setQuery("")}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </label>
                    <label className="select-label">
                      <span>Sector</span>
                      <select
                        aria-label="Filter by sector"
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
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <div className="list-label">
                      {demo
                        ? "SYNTHETIC DEVELOPMENT RECORDS"
                        : "SOURCE FACILITIES"}
                    </div>
                    {loading ? (
                      <Skeleton />
                    ) : error ? (
                      <div role="alert" className="error-state">
                        <h3>Unable to load facilities</h3>
                        <p>{error}</p>
                        <Button
                          onClick={() => {
                            setLoading(true);
                            setRetry((v) => v + 1);
                          }}
                        >
                          Retry connection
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
                                {f.sector} <i />{" "}
                                {demo ? `Fixture 00${i + 1}` : f.id}
                              </span>
                            </div>
                            <ChevronRight size={14} />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <EmptyState title="No facilities found">
                        {demo
                          ? "Try another search or sector."
                          : "The source dataset has not been imported. Real ingestion starts in Sprint 1."}
                      </EmptyState>
                    )}
                    <div className="panel-footer">
                      <ShieldCheck size={15} />
                      <span>Provenance stays with every record.</span>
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
                    <small>SELECTED FACILITY</small>
                    <strong>{selected.name}</strong>
                  </div>
                  <Badge>{selected.evidence.reliability}</Badge>
                  <span className="selected-note">
                    Supply, demand and capacity are unverified.
                  </span>
                  <Button onClick={() => navigate(1)}>
                    Facility intelligence
                    <ArrowRight size={16} />
                  </Button>
                </div>
              )}
            </section>
            <div className="context-grid">
              <section>
                <div className="eyebrow">01 / DISCOVERY</div>
                <h3>Start with the industrial landscape.</h3>
                <p>
                  Explore facilities by sector and location. Every future
                  insight will retain its source and reporting period.
                </p>
              </section>
              <section>
                <div className="eyebrow">02 / EVIDENCE</div>
                <h3>Potential is a starting point.</h3>
                <p>
                  Material quality, available quantities and buyer requirements
                  need business and engineering validation.
                </p>
              </section>
              <button onClick={() => navigate(2)}>
                <span className="eyebrow">03 / OPPORTUNITY</span>
                <h3>
                  Follow the material.
                  <ArrowUpRight size={20} />
                </h3>
                <p>
                  Preview the workspace for explainable, evidence-led matching.
                </p>
              </button>
            </div>
          </>
        )}
        {page === 1 && (
          <section className="intelligence-grid">
            <div className="surface facility-overview">
              <div className="section-heading">
                <span className="eyebrow">FACILITY PROFILE</span>
                <Badge>{selected?.evidence.reliability ?? "No data"}</Badge>
              </div>
              {selected ? (
                <>
                  <div className="profile-mark">
                    <Factory size={32} />
                  </div>
                  <h2>{selected.name}</h2>
                  <p>{selected.sector} · Rhine–Ruhr candidate region</p>
                  <label className="select-label">
                    <span>Select facility</span>
                    <select
                      aria-label="Select facility"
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
                      <dt>Record ID</dt>
                      <dd>{selected.id}</dd>
                    </div>
                    <div>
                      <dt>Coordinates</dt>
                      <dd>
                        {selected.latitude}° N, {selected.longitude}° E
                      </dd>
                    </div>
                    <div>
                      <dt>Reporting date</dt>
                      <dd>
                        {selected.evidence.reporting_date ?? "Not available"}
                      </dd>
                    </div>
                    <div>
                      <dt>Source</dt>
                      <dd>
                        {selected.evidence.source_url ? (
                          <a href={selected.evidence.source_url}>
                            Original record ↗
                          </a>
                        ) : (
                          "Development fixture"
                        )}
                      </dd>
                    </div>
                  </dl>
                </>
              ) : (
                <EmptyState title="Select a facility">
                  Import source records or enable development fixtures.
                </EmptyState>
              )}
            </div>
            <div className="intelligence-details">
              <section className="surface">
                <div className="section-heading">
                  <h2>Material profile</h2>
                  <Tooltip text="Sector-level inference is not confirmed facility supply or demand." />
                </div>
                <div className="material-columns">
                  <div>
                    <span className="eyebrow">POTENTIAL OUTPUTS</span>
                    <EmptyState title="Awaiting evidence">
                      Source-supported sector profiles will appear here.
                    </EmptyState>
                  </div>
                  <div>
                    <span className="eyebrow">MATERIAL REQUIREMENTS</span>
                    <EmptyState title="Not yet established">
                      Buyer demand requires independent verification.
                    </EmptyState>
                  </div>
                </div>
              </section>
              <section className="surface provenance">
                <div className="section-heading">
                  <h2>Evidence & reliability</h2>
                  <ShieldCheck size={19} />
                </div>
                <div className="evidence-row">
                  <Badge tone="teal">Sourced</Badge>
                  <p>
                    Reported by an identified source, with a date and scope.
                  </p>
                </div>
                <div className="evidence-row">
                  <Badge tone="amber">Estimated</Badge>
                  <p>Derived from a model, with assumptions and uncertainty.</p>
                </div>
                <div className="evidence-row">
                  <Badge>Unverified</Badge>
                  <p>Requires business, laboratory or engineering review.</p>
                </div>
                <p className="footnote">
                  {selected?.evidence.limitations.join(" ") ??
                    "No selected record."}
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
                  <span className="eyebrow">CANDIDATE CONNECTIONS</span>
                  <h2>Opportunity pipeline</h2>
                </div>
                <Badge>Engine pending</Badge>
              </div>
              <div className="opportunity-controls">
                <label className="search">
                  <Search size={16} />
                  <input
                    placeholder="Search opportunities"
                    aria-label="Search opportunities"
                  />
                </label>
                <label className="sort">
                  <ArrowDownUp size={15} />
                  <select aria-label="Sort opportunities">
                    <option>Economic potential</option>
                    <option>Distance</option>
                    <option>Evidence quality</option>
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
                        <th key={s}>{s}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={4}>
                        <EmptyState title="The next connection starts with evidence.">
                          No matching engine has run. Validated material rules
                          and imported facilities are required before
                          opportunities can be suggested.
                        </EmptyState>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="metrics-row">
                <Metric
                  label="Candidate matches"
                  value="—"
                  note="Not yet calculated"
                />
                <Metric
                  label="Economic potential"
                  value="—"
                  note="No validated inputs"
                />
                <Metric
                  label="Road distance"
                  value="—"
                  note="Route service required"
                />
              </div>
            </div>
            <aside className="surface explanation">
              <Network size={27} />
              <h2>Why this match?</h2>
              <p>A useful opportunity explains its reasoning.</p>
              {[
                "Material classification",
                "Compatibility rule & source",
                "Distance & route evidence",
                "Separate producer / buyer value",
                "Assumptions & uncertainty",
              ].map((s, i) => (
                <div className="explanation-step" key={s}>
                  <span>0{i + 1}</span>
                  {s}
                </div>
              ))}
              <div className="callout">
                <ShieldCheck size={18} />
                <p>
                  Potential compatibility is never presented as a verified
                  commercial agreement.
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
              <span className="eyebrow">SCENARIO BUILDER</span>
              <h2>Define the exchange.</h2>
              <p>Make assumptions explicit before comparing outcomes.</p>
              <label>
                Scenario name
                <input required placeholder="e.g. Regional material recovery" />
              </label>
              <div className="form-pair">
                <label>
                  Material quantity
                  <span className="input-unit">
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0"
                    />
                    <span>t/month</span>
                  </span>
                </label>
                <label>
                  Road distance
                  <span className="input-unit">
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="0"
                    />
                    <span>km</span>
                  </span>
                </label>
              </div>
              <label>
                Currency
                <select>
                  <option>EUR · Euro</option>
                  <option>TRY · Turkish lira</option>
                </select>
              </label>
              <label>
                Assumptions
                <textarea
                  required
                  placeholder="Record material quality, substitution ratio, processing and baseline assumptions…"
                  rows={4}
                />
              </label>
              <div className="callout">
                <Info size={18} />
                <p>
                  Costs and emission factors need dated sources. No default
                  savings or carbon claims are applied.
                </p>
              </div>
              <Button className="primary" type="submit">
                Review scenario parameters
                <ArrowRight size={16} />
              </Button>
              {scenarioMessage && (
                <p className="scenario-message" role="status">
                  {scenarioMessage}
                </p>
              )}
            </form>
            <div className="simulator-results">
              <div className="surface">
                <div className="section-heading">
                  <h2>Scenario comparison</h2>
                  <Badge>Awaiting calculation</Badge>
                </div>
                <div className="metrics-row">
                  <Metric
                    label="Net system benefit"
                    value="—"
                    note="EUR / month"
                  />
                  <Metric
                    label="Transport activity"
                    value="—"
                    note="tonne-kilometres"
                  />
                  <Metric
                    label="Transport emissions"
                    value="—"
                    note="kg CO₂e / month"
                  />
                </div>
                <ComparisonChart />
                <div className="chart-legend">
                  <span>
                    <i />
                    Baseline
                  </span>
                  <span>
                    <i />
                    Proposed exchange
                  </span>
                </div>
              </div>
              <section className="surface">
                <h2>One boundary. A fair comparison.</h2>
                <p>
                  Evaluate the baseline and proposed exchange over the same
                  period, material quantity and system boundary.
                </p>
                <div className="comparison-notes">
                  <div>
                    <span>ECONOMICS</span>
                    <p>
                      Avoided disposal + avoided virgin material − transport −
                      processing − additional costs.
                    </p>
                  </div>
                  <div>
                    <span>ENVIRONMENT</span>
                    <p>
                      Transport activity × sourced emission factor. Lifecycle
                      impacts require a separate evidence base.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </section>
        )}
        <footer>
          <span>
            WasteLink <i /> {en.slogan}
          </span>
          <span>
            Foundation v0.1 <ChevronDown size={12} />
          </span>
        </footer>
      </main>
      {about && <Dialog onClose={() => setAbout(false)} />}
    </div>
  );
}
