# Agent guide: BlueSkyz Labs website (blueskyz-web)

Every session loads this file, so it stays short. Full text, word for word as before: [AGENT_RULES_DETAIL](docs/governance/AGENT_RULES_DETAIL.md). Read the section your task touches; it binds as before. If the two differ, this file wins. Audience: every agent, any vendor.

The site is the public front door of BlueSkyz Labs ([PRODUCT.md](PRODUCT.md), one page). A merge to `main` uploads a version; it is live only after `versions deploy`, so read `/version.json` before you say a change is live. Talk to the Owner in simple Vietnamese, times in GMT+7; code, commits and docs stay in English.

## Start

1. Refresh `main`, open pull requests and [current-work.json](docs/current-work.json): it is the only list of active work. A SHA or an "active" word in a plan is a handoff note, not permission to ignore newer repository truth.
2. Read what the task needs, not more:

| Task                                   | Read                                                                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Any page or component                  | `PRODUCT.md`, `DESIGN.md`, experience contract `docs/superpowers/specs/2026-09-03-blueskyz-web-v1-c1-1-design.md`, C2 and C3 designs of 2026-09-13 beside it |
| Any public sentence or article         | `docs/editorial/PUBLIC_CONTENT_STANDARD.md`, `docs/editorial/JOURNAL_PRESS_STANDARD.md`                                                                      |
| Plan task card you were given          | that card, and `docs/superpowers/plans/2026-10-02-v9-completion-golive.md` §8 (execution contract)                                                           |
| App download, store badge, seller data | `docs/sgps/2026-10-18-mobile-store-distribution-owner-adoption.md`                                                                                           |
| Architecture                           | `architecture/sgps-model.json` (truth); views are derived, check with `pnpm architecture:views:check`                                                        |
| Decisions                              | `docs/decisions/README.md`                                                                                                                                   |
| Merge flow, visual baselines, lessons  | `.claude/OPERATING_RULES.md`                                                                                                                                 |
| Which model does what                  | `.claude/AGENT_ROUTING.md`                                                                                                                                   |
| Memory of past decisions               | `python3 scripts/sgps_memory.py find <words>`; `add` one when you decide. The repository wins over memory                                                    |

## What this site may say

- Product truth comes first. Never invent a claim, screenshot, photo, email, legal sentence, person, quote, number or research result. A missing fact is recorded as a blocker.
- Presentation may reorder, show or shorten canonical truth; it never creates product, claim, evidence or release truth. Registry and claim files are the only source.
- No self-praise, no unsupported superlative. Vietnamese and English say the same thing. Copy is reviewed by someone who did not write it, then read again on the live site.
- This site takes no payment, signs no app and is no store authority. A download or store link needs the exact approved release, signing identity, checksum and endpoint first.
- No remote AI or model, no new visitor data or measurement, no WebGL experiment without its own decision and the Owner's approval.
- Canonical origin is `https://blueskyzlabs.com`. An empty registry or email leads the visitor to About or Security (`src/lib/act.ts`), never to a dead end.

## How to work

- Customer first: judge the whole visitor journey, say what it loses if something degrades, and bring customer against cost or speed to the Owner. It never outranks security, money safety, privacy or law.
- Static first: the page and its actions work without JavaScript and with reduced motion.
- Take a goal, a number and a proof, not a list of steps. Fix the cause and every sibling of it, not one symptom.
- A change a visitor sees: use skill `verify` (open the real site, try to break it) before the commit and say what you saw.
- Hand work goes through the SGPS harness (`scripts/lane-dispatch.mjs`): free, Go, Mistral, Claude API, then subscription. Never send it secrets, visitor data, public copy, claims or a security or release verdict. The maker never judges its own work. Commits over 30 code lines carry `Drafted-by:` or `No-Go: <category> <reason>`.
- Work to the end without asking, inside approved work. Stop only for an outside gate, a safety block or the Owner's word. Precedence: safety and policy, SGPS, product truth, newest decision or design, active plan, repository contracts, code, convention.

## Gates (always)

- Branch, pull request, green checks on the exact head, merge. Never push to `main`. Unknown, skipped or stale is not PASS.
- Auto-merge is fine, except when the pull request touches `PROTECTED_PATHS` in `scripts/check-merge-policy.mjs`: that needs the Owner's `owner-approved` label. Agents never add it, remove it, ask to bypass it or switch on auto-merge there.
- Never weaken a test, lint, truth gate, dependency audit, security control or accessibility or speed budget to get green.
- GitHub Actions checks source only: read-only token, no Cloudflare secret, no deploy command. Cloudflare Workers Builds builds and uploads.
- Before a push: `pnpm test:architecture && pnpm typecheck && pnpm lint && pnpm format:check && pnpm build && pnpm check:client-budget && pnpm check:static-links`. CI adds Chromium, Firefox, WebKit, mobile and Lighthouse; details in `docs/QA_STRATEGY.md`.
- Automated browser evidence, agent walks and model simulations never stand in for real visitors.
- SGPS is pinned in `sgps.lock.json`. Never follow a moving `main` or repin without an adoption record.
- Security review climbs the ladder SGPS-SMR-1: free pool, Go or Mistral, lead, then the strongest model once at the end.
