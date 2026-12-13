# UI/UX profile: BlueSkyz Labs website

This file is the project layer of SGPS UI/UX (skill `ui-ux`, the craft layer of `SGPS:Experience FULL`). It wins over the shared core on taste, voice, motion and DNA; it may raise a floor, never lower one. It is an index: point to existing records rather than restating them.

- **Direction owner:** the Owner
- **Points to:** architecture/sgps-model.json, src/styles/c4-quiet-authority.css, src/lib/icon-registry.ts, DESIGN.md, docs/editorial/PUBLIC_CONTENT_STANDARD.md, docs/editorial/JOURNAL_PRESS_STANDARD.md

## 1. Audience and floors

- Who uses it, in what situation, on what devices: Prospective customers, partners and press in Vietnam and abroad; browse on phone or desktop, anonymous, no login.
- Floors (only where stricter than GUX defaults; never lower): WCAG 2.2 AA in light and dark; static/no-JS and reduced-motion states meet the same content and action contract; no invented fact, screenshot, quote or number on any page.

## 2. DNA and voice

- The product in one sentence, in its own words: "Static-first. Product-led. Cinematic at the moments that matter. Evidence-rich underneath."
- Words we use / words we never use: follow `docs/editorial/PUBLIC_CONTENT_STANDARD.md` and `docs/editorial/JOURNAL_PRESS_STANDARD.md`.
- Languages and how each is written: Vietnamese (`/vi`) and English (`/en`), same content on both paths.

## 3. Look

- Brand Kit v5 decision and token file: masters in `brand/blueskyz-brand-kit-v5/`; tokens in `src/styles/global.css`.
- Type: see `DESIGN.md`; emphasis: _italic only_ on display type.
- Icon set: house registry `src/lib/icon-registry.ts` (stroke 1.5, round caps, `currentColor`).
- Imagery: real product screens or owned art; any generated imagery requires Owner approval; no stock photos.

## 4. Motion character

- Respects `prefers-reduced-motion`; static / no-JS pages and reduced-motion mode must still satisfy the content and action contract.

## 5. Deliberate exceptions (Reflex findings and tells only; Floor findings cannot be listed here)

| Rule or checker id | Where | Why |
| ------------------ | ----- | --- |
| none yet           | -     | -   |

## 6. Surfaces and parity

- Surfaces: web only; parity gate: none; screen records: `docs/experience/ui-changes/`

## 7. Direction exploration (skill `ui-ux` step 0a, `references/direction-exploration.md`)

- Size scale: size tokens 12 / 14 / 16 / 18 / 20 / 24 / 32 / 44 / 64 px; controls min-height 44 px.
- `may_leave_brand`: no. The quiet-authority product house (Ink / Porcelain / Cobalt, `src/styles/c4-quiet-authority.css`) is locked; a direction that replaces it is a separate Owner proposal.
- Journeys every direction must keep: understand what BlueSkyz Labs makes from the home page; navigate from home to a product page and onward to the product’s own site; locate security, privacy and support pages; reach the contact page; read a journal article; toggle VI/EN on the same page; a missing public registry should soft-land on About/Security, never a dead-end.
- Objects that fit this audience (suggestions, not a rule): publisher’s catalogue, maker’s workshop ledger, museum exhibit label, printed annual dossier.
- Sample data that must appear: a long Vietnamese product name such as “YENLUME - quản lý nhà cho thuê”, a product with no public screenshot (honest empty state), a long journal title, dates formatted per locale (13/12/2026 in VI, 13 December 2026 in EN).
