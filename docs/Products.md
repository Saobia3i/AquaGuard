# AquaGuard — Product Spec

> Source of truth: `AquaGuard_Hackathon_Master_Report` v1.0 (29 Nov 2026).
> If scope changes, update the report first, then this file, then the code.

## 1. One-liner

AquaGuard turns geotagged citizen reports of drainage problems into organized, prioritized and trackable maintenance actions for urban authorities.

## 2. Problem (pitch version)

When drainage problems are reported through fragmented channels, authorities struggle to verify locations, spot recurring hotspots and prioritize maintenance. Residents never find out whether anyone acted.

AquaGuard is **not** a flood predictor, a drainage construction system or an emergency-response replacement. It handles reporting, triage, monitoring and maintenance coordination. Humans inspect, decide and repair.

## 3. Users

| Role | Needs | Main surface |
|---|---|---|
| Citizen (resident, commuter) | Report fast with a photo and a pin; see what happened next | Mobile web |
| Authority operator | One queue, map, evidence, suggested priority with reasons | Desktop dashboard |
| Field team | Clear location, simple status update | Role-based status action |
| Administrator | Categories, service areas, users, audit | Minimal in MVP |
| Planner / NGO | Aggregated hotspot view | Future work |

First real-world target (hypothesis, not validated): Dhaka North and Dhaka South City Corporation workflows.

## 4. Core workflow

```
Report → Validate → Classify (AI suggests) → Flag duplicates → Priority score
      → Authority review → Assign → In Progress → Resolved (note / after-photo)
```

Statuses: `Submitted → Under Review → Verified → Assigned → In Progress → Resolved`
Also: `Rejected`, `Duplicate` — **both require a reason**.

Rules that never change:
- AI assists triage. It never closes a report. Only a human marks `Resolved`.
- A duplicate is flagged, never auto-discarded. A new report may mean the problem got worse.
- Priority overrides by staff must record a reason.

## 5. Truth labels (use these everywhere: UI, README, deck, video)

| Label | Meaning |
|---|---|
| **Proposed** | Planned, not built. Never describe as done. |
| **Prototype** | Built in the hackathon and demonstrable. |
| **Validated** | Tested with recorded evidence or user feedback. |
| **Future work** | Out of current scope. |

Do not fake: simulated GPS, invented accuracy numbers, fake municipal integrations, made-up user counts, unverified resolutions. Seeded data is labelled **Sample data** in the UI. A mocked AI result says it is mocked.

## 6. Priority score (rule-based, explainable)

Called a **priority score**, never a "flood risk prediction". Weights are initial product rules, not validated thresholds.

| Factor | Points | Note |
|---|---|---|
| Reported impact / severity | 0–30 | Standing water on a road or access route scores higher |
| Repeat reports / recurrence | 0–20 | Independent reports and recurring incidents |
| Exposure / critical access | 0–20 | School, hospital, major road. Only if verified |
| Issue category | 0–15 | Confirmed obstruction or severe failure |
| Evidence quality | 0–15 | Raises confidence, not physical severity |
| **Total** | **0–100** | |

Bands: **0–34 Low · 35–64 Medium · 65–100 High**.
The UI always shows each factor's points and the reason. Authorized staff can override with a recorded reason.

## 7. Duplicate candidates

Candidate = within a configurable radius and time window (start: 75 m, 72 h), same or related category, optional text similarity. Show the operator *why* two reports matched. A human merges or keeps them separate.

## 8. Hotspots

Density by map grid or cluster, filtered by date, category, priority. A hotspot means a **concentration of submitted reports**, not a proven failure zone. The UI states the reporting-bias caveat (more app users, more reports).

## 9. Roadmap (phase by phase)

| Phase | Goal | Status |
|---|---|---|
| **1 — Frontend** | Clickable citizen + authority experience on mock data, deployed | **Now** |
| 2 — Backend (Supabase) | Postgres + PostGIS, Auth with roles (RLS), private image storage, audit log, server-enforced status flow | Proposed |
| 3 — AI | Image category suggestion with confidence, text keyword baseline, duplicate matching service | Proposed |
| 4 — Validate and ship | Usability test (5–10 people), model evaluation, README, 7-slide deck, 3-min video | Proposed |
| Later | Bangla NLP, hotspot statistics, notifications (email/SMS/WhatsApp), municipal integrations | Future work |

## 10. Phase 1 scope (frontend)

Priorities follow the master report's P0/P1/P2.

| Pri | Item | Done when |
|---|---|---|
| P0 | Citizen report flow: photo, issue type, description, GPS or manual pin | A new report is saved and shows on the dashboard with a location |
| P0 | Authority dashboard: list + map, filters by category, date, status | Operator opens a report and understands it in under 10 seconds |
| P0 | Status lifecycle with resolution note | Operator changes status and the citizen view updates |
| P0 | Citizen "My reports" with status timeline | Citizen sees every step and who made it |
| P1 | AI category suggestion (**mocked**, labelled) with confidence and manual correction | Prediction, confidence and a correct button all visible |
| P1 | Explainable priority score | Score and factor breakdown visible, override needs a reason |
| P1 | Possible-duplicate warning | Two nearby sample reports get flagged for review |
| P2 | Hotspot density layer with time filter | Clusters render, caveat visible |

Phase 1 data lives in a mock API layer (MSW + localStorage). Same contract as the Phase 2 backend, so swapping later changes one file, not every screen.

Out of Phase 1: real auth, real AI inference, real notifications, payments, admin console.

## 11. Impact indicators (measure workflow, not flood reduction)

- Median time from submission to acknowledgement
- Median time from verified report to assignment and resolution
- % of reports with usable location and photo
- Possible-duplicate rate vs operator-confirmed duplicate rate
- Verified high-priority issues surfaced and assigned
- Citizen satisfaction after closure

Never claim reduced flooding from a hackathon prototype.

## 12. Business model (hypotheses, not contracts)

- Municipal SaaS: report management, dashboard, workflow, analytics
- Setup and integration contracts: mapping, training, support
- Analytics subscriptions for planning organizations (aggregated, privacy-protected)

Before claiming market validation: interview municipal staff about workflow, budget owner, procurement and integration needs.

## 13. SDG alignment

- **11.5** primary: supports preparedness and response by surfacing and prioritizing reports. Do not claim it reduces disaster losses.
- **11.6** primary/supporting: relevant where waste-obstructed drains are identified.
- **6.3** conditional: only if water quality or pollution is actually measured.

## 14. Known limitations (say them out loud)

- Public datasets (FloodNet, Sewer-ML, Dhaka flood maps) are not roadside-drain photos from Dhaka. A local, consented dataset is needed.
- A photo cannot establish drain capacity, underground blockage or flood depth.
- Hotspots reflect reporting behavior, not true incident prevalence.
- A prototype does not prove maintenance happened.