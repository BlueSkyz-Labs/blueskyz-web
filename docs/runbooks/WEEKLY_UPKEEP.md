# Weekly upkeep

Run from the schedule the project already has (the Monday retro in `.claude/OPERATING_RULES.md` O6, or the Golden Path wake-up), when `sgps_golden_path.py next` has nothing an agent may do. Do not open a new schedule for it. Each run measures, picks the **one** item furthest from its target, finishes it in one pull request and shows the number before and after. Everything on target: record the numbers and stop.

| Item                   | Measure                                                                                                | Target                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Dead code              | `npx --yes knip@5 --production --reporter compact`, `src/` only (Astro pages are entry points)         | 0 unused files; a result is a lead, check dynamic use before deleting                                |
| Broken way on          | `pnpm build && pnpm check:static-links`, then `probe` on every page of one language (all four in turn) | 0 blocking on 116 pages (measured 25 Dec 2026)                                                       |
| Break the app          | `node scripts/verify-app.mjs up`, then `monkey --seed <three new numbers>` from `/vi/` and `/en/`      | 0 blocking; a real bug gets a failing test first                                                     |
| Flaky tests            | tests that went red and then green on the same commit this week                                        | 0 without a cause; fix the cause, never raise a timeout or skip                                      |
| Gate time              | wall time of `Source Assurance` on the last ten merged pull requests                                   | not above last week; the slowest shard first, no step removed                                        |
| Code sent to the phone | `pnpm check:client-budget`                                                                             | inside the budget and not above last week                                                            |
| Rules and docs         | `AGENTS.md`, `PRODUCT.md`, project state against the code                                              | no false sentence, no two rules that disagree, no rule that only teaches what the model already does |
| Once too hard          | one entry of the list below                                                                            | try again with the current model, then remove it from the list                                       |

Limits: no money, auth, migration, gate or public-copy change; report it instead. Never lower coverage or a threshold to reach a target.

## To try again

- Playwright 1.66 together with the digest-pinned CI container (`docs/current-work.json`, 22 Dec 2026).
