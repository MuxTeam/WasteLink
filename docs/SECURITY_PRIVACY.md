# Security and privacy

WasteLink is a local hackathon prototype for comparing industrial freight scenarios.

## Data flow and storage

- The API reads facility and historical waste-transfer records from local CSV/JSON files.
  The pinned PRTR archive and generated pilot files stay Git-ignored. Third-party source
  terms and attribution still apply.
- The browser sends scenario inputs, including the selected facilities, tonnage and
  rates, to the WasteLink API. Calculations run in memory. Scenario inputs, results and
  ranks live in the browser session and clear on reload. Browser preferences can persist
  locally. The API has no scenario database and application request logs record method,
  path, status, timing and request ID. Infrastructure logs may also record peer IPs.
- For OSRM, WasteLink constructs a GET using only the two longitude/latitude pairs and
  fixed routing options. Facility names, IDs, rates, quantities and notes stay within
  WasteLink. Coordinates and request metadata can still reveal locations to the provider.
  The exact outbound URL shape is covered by the routing test.
- Map tiles are fetched separately from OpenStreetMap, which can observe tile requests
  and the viewport area. With the local app and pilot already available, the simulator
  can estimate distance without OSRM. The external basemap still needs network access.

## Request limits

The two live calculation endpoints share 30 POST requests per 60-second fixed window
per ASGI client address and API process. Excess requests return HTTP 429 with
`Retry-After`. The in-memory counter stores the address and current window count. A
reverse proxy can cause users to share a quota. This limit is intended for the local
demo. Restrict network access and configure trusted proxies, HTTPS and edge limits for
any public deployment involving private data.

## Human oversight

WasteLink proposes research leads and compares scenario assumptions. It never approves
an exchange, dispatches a vehicle or decides that a route is safe. Humans verify material
identity, hazard, receiver acceptance, actual rates, vehicle access and applicable rules.
Offline distances use Haversine × 1.3. The factor is an assumption and yields no travel
time. All cost and CO₂e outputs remain modelled scenario results.
