# AquaGuard

Citizen-driven urban drainage reporting and maintenance-prioritization platform (SDG 11).

## Current status (Phase 1 — Prototype)

| Capability | Status | Notes |
|---|---|---|
| Citizen report flow (Photo, Location, Details, Review) | **Prototype** | Client-side image compression, GPS + manual pin, localStorage draft autosave |
| Citizen "My reports" & status timeline | **Prototype** | Updates when authority role changes status |
| Authority queue, split map & filters | **Prototype** | Keyboard navigable, bilingual EN/BN, light/dark themes |
| Explainable priority score & water-level gauge | **Prototype** | Rule-based 5-factor breakdown (`lib/priority.ts`) with staff override reason |
| Duplicate candidate detection | **Prototype** | 75 m / 72 h matching (`lib/duplicates.ts`), human merge or keep separate |
| Hotspot density layer | **Prototype** | Single-hue clusters with reporting-bias caveat |
| Backend, auth, storage, database | **Proposed** (Phase 2) | Currently mocked via MSW + `localStorage` (`Sample data` pill shown) |
| AI category classification | **Mocked** (Phase 3) | Deterministic lookup labelled `Mocked` in UI |

## Team

**AUST_Fireflies**

- Saobia Islam
- Quazi Zarin SUbah
- Prionty Saha
- Nishat Tasnim

## AI Credits

We acknowledge the AI tools used in the development of this project: **Gemini**, **Claude**, **ChatGPT**, and **GitHub Copilot**.

## Local development

```bash
cd frontend
npm install
npm run dev
```

## Verification commands

```bash
cd frontend
npm run lint
npm run typecheck
npm run test
npm run build
```

## Deploying to Vercel (Phase 1)

1. Import this repository in Vercel and set **Root Directory** to `frontend`.
2. Build Command: `npm run build` · Output Directory: `dist`.
3. Add the following Environment Variables in Vercel:
   - `VITE_USE_MOCK_API=true`
   - `VITE_APP_PHASE=1`
   - `VITE_APP_ENV=production`
