# AGENTS.md — AquaGuard

Instructions for AI coding agents (Claude Code, Cursor, Copilot, Codex, etc.). Read this file fully before changing anything.

## What this project is

AquaGuard: citizen-driven urban drainage reporting and maintenance-prioritization platform (hackathon, SDG 11). Citizens report with photo + location, authority staff triage and resolve, citizens track status.

Read these before generating code or UI:

1. `docs/context.md`: scope, stack, domain model, phase plan, definition of done
2. `docs/Products.md`: product rules (priority score, duplicates, statuses, truth labels)
3. `docs/design.md`: visual system, UX craft rules, microcopy, anti-patterns
4. `frontend/src/styles/tokens.css`: the only source of colors, radii, shadows, glass, type, motion

If two files disagree: `Products.md` wins on behavior, `tokens.css` wins on exact visual values, `context.md` wins on process.

## Current phase

**Phase 1: frontend only, mock API.** Do not create backend code, real auth, real AI inference or a database. If a task needs them, stop and say it belongs to a later phase.

| Phase | Scope |
|---|---|
| 1 (now) | `frontend/` with MSW mock API + localStorage, deployed |
| 2 | `supabase/`: Postgres + PostGIS, Auth, Storage, RLS, audit log |
| 3 | AI services |
| 4 | Validation, README, deck, video |

## Repo layout

```
/
├─ AGENTS.md
├─ README.md
├─ docs/            Products.md, design.md, context.md, master report PDF
├─ frontend/        Vite + React + TypeScript (Phase 1)
│  └─ src/          app/ features/ components/ lib/ mocks/ i18n/ styles/
├─ supabase/        Phase 2: migrations, RLS, seed, edge functions (leave empty now)
└─ ai/              Phase 3 (leave empty now)
```

Work inside `frontend/` unless told otherwise.

## Commands (run from `frontend/`)

```
npm install
npm run dev        # local dev server
npm run lint       # must pass
npm run typecheck  # must pass (strict TS)
npm run test       # Vitest: priority, duplicates, status logic
npm run build      # must pass before any "done"
```

If a script is missing, add it. Don't claim a check passed without running it.

## Hard rules (never break)

1. **Truth labels.** Use Proposed / Prototype / Validated / Future work. Never write UI copy, README text or comments that claim something works when it is mocked.
2. **No fabricated claims.** No invented accuracy, user counts, partners, or outcomes.
3. **Sample data is labelled.** Seeded reports have `isSample: true` and the UI shows the persistent `Sample data` pill. Mocked AI results show `Mocked`.
4. **AI assists, humans decide.** Only staff set `resolved`. Duplicates are flagged for human review, never auto-removed. `rejected`, `duplicate`, `resolved` require a note.
5. **Say "priority score".** Never "flood risk prediction". Always render the factor breakdown.
6. **Privacy.** No phone, email or personal details on any public map or public view. Ask before using geolocation, always provide manual pin.
7. **Bilingual.** No hard-coded user-facing strings. Add keys to `i18n/en.json` and `i18n/bn.json` together. Bangla copy is natural, not literal.
8. **Accessible.** Keyboard operable, visible focus, labels on inputs, color never the only signal, map has a list alternative, reduced motion and reduced transparency respected.

## Code conventions

- TypeScript strict. No `any` without a comment explaining why.
- Domain types live in one place (`src/lib/types.ts`) and match `docs/context.md` section 6. Don't rename fields.
- Business rules are **pure functions with tests**: `lib/priority.ts`, `lib/duplicates.ts`, `lib/status.ts`. Constants (weights, radius 75 m, window 72 h, band cutoffs) are named exports, not magic numbers.
- Data access goes through TanStack Query hooks that call the API client. The client talks to MSW now and the real backend later. Components never read localStorage directly.
- Forms: React Hook Form + Zod. Validate on blur, plain-language messages, focus first error on submit.
- Images: compress client-side before upload (about 1600px max, JPEG quality ~0.8), enforce type and size limits.
- Small components, one job each. Feature code lives under `features/<name>/`; shared pieces under `components/`.
- Don't add dependencies without a one-line reason in `docs/context.md` (decision log).
- Comments explain *why*, not *what*.

## UI conventions

- Use tokens only: `var(--ink)`, `var(--lagoon)`, `var(--radius-card)`, etc. Don't introduce new hex values, radii or shadows in components.
- Use `.glass-1/2/3` or the `Glass1/2/3` components. No raw `backdrop-filter` in feature code. Max 3 stacked glass layers per screen.
- Both themes must work. Test every screen in light and dark. Never hard-code `#fff` or `#000`.
- Radius follows hierarchy (sheet 28, card 18, control 12, pill, droplet). Don't give everything one radius.
- Every list and form ships with loading (skeleton), empty, error, partial and success states.
- Motion explains a change: ripple on submit, timeline node fill on status change, one settle on first load. No fade-up on every section, no hover-lift on every card.
- Microcopy follows `docs/design.md` section 9. Sentence case, active verbs, errors say how to fix.
- Real sample content (Dhaka places, plausible Bangla and English report text). Never "Lorem ipsum", "John Doe", or round fake stats.

## Anti-patterns to reject

Purple-blue gradient heroes, glow orbs, identical card grids, the same grey shadow everywhere, ALL-CAPS eyebrows, numbered markers on non-sequences, gradient text, one highlighted word in a headline, emoji as production icons, stock illustrations, default component-library look with only the primary color changed.

## Before you say "done"

- [ ] `lint`, `typecheck`, `test`, `build` all pass (you ran them)
- [ ] Light and dark checked
- [ ] English and Bangla both complete for the screens you touched
- [ ] Loading, empty, error, partial, success states exist
- [ ] Keyboard path works; focus visible
- [ ] No new colors, radii or strings outside tokens and i18n
- [ ] Anything mocked is labelled as mocked
- [ ] `docs/context.md` status or decision log updated if scope or stack changed

## When unsure

Ask, or choose the simpler option and note the assumption in your reply. Don't expand scope into later phases. Don't silently change business rules; they come from `docs/Products.md`.