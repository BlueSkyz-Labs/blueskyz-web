# SGPS Portable Invocations

Portable SGPS commands are resolver aliases, not free-form acronyms. A harness MUST resolve them from the project's effective SGPS context and MUST NOT guess unresolved meanings.

## Experience / BPXS

- Canonical ID: `sgps.standard.portfolio-experience`
- Primary portable invocation: `SGPS:Experience`
- Canonical full convergence command: `SGPS:Experience FULL`
- Backward-compatible invocation alias: `SGPS:BPXS`
- Document/version shorthand: `BPXS`

`FULL` = `RESOLVE → MEASURE → AUDIT → RED-TEAM → MAP PRODUCT TRUTH → PLAN → IMPLEMENT → VERIFY → CONVERGENCE AUDIT`.

Preserve higher-authority Product Truth, stricter project-local rules, safety/security/privacy/accessibility constraints, and SGPS evidence semantics. `FULL` does not grant new authority for protected/destructive/release actions.

If project context is unresolved, report `SGPS_CONTEXT_NOT_RESOLVED`. If Experience/BPXS is absent from the resolved context, report `SGPS_STANDARD_NOT_RESOLVED: sgps.standard.portfolio-experience`.

### Customer journey, speed and natural flow (CJS 1.0, `SGPS-DEC-2026-055`, application projects)

In an application project `SGPS:Experience FULL` also runs CJS: rules CX-01 web field speed … CX-12 learning loop, CX-13 adaptive screens (every screen class including foldable and dual-screen; device matrix M1–M11, `SGPS-DEC-2026-058`), CX-14 Elite UX (score >= 8.5, chrome <= 25 % of a phone screen, ten-cell audit per train and quarterly, `SGPS-DEC-2026-060`). The project contract is `docs/experience/CX_CONTRACT.json`; `python .sgps/tools/sgps_cx.py doctor --project .` must PASS inside full verification, and a change to a critical route runs `sgps_cx.py check-budget` on the exact head with throttled lab results. Budgets may be stricter than golden, never looser, and are never raised to make a change pass. Media projects are out of scope.

### House brand kit (Owner 2026-11-11, endorsed brand architecture)

`SGPS:Experience FULL` (the Owner also says "adapt SGPS Experience full") includes the house brand kit for every user-visible surface: run the `brand-kit-adoption` skill and attach its `BRAND_KIT_ADOPTION_RECEIPT`. Type system mandatory (Noto Serif Display 300 for display titles only, Inter for interface and body, IBM Plex Mono 400 for figures; self-hosted or bundled with OFL texts, Vietnamese subset); the product keeps its own logo, icon and name and adds "by BlueSkyz Labs" where it names its maker; colour is evaluated by this project and recorded as `ADOPT`, `PARTIAL` or `KEEP_OWN`. "áp brand kit" runs the kit alone.

Canonical prompts, documentation and automation SHOULD use `SGPS:Experience FULL`. `SGPS:BPXS FULL` remains accepted for compatibility and MUST resolve to identical semantics.

## FinOps (application projects)

- Canonical ID: `sgps.harness.app-finops`
- Primary portable invocation: `SGPS:FinOps`
- Canonical full command: `SGPS:FinOps FULL`
- Decision: `SGPS-DEC-2026-054` (bundles DEC-050 build/train cost, DEC-051 model routing and health, DEC-053 commit trailers)

`FULL` = `ROUTE → DRAFT ON FREE/GO → GATE → RECORD → TRAILER → HEALTH → INDEX → RETRO`, across the seven domains FIN-01 AI/model, FIN-02 cloud runtime, FIN-03 build/CI, FIN-04 agent/context, FIN-05 unit economics, FIN-06 budgets/alerts, FIN-07 waste.

The project contract is `docs/finops/FINOPS_CONTRACT.json`; `python .sgps/tools/sgps_finops.py doctor --project .` must PASS inside full verification. Unmeasured domains stay `NOT_VERIFIED` with a named next source, never zero. Media projects are out of scope. `FULL` grants no protected action, never weakens a gate, and never trades customer experience for cost without an Owner decision.

Free-pool and Go models are called only through the project worker (order: free pool, Go, Claude API, Claude subscription), never with a bare `opencode run`: without the worker's account config and timeout the CLI hangs silently. Put `python .sgps/tools/sgps_direct_cli_guard.py check --project .` inside full verification; a worker marks its own CLI call with `sgps-direct-cli-allowed`. New projects get a ready worker at `scripts/sgps-free-worker.mjs` (free pool first: OpenCode CLI free models and free API lanes from `scripts/sgps-free-api-lane.mjs` such as OpenRouter `:free` and Groq; then `--fallback-go` through `SGPS_GO_WORKER`); set `SGPS_PROJECT`, `SGPS_FINOPS_DIR` and the account key variable name, and keep `free-pool.json` ranked (SGPS-DEC-2026-051 amendment 2026-11-09). Go workers default `OPENCODE_GO_POOL_MODE=round_robin` (one key per task thread across the key pool; `off` only to pin one key; configuration, not a secret; Owner 2026-11-09).

After each lane gate, record the outcome with one line: `node scripts/sgps-finops-record.mjs --task-id <id> --task-type <type> --complexity <1-5> --model <model> --gate "<verify cmd>"` (needs `SGPS_PROJECT` and `SGPS_MODEL_ROUTER`; ledger `$SGPS_FINOPS_DIR/model-routing.jsonl`).

If FinOps is absent from the resolved context, report `SGPS_STANDARD_NOT_RESOLVED: sgps.harness.app-finops`.
