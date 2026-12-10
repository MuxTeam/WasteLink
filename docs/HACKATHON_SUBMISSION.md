# World Engineering Day 2027 submission readiness

Checked 8 December 2026 against the [official event page](https://worldengineeringday.net/hackathon/), [Challenge 3](https://worldengineeringday.net/hackathon/2027-challenge-3/) and the [Zealous portal](https://zealous.co/worldfederationofengineeringorganizations/opportunity/wfeo-hackathon-2027/). The portal's public details were inspected in Chromium with JavaScript enabled. Applying opens an account-registration modal; authenticated field limits and upload specifications remain unverified. No account was created.

Challenge 3 is **Smart, Digital and Data-Driven Transport**. WasteLink should demonstrate transport efficiency through evidence-backed material exchanges, with road routing and comparable transport scenarios; software branding alone does not demonstrate challenge fit.

The organizer specifies 3–5 participants. The portal requires an engineering-student leader, individual registration for every member, one entry per team and all members' details. The event page also discusses young-engineer leadership; use the stricter portal condition until the organizer clarifies. **The current two-person developer team does not meet the published minimum.** Preserve development ownership; resolve competition membership separately. No registration or organizer contact was performed.

The main organizer page specifies **12 December 2026, 23:59 UTC = 13 December 2026, 02:59 Türkiye time**. Zealous displays 12 December at 15:59 without a visible timezone label, including in a browser configured for Europe/Istanbul. Do not assume that display is Türkiye time; the portal cutoff/timezone needs organizer confirmation. Keep the roadmap's internal 12 December, 20:00 Türkiye target and resolve this ambiguity before relying on it.

Required materials: five-minute video, team photo and written English submission. A non-English video requires English subtitles. AI assistance must not misrepresent feasibility; third-party media require appropriate rights. Entrants retain design ownership while granting organizer promotional use of submitted media.

Before submission, Person 2 must verify live form limits, team eligibility/consent, registrations and uploaded deliverables. Person 1 supplies real data/algorithm evidence and technical architecture. Joint acceptance requires a working validated prototype and honest limitations. Nothing has been submitted; this document is a readiness checklist, not an entry or acceptance receipt.

**9 December decision:** the user confirmed that the humans will handle competition
membership/registration, photography and video production separately. None of these
assets exists yet; do not block software development or invent them. The event
page's team size, English report, video/photo and UTC deadline were rechecked;
authenticated portal fields remain unverified. Technical checkpoint: **fb1291a**.

## English technical submission text — ready to adapt to the live form

**WasteLink: finding potentially avoidable kilometres in industrial waste transport**

Industrial waste may replace another facility's primary material, but open records
rarely establish a safe, available or commercially attractive exchange. WasteLink
helps engineers investigate those possibilities while showing what remains unknown.
For Challenge 3, its contribution is a data-driven workflow from industrial discovery
to an explicit baseline-versus-proposed road-transport scenario.

Our working Rhine–Ruhr prototype uses 486 real facilities from German national PRTR
reporting and 1,157 historical aggregate waste-transfer records. Ten source-supported,
conditional material pathways and narrow sector mappings generate 620 unique
research leads within 50 km geographic distance. Hazardous records are excluded
as producer evidence. Unknown physical composition fails closed for exchange
approval. Historical transfers are never presented as available stock, and inferred
receiver demand is never presented as confirmed demand. All 620 leads have stable
identifiers, explanations, source references, limitations and low confidence;
there are zero approved exchanges.

The bilingual English/Turkish application provides a facility map and search,
source-backed profiles, an opportunity explorer with facility/material/distance
filters, and an impact simulator connected to FastAPI. Geographic candidate lines
are distinguished from OSRM road-network estimates. The simulator requires explicit
quantities, rates, period, transport boundary, yield, substitution and residual waste.
It separates producer and consumer gains and compares transport emissions over
the same boundary. Missing inputs remain unknown. An optional UBA German fleet
reference is sourced and qualified; it is not a trip-specific or lifecycle factor.
With OSRM, the simulator shows modelled trip times and the difference in minutes.
When routing is unavailable, it labels a Haversine × 1.3 distance estimate and
leaves duration unknown. This keeps local scenario analysis available with limited
connectivity. A sensitivity table recomputes system benefit and transport CO₂e
change at 80%, 100% and 120% of the scenario freight rate and emission factor.

In a browser-verified **hypothetical** 10-tonne scenario using live OSRM driving
routes, baseline/proposed distances were 49.1384/42.1024 km. With explicitly assumed
commercial rates, the model returned EUR 257.18 combined benefit and 8.30248 kg
lower transport CO₂e. These figures demonstrate consistent calculations; they are
not observed industrial savings, validated prices or evidence of truck suitability.
The complete inputs and factor sources are recorded in
[the feasibility reference](FEASIBILITY_STUDY.md).

Validation includes 61 passing backend tests, ten frontend tests and ten live
production-Docker browser cases, plus a separate development-fixture check. The
pilot HTTP audit reproduces 486 profiles and 620 unique leads. Keyboard navigation,
dialog focus, mobile layouts, light/dark themes and Turkish controls were checked.
The simple CSV/JSON architecture needs no database or paid API for the demonstrated
prototype. Public routing/tiles remain external availability dependencies.

The final product also connects a selected opportunity directly to the simulator,
preselecting its proposed producer/receiver without claiming quantities or prices.
An explicitly hypothetical demonstration reproduces the documented reference.
Economic KPI cards and transport comparisons show the computed results. Only
explicitly evaluated, comparable assumption groups receive session-only economic
ranks; all other research leads remain economically unranked. Source API semantics
and all low-confidence/material-verification limitations are unchanged. A bounded
facility list now keeps the real map visible, with viewport-visibility regression
checks. The existing production Docker UI/API were rebuilt and verified.

Factories, recyclers and industrial-park coordinators are prospective users.
Paid pilot analysis and later subscriptions are hypotheses, not established demand
or revenue. Deployment beyond the demonstration requires commercial quotes,
material testing, receiver acceptance, truck-route checks and applicable waste-law
review. Restricted source packages are not redistributed. AI coding assistance
supported software implementation and testing; it did not create industrial records
or validate commercial assumptions.

The humans must adapt this text to authenticated form limits and supply team details,
consents, the photograph and the video. No registration, upload or submission is claimed.
