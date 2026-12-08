# Design system

WasteLink uses an industrial map workspace rather than a scorecard dashboard. Stable navigation, dense facility rows and context-rich panels keep information readable. No decorative imagery is required.

| Token | Light | Dark | Role |
|---|---|---|---|
| Background | #f5f6f3 | #152220 | Mineral canvas |
| Surface | #ffffff | #1c2e2a | Panels |
| Text | #233735 | #e2ece5 | Primary text |
| Muted | #64736e | #a5b8ac | Supporting labels |
| Border | #dfe5df | #344a40 | Structural separators |
| Teal | #24766c | #87c7b4 | Actions / evidence |
| Navigation | #142b2a | #142b2a | Persistent workspace |

Semantic variables in `frontend/src/styles.css` are authoritative; Tailwind is integrated through Vite for extension. Use 4/8/12/16/24/32/48px spacing. Desktop uses a 244px navigation rail and a flexible content grid; at tablet it becomes a 76px icon rail, and at mobile a compact four-item top navigation. Facility panel becomes a vertical list above the map. Corners are 3–6px, borders 1px; no pill-card grid or motion-heavy decoration.

Typography: locally available Segoe UI with Arial/sans-serif fallback; no external font tracking or font fetch dependency. Headings 28–32px, panel headings 16–23px, body 12–13px, compact metadata 9–11px. Small labels are subordinate metadata, never sole carriers of critical evidence. Use sentence case and tabular/monospace coordinates. Icon system: Lucide consistent outline, 14–22px; icon-only buttons require accessible names.

Reusable components: Button, Badge, Metric, EmptyState, Skeleton, Tooltip, native modal Dialog, ComparisonChart. Inputs and tables share semantic CSS styles. Error states include retry, empty states explain the next step, loading states reserve layout. Tooltips open by keyboard focus and hover. Modal uses native focus containment and Escape behavior. Focus ring is visible; reduced-motion preference is respected.

Sector colors: metals #29746d, paper #b17f37, glass #527c9c, plastics #8b6a8a. Always show text labels alongside color. Basemap is a desaturated OSM raster rendered by MapLibre with visible attribution. Dashed fixture lines are explicitly illustrative and never routes. Charts show empty baseline/proposed structures until validated data arrives; no fake bars or zero savings.

Screenshot evidence lives in `docs/assets/screenshots/`. Four viewport sizes and all four screens must be inspected after material layout changes. Tests check overflow and navigation, but do not establish WCAG certification or performance targets. Dark mode is a foundation, not a claim of audited accessibility compliance.
