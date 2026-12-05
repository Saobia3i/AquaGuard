# AquaGuard — Design Guide

Direction: **watercolor-tranquil, liquid-glass surfaces, built for Dhaka.**
Goal: it should feel designed for drains, rain and a city's residents, not generated from a template.

---

## 1. Concept

Water is the subject, so water is the logic. Not decoration.

- **Calm by default.** A reporting tool used during stressful rain. The UI lowers anxiety: soft light, slow settling motion, no alarm-red everywhere.
- **Water level = priority.** The memorable element of the whole product is the **level gauge**: a glass vessel that fills to the priority score. Everything else stays quiet so this lands.
- **Glass over a living map.** Panels float above the map like water surface over a street. Content stays readable because glass is frosted, not clear.
- **Two moods, one system.** Citizen side is airy and mobile-first. Authority side is denser and desktop-first, same tokens.

Spend boldness in one place: the gauge and the report-submitted ripple. Cut the rest.

---

## 2. Color tokens

Base palette (watercolor wash, desaturated, never neon):

| Token | Name | Hex | Use |
|---|---|---|---|
Values are **light / dark**. `frontend/src/styles/tokens.css` is the source of truth; if a hex here differs from it, the CSS wins.

| Token | Name | Hex | Use |
|---|---|---|---|
| `--ink` | Deep Tide | `#12334A` / `#E4F0F8` | Text, icons |
| `--ink-soft` | Slate Rain | `#476579` / `#9DB6C6` | Secondary text (≥ 4.5:1 on glass) |
| `--lagoon` | Lagoon | `#2A77AB` / `#6DB6E6` | Primary actions, links, focus |
| `--shallows` | Shallows | `#9CCBEA` / `#3E86B3` | Highlights, selected state, map accents |
| `--bg-base` | Mist | `#EAF3FB` / `#0B1A26` | Page background base |
| `--foam` | Foam | `#F8FBFE` / `#162B3B` | Highest-elevation surfaces |

Semantic (priority and status only, don't reuse for decoration):

| Token | Hex | Meaning |
|---|---|---|
| `--low` | `#3F8F7B` / `#6CCBB0` seagrass | Low priority, Resolved |
| `--medium` | `#C9923A` / `#E5B964` sand | Medium priority, Under Review |
| `--high` | `#C4533F` / `#F08C78` clay-coral | High priority, Rejected |
| `--assigned` | `#4E73BE` / `#8FAEF0` dusk blue | Assigned, In Progress |

Each has `-bg` (tinted fill) and `-text` (readable on that fill) variants in `tokens.css` for pills.

Never rely on color alone. Every priority and status also gets a text label and an icon shape.

**Background:** layered, soft watercolor washes. Mist base, two or three large blurred blobs (Shallows, a pale seafoam `#CFEBE4`, a faint lilac-blue `#D8E3F5`) at 40–55% opacity, slow drift (60s+). Add a 2–3% paper-grain noise overlay (SVG feTurbulence, tiny PNG tile) so washes feel painted, not gradient-generated.

**Light and dark mode (both in Phase 1):** light is soft sky-blue mist; dark is deep navy `#0B1A26` with glass at 10–18% white borders and the semantic hues lightened for contrast. The theme follows the system and can be toggled manually (`data-theme="light|dark"` on `<html>`, choice saved in localStorage). Every screen is checked in both modes. Never hard-code `#fff` or `#000`.

---

## 3. Glass (liquid morphism) rules

Three elevation levels only. More = mush.

| Level | Use | Fill | Blur | Border | Shadow |
|---|---|---|---|---|---|
| `glass-1` | Cards on page, list rows | `rgba(255,255,255,.55)` | 16px | 1px `rgba(255,255,255,.7)` | `0 6px 24px rgba(14,52,65,.08)` |
| `glass-2` | Sheets, panels over the map | `rgba(255,255,255,.68)` | 24px | 1px `rgba(255,255,255,.8)` | `0 12px 40px rgba(14,52,65,.12)` |
| `glass-3` | Modals, dock, popovers | `rgba(247,252,252,.82)` | 32px | 1px `rgba(255,255,255,.9)` | `0 20px 60px rgba(14,52,65,.16)` |

Shadows are tinted with `--ink`, never neutral grey.

Details that make it read as liquid, not frosted rectangle:
- **Inner highlight:** `inset 0 1px 0 rgba(255,255,255,.9)` plus a faint `inset 0 -1px 0 rgba(30,122,140,.08)` bottom edge.
- **Specular sweep:** a very low-opacity diagonal highlight on `glass-2/3` corners, static. No shimmer loop.
- **Refraction:** SVG `feTurbulence + feDisplacementMap` via `backdrop-filter: url(#liquid)` on **two elements only**: the floating dock and the Report droplet button. Chromium-only, so progressive enhancement. Everything else uses plain blur.

Hard rules:
- Body text sits on glass with ≥ 4.5:1 contrast against the *worst* background behind it. Test over the busiest part of the map.
- Max 3 stacked blurred layers on screen at once (performance on mid-range Android).
- Fallbacks: no `backdrop-filter` support, or `prefers-reduced-transparency` → solid `--foam` at 94% opacity, same borders.
- Glass is for containers. Inputs and text areas are **solid-ish** (`rgba(255,255,255,.85)`) so typing stays legible.

---

## 4. Shape

No single radius for everything. Radius follows hierarchy:

| Element | Radius |
|---|---|
| Sheets, large panels | 28px |
| Cards, inputs | 18px |
| Buttons, chips | 12px |
| Pills (status, priority) | 999px |
| Report droplet button | asymmetric `50% 50% 50% 14%` (a drop, rotated so the point sits bottom-left) |
| Map pins | drop shape, same family as the button |

Pill and droplet shapes are the only "organic" forms. Keep the rest geometric and calm.

---

## 5. Typography

Bangla is first-class, not an afterthought. Mixed Bangla/English lines must look like one voice.

| Role | Latin | Bangla |
|---|---|---|
| Display / headings | **Bricolage Grotesque** (600, optical size on) | **Anek Bangla** (600) |
| Body / UI | **Figtree** (400/500/600) | **Anek Bangla** (400/500) |
| Numbers (scores, times) | Figtree with `tabular-nums` | Anek Bangla, offer ASCII or Bangla digits |

Scale (≈1.25): `12 / 14 / 16 / 18 / 22 / 28 / 40`. Body is **16px**, never smaller on mobile inputs (prevents iOS zoom).

- Line length ≤ 70ch.
- Line-height: Latin 1.5, **Bangla 1.7** (matras and ref need room).
- Sentence case everywhere. No all-caps labels, no tracked-out eyebrows.
- Headlines are plain. Don't highlight one word with a different color or italic.
- Letter-spacing: `-0.01em` on display only. Bangla: never adjust letter-spacing.

---

## 6. Layout

### Citizen (mobile-first, 360–430px)

```
┌───────────────────────┐
│ ≈ AquaGuard      EN|বাং │  top: logo, language switch
│                       │
│   [ live map ]        │  map fills the screen
│     📍  📍            │  nearby reports as drops
│          📍           │
│                       │
│ ┌───────────────────┐ │  glass-2 bottom sheet:
│ │ Near you · 3 open │ │  nearby reports, swipe up
│ └───────────────────┘ │
│        ( 💧 Report )   │  droplet button, thumb zone
└───────────────────────┘
```

Report flow is a real sequence, so steps are allowed:
**Photo → Location → Details → Review**. One decision per screen, progress shown as a water line filling across the top.

### Authority (desktop, ≥ 1280px)

```
┌────────┬───────────────────────────────┬──────────────┐
│  dock  │  Queue (filters on top)       │  Report      │
│        │  ┌─ row ─ row ─ row ─┐        │  detail      │
│  Queue │  │                   │        │  photo       │
│  Map   │  └───────────────────┘        │  AI suggest  │
│  Hot-  │       [ map, split view ]     │  gauge       │
│  spots │                               │  duplicates  │
│        │                               │  actions     │
└────────┴───────────────────────────────┴──────────────┘
```

- Alignment: left-aligned text everywhere. Center only for empty states and the submitted confirmation.
- The queue is a dense **table-like list**, not a wall of identical cards. Rows differ in weight by priority.
- Detail panel order is fixed: evidence (photo + map) → what AI suggests → priority and reasons → duplicates → actions. Operators learn the order once.
- Spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48`. Sections get 48, groups get 24, related items 8–12.

---

## 7. Signature components

### Water-level gauge (the memorable one)
- Glass vessel, rounded rectangle, score 0–100 fills from the bottom.
- Fill color uses the band hue, surface has a gentle 6s wave on load only (then still).
- Next to it, the five factors as plain rows: factor name, points earned of max, one-line reason. This is the "explainable" requirement made visible.
- Marker lines at 35 and 65 for band thresholds.
- Override action sits right under: "Change priority" → requires a reason.

### Status timeline
Vertical line, drops as nodes. Each node: status, who changed it (role, not name), time, note. Completed nodes are filled, the current node has a soft ring. Resolved shows the note and after-photo.

### AI suggestion block
Always labelled. Shows: suggested category, confidence as text + bar, model version, and **"Not right? Correct it"**. In Phase 1 it carries a visible `Mocked` tag. Low confidence (< 60%) switches the copy to "Not sure. Please check the category."

### Duplicate warning
Inline, not a modal: "2 reports within 75 m in the last 3 days." Expandable to show why they matched (distance, category, time) and two buttons: **Merge** / **Keep separate**.

### Report droplet button
The one place with refraction. Slight idle float (2px, 5s), disabled under reduced motion.

### Map
- MapLibre with a calm, low-saturation style (water in Shallows, roads in pale grey-teal). Labels in Figtree/Anek Bangla where tiles allow.
- Pins are drops colored by priority band, with a shape or icon difference too (accessibility).
- Clusters at low zoom are soft circles with a count. No heatmap rainbow; hotspots use one hue, lagoon, varying opacity.

---

## 8. Motion

Principle: motion explains what changed. It never entertains.

- **One orchestrated moment:** on first load, the washes settle and the gauge fills once.
- **Responds to action:** report submitted → a single ripple expands from the submit button and the sheet resolves into a confirmation. Status changed → the timeline node fills.
- Durations: 150ms micro, 250ms standard, 450ms for the ripple. Easing: `cubic-bezier(.2,.7,.2,1)`.
- No fade-up on every section. No hover-lift on every card. No looping shimmer.
- Honor `prefers-reduced-motion`: replace movement with instant state change or a simple opacity fade.

---

## 9. Microcopy (the thing that makes it feel human)

Voice: plain, calm, specific, from the resident's point of view. Active verbs. One name per action across the whole flow.

| Place | Say | Not |
|---|---|---|
| Primary action | Report a problem | Submit |
| Save step | Continue | Next >> |
| Final submit | Send report | Submit complaint |
| Success | Report sent. We'll show updates here. | Success! |
| Empty "My reports" | You haven't reported anything yet. Spot a blocked drain or standing water? Report it. | No data |
| No location | We couldn't find your location. Drop a pin on the map instead. | Error 403 |
| Photo too big | That photo is over 8 MB. Try a smaller one or take a new photo. | Invalid file |
| AI unsure | Not sure about this one. Please check the category. | Low confidence |
| Duplicate | Looks similar to a report 40 m away. | Duplicate detected |
| Resolved | Resolved by city staff on 12 Dec. Here's what they noted. | Ticket closed |

Rules: errors never apologize and always say how to fix. Citizen-facing words avoid "ticket", "triage", "payload". Every string exists in **English and Bangla**; Bangla is written by a person, not machine-translated word for word.

---

## 10. UX craft (the "not vibe coded" checklist)

Every screen is complete only when it has:

1. **Loading** state (skeleton in the final layout's shape, no spinners over empty space)
2. **Empty** state (says what to do next)
3. **Error** state (what happened, how to fix)
4. **Partial** state (e.g. report with no photo, location with low accuracy)
5. **Success** state

Interaction details that signal craft:
- Photo is **compressed client-side** (max ~1600px, JPEG q≈0.8) before upload. Bangladesh mobile data is not free.
- Location: ask permission **with a reason first** ("We use your location to place the pin"), always offer manual pin, show accuracy radius when GPS is used.
- Map pin can be dragged, with a clear "pin placed here" confirmation.
- Draft autosave on the report flow (localStorage). Closing the tab doesn't lose a photo.
- Back button works inside the multi-step flow. URL reflects the step.
- Form validation on blur, plain-language messages next to the field, focus moves to the first error on submit.
- Touch targets ≥ 44×44px. Primary actions inside the thumb zone on mobile.
- Keyboard: visible focus ring (2px Lagoon + 2px offset), logical tab order, `Esc` closes sheets, queue navigable with arrow keys.
- Screen-reader: map has a list alternative; status and priority are text, not color; live region announces status changes.
- Dates relative for recent ("2 hours ago"), absolute on hover/long-press; Bangla date and digits when Bangla is selected.
- Sample data is always flagged with a small persistent **Sample data** pill in the app chrome.

---

## 11. Anti-patterns (reject in review)

- Purple-to-blue gradient hero, glow orbs, neon-cyan accents
- Identical rounded cards in a 3-column grid for everything
- Same grey `rgba(0,0,0,.1)` shadow under every element
- ALL-CAPS tracked eyebrow above every heading; `01 / 02 / 03` markers on non-sequences
- Gradient text; one word colored in a headline
- Glass on glass on glass (more than 3 layers)
- Fade-up on every section; hover-lift on every card
- Lorem ipsum, "John Doe", `example@email.com`, round fake stats (10,000+ users)
- Emoji as icons in production UI (the sketches above use them only as placeholders)
- Stock-illustration people holding phones
- Default component-library look with only the primary color swapped

Use real sample content: Dhaka place names (Mirpur, Mohammadpur, Jatrabari, Dhanmondi, Tejgaon), plausible report text in Bangla and English, believable timestamps. All flagged as sample.

---

## 12. Icons and imagery

- Icons: Lucide, 1.5px stroke, 20px default. Custom drop-shaped pin and the gauge are the only bespoke assets.
- Photos in the UI are user evidence. Show them with their location and time. Sample photos must be properly licensed or self-shot; credit them.
- Deck cover image (later): one properly sourced waterlogging or drainage photo, credited.

---

## 13. Tech for Phase 1 (design-relevant)

- CSS variables for every token above in one `tokens.css`. Tailwind v4 reads them via `@theme`.
- `components/glass/` holds `Glass1/2/3` primitives so blur and fallbacks live in one place.
- Fonts self-hosted (`@fontsource-variable`) with `font-display: swap`; Bangla subset included.
- Test on a real mid-range Android phone, on Slow 4G throttling, in sunlight-ish brightness. Contrast problems show up there first.
- Lighthouse targets for the citizen flow: Performance ≥ 85, Accessibility ≥ 95.

---

## 14. Design review before merging a screen

- [ ] Does it follow the 3 glass levels and nothing else?
- [ ] Is text readable over the busiest background behind it?
- [ ] Are all five states built?
- [ ] Bangla version checked, line breaks and line-height fine?
- [ ] Any color used as the only signal?
- [ ] Reduced-motion and reduced-transparency tested?
- [ ] Any string in the anti-pattern list?
- [ ] Is there exactly one memorable thing on this screen, and is everything else quiet?
