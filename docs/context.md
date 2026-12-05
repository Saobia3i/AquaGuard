# AquaGuard — Project Context

Read this first. It is the briefing for any teammate or AI coding assistant working on the repo.
Companion files: `Products.md` (what and why), `design.md` (how it looks and feels).

---

## 1. What we are building

AquaGuard is a citizen-driven urban drainage reporting and maintenance-prioritization platform. Residents send a photo and location of a clogged drain or waterlogging. Authority staff see an organized, prioritized queue and map, act on it, and the citizen can follow the status.

Submission context: hackathon, SDG 11 (targets 11.5, 11.6; 6.3 only if water quality is actually addressed). Track: Industry and Enterprise Automation.
Required artifacts: ≤ 7-slide deck, ≤ 3-minute public YouTube video, GitHub repo, deployed frontend prototype.

## 2. Working method

We build **phase by phase**. Do not build ahead of the current phase.

| Phase | Scope | Status |
|---|---|---|
| **1** | Frontend only, mock API, deployed | **In progress** |
| 2 | Backend, database, storage, auth, roles, audit log | Not started |
| 3 | AI services (image classification, text baseline, duplicates) | Not started |
| 4 | Validation, README, deck, video | Not started |

When a phase finishes, update the status table here and in `Products.md`.

## 3. Non-negotiable rules

1. **Honesty over polish.** Use truth labels: Proposed / Prototype / Validated / Future work.
2. **No faked claims.** No invented accuracy, user counts, municipal integrations or resolution outcomes.
3. **Sample data is labelled** in the UI (`Sample data` pill) and in the README. Mocked AI says `Mocked`.
4. **AI assists, humans decide.** Only staff mark a report `Resolved`. Duplicates are flagged, never auto-deleted.
5. **Priority score ≠ flood-risk prediction.** Always call it "priority score". Show its factors.
6. **Privacy by default.** Never show phone, email or personal details on any public map. Ask before using location, always allow manual pin.
7. **Bangla + English** from day one. No hard-coded user-facing strings.
8. **Accessibility is a requirement**, not a polish step.

## 4. Phase 1 stack (decided)

| Concern | Choice | Why |
|---|---|---|
| Build | Vite + React + TypeScript (strict) | Fast, static deploy |
| Routing | React Router | Step-per-URL for the report flow |
| Styling | Tailwind CSS v4 + CSS variables (`tokens.css`) | Tokens from `design.md` live in one place |
| Server state | TanStack Query | Same hooks work when the real API arrives |
| UI state | Zustand (small, local) | Role switcher, draft report |
| Forms | React Hook Form + Zod | Shared validation schemas |
| Map | MapLibre GL JS + OpenFreeMap tiles (OSM data, attribution shown) | No API key, styleable |
| Animation | Motion (framer-motion) | Respect reduced motion |
| i18n | i18next, `en` and `bn` | Bangla digits and dates via `Intl` |
| Icons | Lucide | |
| Fonts | Bricolage Grotesque, Figtree, Anek Bangla (self-hosted) | See `design.md` |
| Mock API | MSW + localStorage persistence | Real contract, swappable |
| Tests | Vitest (logic), Playwright (one happy-path e2e) | Priority and duplicate logic must be tested |
| Deploy | Vercel or Netlify (static) | Public demo link |

If you want to swap a choice, say why in a short note at the bottom of this file.

## 5. Repo and folder structure

One GitHub repo (the hackathon needs a single repo link), with frontend and backend in separate folders.

```
aquaguard/
├─ AGENTS.md            instructions for AI coding agents
├─ README.md            what is real, what is mocked, setup, demo link
├─ docs/                Products.md, design.md, context.md, master report PDF
├─ frontend/            Vite + React + TypeScript   (Phase 1, now)
├─ supabase/            migrations, RLS policies, seed, edge functions (Phase 2, empty for now)
├─ ai/                  image/text inference service (Phase 3, empty for now)
├─ .env.example         placeholder names only, never real secrets
└─ .gitignore
```

Each app has its own `package.json` and README. No root workspace tooling until Phase 2 needs it.

Inside `frontend/`:

```
src/
  app/                 routes, providers, layouts
  features/
    report/            citizen flow: photo, location, details, review
    my-reports/        citizen list + status timeline
    queue/             authority list, filters
    report-detail/     evidence, AI suggestion, gauge, duplicates, actions
    hotspots/          density map (P2)
  components/
    glass/             Glass1, Glass2, Glass3 primitives
    gauge/             water-level gauge
    map/               map wrapper, pins, clusters
    ui/                buttons, inputs, pills, sheets
  lib/
    priority.ts        pure scoring function + tests
    duplicates.ts      haversine + radius/time matching + tests
    status.ts          allowed status transitions
    geo.ts, image.ts   distance helpers, client-side compression
  mocks/               MSW handlers, seed data (Sample data)
  i18n/                en.json, bn.json
  styles/              tokens.css, base.css
```

Keep scoring and duplicate logic as **pure functions with unit tests**. In Phase 2 the backend re-implements the same rules and the tests become the shared spec.

## 6. Domain model (shared contract with the future backend)

```ts
type Role = 'citizen' | 'operator' | 'admin';

type IssueCategory =
  | 'clear'            // no visible issue
  | 'clogged_drain'
  | 'standing_water'
  | 'waste_near_drain'
  | 'other';

type Status =
  | 'submitted' | 'under_review' | 'verified'
  | 'assigned'  | 'in_progress'  | 'resolved'
  | 'rejected'  | 'duplicate';   // rejected, duplicate need a reason

interface Report {
  id: string;
  createdAt: string;               // ISO
  citizenId: string;               // never exposed on public views
  photoUrl: string;
  description: string;
  language: 'en' | 'bn';
  location: { lat: number; lng: number; source: 'gps' | 'manual'; accuracyM?: number };
  citizenCategory: IssueCategory;  // what the citizen chose
  aiSuggestion?: { category: IssueCategory; confidence: number; modelVersion: string; mocked: boolean };
  finalCategory: IssueCategory;    // after operator review
  status: Status;
  priority: PriorityResult;
  duplicateOf?: string;
  duplicateCandidates: { reportId: string; distanceM: number; hoursApart: number; reason: string }[];
  isSample: boolean;
}

interface PriorityResult {
  score: number;                   // 0-100
  band: 'low' | 'medium' | 'high'; // 0-34, 35-64, 65-100
  factors: { key: 'severity' | 'recurrence' | 'exposure' | 'category' | 'evidence';
             points: number; max: number; reason: string }[];
  override?: { band: 'low' | 'medium' | 'high'; reason: string; byRole: Role; at: string };
}

interface StatusEvent {
  reportId: string;
  from: Status | null;
  to: Status;
  byRole: Role;
  note?: string;                   // required for resolved, rejected, duplicate
  afterPhotoUrl?: string;
  at: string;
}
```

Allowed transitions (enforce in `lib/status.ts`):
`submitted → under_review → verified → assigned → in_progress → resolved`; any non-final state may go to `rejected` or `duplicate` with a reason.

## 7. Business rules (single source: `Products.md`)

- Priority weights: severity 30, recurrence 20, exposure 20, category 15, evidence 15.
- Bands: Low 0–34, Medium 35–64, High 65–100.
- Duplicate candidates: default 75 m and 72 h, configurable constants in `lib/duplicates.ts`.
- Exposure points only count if the exposure data is marked verified.
- Evidence quality raises confidence, not severity.

## 8. Phase 1 screens

**Citizen:** Home (map + nearby + Report button) · Report flow (Photo → Location → Details → Review) · Sent confirmation · My reports · Report detail with timeline.
**Authority:** Role switcher (demo, labelled) · Queue + map · Report detail panel · Hotspots (P2).
**Shared:** Language switch, Sample data pill, empty/loading/error states.

## 9. Sample data guidance

- 25–40 seeded reports across Dhaka areas (Mirpur, Mohammadpur, Dhanmondi, Tejgaon, Jatrabari, Motijheel), coordinates approximate, all `isSample: true`.
- Include on purpose: one clear duplicate pair, one high-priority report near a school, one resolved report with note, one low-confidence AI case, a few Bangla descriptions.
- Photos: self-shot or properly licensed only. Never scrape.
- Mock AI is a deterministic lookup by category with a believable confidence and `mocked: true`.

## 10. Phase 1 definition of done

- [ ] Citizen can create a report end to end on a phone-size screen, location by GPS or manual pin
- [ ] Report appears in the authority queue and on the map with correct location
- [ ] Operator can open it, see the priority score with factors, see AI suggestion (labelled mocked), see duplicates
- [ ] Operator changes status; citizen's "My reports" timeline updates
- [ ] `Resolved`, `Rejected`, `Duplicate` demand a note
- [ ] Priority override requires a reason and is shown in the timeline
- [ ] English and Bangla complete for every screen
- [ ] All five states (loading, empty, error, partial, success) exist for every list and form
- [ ] Keyboard and screen-reader pass on the report flow and the queue
- [ ] Lighthouse: citizen flow Perf ≥ 85, A11y ≥ 95
- [ ] Unit tests for `priority.ts`, `duplicates.ts`, `status.ts`
- [ ] Deployed at a public URL; Sample data pill visible
- [ ] README draft lists what is real, what is mocked

## 11. Handoff to Phase 2

Keep ready for the backend:
- API contract = the TypeScript types above plus MSW handlers (`GET/POST /reports`, `PATCH /reports/:id/status`, `PATCH /reports/:id/priority`, `GET /reports/:id/events`). Rename nothing later.
- Auth in Phase 1 is a role switcher. Phase 2 replaces it with real auth and server-side role checks.
- Images: Phase 1 uses object URLs / data URLs. Phase 2 uses object storage with signed URLs; DB stores only references.
- Audit log: every status or priority change is already modeled as a `StatusEvent`.

## 12. Guidance for AI coding assistants

- Read `Products.md` and `design.md` before generating UI.
- Use tokens from `tokens.css`. Do not introduce new colors, radii or shadows ad hoc.
- Use the `Glass1/2/3` primitives. Do not write raw `backdrop-filter` in feature code.
- No placeholder text like "Lorem ipsum" or "John Doe". Use sample content from `mocks/`.
- No user-facing strings in components. Add keys to `en.json` and `bn.json` together.
- Every new component ships with its loading, empty and error states.
- Do not add libraries without a reason noted in this file.
- Do not claim a feature is complete in UI copy or README unless it is. Use the truth labels.
- Prefer small pure functions with tests for any rule that appears in `Products.md`.

## 13. Open questions (fill before final submission)

- Which features are actually implemented and deployed today?
- First target municipal user and the exact workflow they would adopt?
- What personal data is collected, who sees it, how is it protected?
- What evidence do we have that the problem and workflow matter to intended users?
- Who annotates the local image set in Phase 3, and under what consent?

## 14. Decision log

| Date | Decision | Reason |
|---|---|---|
| 2026-11-29 | Build phase by phase, frontend first | Show a working report-to-resolution workflow early |
| 2026-11-29 | Water-color, tranquil, glass UI with a water-level gauge as the signature element | See `design.md` |
| 2026-12-05 | Light and dark themes both in Phase 1, soft light-blue palette | Tokens in `tokens.css` |
| 2026-12-05 | Phase 2 backend = Supabase (Postgres + PostGIS, Auth, Storage, RLS) | Geospatial queries, auth, image storage and role rules in one managed service; fits a solo engineer |

### Phase 2 plan on Supabase (Proposed)

- **Tables:** `profiles` (role), `reports`, `status_events` (insert-only audit log), `priority_overrides`, `categories`, `service_areas`.
- **PostGIS:** `reports.location geography(Point)`; duplicate candidates via `ST_DWithin` within radius and time window.
- **Auth + roles:** Supabase Auth; role in `profiles`; Row Level Security so citizens read only their own reports and operators read the queue.
- **Privacy:** citizen contact details live in `profiles`, never in the public/map view. Expose a view with approximate coordinates and no personal fields.
- **Status rules on the server:** allowed transitions and required notes enforced in a Postgres function or trigger, not only in the UI. Every change writes a `status_events` row.
- **Priority score:** same rules as `lib/priority.ts`, run server-side (DB function or Edge Function) so the client can't tamper with it.
- **Storage:** private bucket, signed URLs, size and type limits, DB stores only the path.
- **Realtime:** optional, for live queue and citizen status updates.
- **AI (Phase 3):** model runs as a separate small service (e.g. FastAPI) called from an Edge Function; Supabase stores prediction, confidence, model version.
- **Phase 1 → 2 swap:** replace the MSW-backed API client with `supabase-js`. Components and query hooks stay unchanged.