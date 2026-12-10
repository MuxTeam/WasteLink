# WasteLink — WFEO Challenge 3 narration

**Recording language:** English. **Spoken timeline:** 0:00–4:55. **Final cut:** 4:58, including a silent end card from 4:55. Start on the first spoken word. Use the time marks for rehearsals and align the English SRT to the final edit.

Read OSRM as individual letters. Read all numbers aloud, and say “carbon dioxide equivalent” for CO₂e. Time ranges and headings are production notes.

## 0:00–0:30 · The freight problem

A waste shipment follows an existing route because the destination is known and the carrier already serves it. But a nearby site might be able to use the material. How would a planner know whether it would actually shorten the journey on the road network? Facility records, carrier quotes and road routes sit in different places. WasteLink brings that evidence together so planners can compare trips before committing time or money.

## 0:30–1:10 · Solution and technical design

WasteLink is a decision support tool for industrial freight. We start with a checksum verified German waste register extract. A Python service reads local files and applies transparent rules to reported industry codes. It uses straight line distance to shortlist sites. The bilingual web application shows the evidence behind each lead. For a transport comparison, the scenario engine asks OSRM for road distance and estimated travel time. It then uses the same load and analysis boundary for both trips, and calculates freight costs and transport emissions from explicit inputs. Each result carries its assumptions.

## 1:10–1:30 · Live demo: industrial map

Here is the Rhine–Ruhr pilot in source mode. It contains 486 reported facilities and produces 620 low confidence research leads at the default radius. We search for a producer and select it on the map. These coordinates give us a starting point for investigation.

## 1:30–1:50 · Live demo: facility profile

I open the facility profile and check the reporting year, the source and the sector code. The waste transfer is a historical aggregate. It tells me what was reported, but gives me no current stock figure. From the profile I open its candidate opportunities.

## 1:50–2:15 · Live demo: candidate and rule

The list is now filtered to this facility. I open a candidate and show the rule behind it. The producer and receiver sectors suggest a possible material use. The map line shows geographic proximity. The lead remains low confidence because the receiver's demand and the material's grade and suitability still need checking. I select Evaluate opportunity.

## 2:15–2:40 · Live demo: scenario inputs

The selected facilities carry into the simulator. Notice that quantity and prices still need to be entered. For a repeatable demonstration, I switch to the standalone simulator and load the reference example. This is an illustrative scenario: one ten tonne batch, one loaded leg per alternative, assumed commercial rates and a German truck fleet emissions factor.

## 2:40–3:08 · Live demo: distance, time and emissions

I calculate the scenario. In our recorded reference, the baseline was 49.14 kilometres and the proposed route was 42.10. The travel time card compares OSRM estimates in minutes and shows the change. Within this illustrative scenario, the model estimates 8.30 kilograms less transport carbon dioxide equivalent and a net system benefit of 257.18 euros. The table shows how changing freight rates and the emissions factor changes the results.

## 3:08–3:30 · Live demo: limited connectivity

In this separate run, the routing provider is unavailable. The local simulator estimates each distance using straight line distance times an assumed factor of 1.3. The offline label identifies the estimate. Travel time remains unknown, and the estimate is excluded from economic ranking. The base map still needs an internet connection.

## 3:30–4:10 · Access, cost, scale and oversight

A small operator can inspect the evidence on a phone in English or Turkish. A coordinator can run the pilot on an existing computer, with no paid API account for this setup. Facilities missing from public registers can still be reviewed with consent. Another region needs a reliable facility list, locally reviewed rules and an appropriate emissions factor. The routing provider receives coordinates and fixed request options. The local API limits calculation requests. Operators must confirm material safety, acceptance and truck access. WasteLink supports their review. Operators approve shipments.

## 4:10–4:45 · Limits and next steps

The pilot has zero approved exchanges. OSRM driving estimates do not establish truck suitability, and our comparison does not cover empty returns or lifecycle impacts. Next we would work with willing operators to verify material, collect dated quotes and record baseline journeys. A supervised trial would compare measured kilometres, trip times and costs with our estimates. We would also track analyst time per review. Before expanding, we would check which smaller operators are missing and whether traffic shifts onto sensitive roads.

## 4:45–4:55 · Closing

WasteLink helps planners identify which alternative freight journeys deserve a closer look, with the assumptions and the remaining checks visible. Thank you.

**Narration:** 676 written words. At 140 words per minute, the text takes about 4:50 before pauses. Rehearse to the 4:55 spoken timeline (about 137.5 words per minute including pauses) and leave the end card up until 4:58.
