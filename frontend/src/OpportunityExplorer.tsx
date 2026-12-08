import { useState } from "react";
import { Network, Search } from "lucide-react";
import { fixtures, opportunityFixture } from "./api";
import { t } from "./i18n";
import { Badge, Button, EmptyState } from "./ui";

export function OpportunityExplorer({ demo }: { demo: boolean }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string>();
  const name = (id: string) =>
    fixtures.find((facility) => facility.id === id)?.name ?? id;
  const opportunities = demo ? opportunityFixture.data : [];
  const visible = opportunities.filter((item) =>
    [item.rule_id, name(item.producer_id), name(item.consumer_id)].some(
      (value) => value.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  const detail =
    visible.find((item) => item.rule_id === selected) ?? visible[0];

  return (
    <section className="opportunity-grid">
      <div className="surface">
        <div className="section-heading">
          <h2>{t("Opportunity pipeline")}</h2>
          <Badge>{t(demo ? "Fixture preview" : "Engine pending")}</Badge>
        </div>
        {demo && (
          <div className="opportunity-controls">
            <label className="search">
              <Search size={16} />
              <input
                placeholder={t("Search opportunities")}
                aria-label={t("Search opportunities")}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>
        )}
        {visible.length ? (
          <div className="opportunity-list">
            {visible.map((item) => (
              <Button
                key={item.rule_id}
                className="outline"
                aria-pressed={detail?.rule_id === item.rule_id}
                onClick={() => setSelected(item.rule_id)}
              >
                {name(item.producer_id)} → {name(item.consumer_id)}
              </Button>
            ))}
          </div>
        ) : (
          <EmptyState
            title={t(
              demo ? "No opportunities found" : "Opportunity service pending",
            )}
          >
            {t(
              demo
                ? "Try another opportunity search."
                : "Reviewed rules and matching results will appear here when the opportunity service is available.",
            )}
          </EmptyState>
        )}
      </div>
      <aside className="surface explanation">
        <Network size={27} />
        <h2>{t("Opportunity evidence")}</h2>
        {detail ? (
          <>
            <Badge>{t(detail.evidence[0].reliability)}</Badge>
            <p>{t(detail.explanation)}</p>
            <p>
              {t("Compatibility rule")} · {detail.rule_id}
            </p>
            <ul className="opportunity-limitations">
              {[
                ...detail.evidence.flatMap((item) => item.limitations),
                ...detail.limitations,
              ].map((limitation) => (
                <li key={limitation}>{t(limitation)}</li>
              ))}
            </ul>
          </>
        ) : (
          <p>{t("Select an opportunity to review its evidence.")}</p>
        )}
      </aside>
    </section>
  );
}
