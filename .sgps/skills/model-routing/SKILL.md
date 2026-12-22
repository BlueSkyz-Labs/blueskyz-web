---
name: model-routing
description: Route work to the cheapest capable model.
version: 0.2.0
---
# Model Routing & Multi-Agent Harness

Procedure for `SGPS-DEC-2026-051` (with 2026-11-04, 2026-11-05, and 2026-11-07 Owner amendments). The router decides and decomposes; the project's worker or Antigravity subagent executes; gates and an independent reviewer judge. `ROUTED != AUTHORIZED`, `MODEL_SUCCESS != VERIFIED`.

## Consolidated 4-Tier Architecture (Owner 2026-11-07)

- **Tier 1 (`free`):** Free-tier models served **directly on OpenCode Go (`opencode_go`)** (`deepseek-v4.1-flash-free`, `glm-5.3-flash-free`, `beam-free`, etc.; `opencode_cli` retained as fallback).
- **Unlisted-but-usable rule (Owner Tony 2026-11-09, portfolio-wide):** a free model that is absent from the `opencode.ai/status` Free-inference list is NOT removed or demoted for that reason alone. The status page is one health signal, not the roster. Keep using a model that still passes the project's own gate test or live router health; demote on measured failure (gate fail, router health DOWN, listed uptime < 70% or outage), not on absence. Privacy class and data rules are unchanged. Daily pool-sync routines must follow this.
- **Tier 2 (`go_and_flash`):** OpenCode Go prepaid allowance (`deepseek-v4.1-flash` primary, `kimi-k2.7-code`, `glm-5.3-flash`, `minimax-m3.1-flash`, `mimo-v2.6-flash`, `qwen3.8-flash`) + **Antigravity `gemini-flash-latest`** (`antigravity_subagent`, `Model: "flash"`).
- **Tier 3 (`mid_escalation` — Consolidated former Tiers 3 & 4):** Unified mid/escalation tier (`claude-sonnet-5-5`, `antigravity-claude-sonnet`, `claude-haiku-5-5`). If Tier 3 cannot resolve the task, it escalates **directly to Tier 4 (`claude-opus-5-5` / `argon`)**.
- **Tier 4 (`lead_opus_argon` — Top Escalation & Lead Architect):** `claude-opus-5-5` (`opus`) and **Antigravity `argon`** (`argon-lead`) for architecture, critical security/money/auth review, decomposition synthesis, and portfolio verdicts.

## Zero-Config Environment & Antigravity Host Integration

`tools/sgps_model_router.py` auto-loads environment variables from process env, `.env.sgps`, `/home/antigravity/sgps-router.env`, and `~/.gemini/sgps-router.env` (auto-syncing workspace edits to persistent storage):
- **Antigravity Host Auto-Detection:** Detected via `ANTIGRAVITY_APP_DATA_DIR`, `ANTIGRAVITY_PLUGIN_SHIM_DIR`, `/opt/antigravity/bin`, or `SGPS_HARNESS_HOST=antigravity`. Automatically attaches `antigravity_subagent` (`invoke_subagent` with `Workspace: "inherit"`) and sets `argon` as `lead_orchestrator`.
- **OpenCode Go 3-Key Automatic Load Balancer & Rotation (`OPENCODE_GO_API_KEY_1..3`):** Serves both Tier 1 Free models and Tier 2 Go allowance models via `https://opencode.ai/zen/go/v1/chat/completions` with automatic Least-Used + Round-Robin load balancing, `429` cooldown rotation (900s), and automatic failover across the 3 keys (`pool-status`, `pool-select`, `pool-report`).
- **Exa API 3-Key Automatic Load Balancer & Rotation (`EXA_API_KEY_1..3`):** Neural web search pool (`https://api.exa.ai/search`) with automatic 3-key rotation, `429`/`402` cooldown failover, and automatic attachment (`exa_search_pool`) on `research_summary` tasks.
- **Claude Ultra $200/month Workspace API (`ANTHROPIC_API_KEY` + Standardized Workspace ID `wrkspc_01W87Ryo9B8SWcFtDmNgx9sj`):** Portfolio default Claude Workspace ID `wrkspc_01W87Ryo9B8SWcFtDmNgx9sj` (`anthropic-workspace-id` header) is baked into the SGPS harness and `.env.sgps`; setting `ANTHROPIC_API_KEY` automatically activates `claude_api` under the Claude Ultra $200/month included API allowance without manual reconfiguration.
- Inspect readiness and key-pool load balancers at any time (zero secrets printed):
  `python tools/sgps_model_router.py env-status` / `python tools/sgps_model_router.py pool-status`

## Per task

1. **Classify & Decompose.** Set `task_type`, `complexity` (1 trivial … 5 novel/architectural), `risk`, `data_class`, and optional capability `needs` (`tools`, `vision`, `long_context`, `parallel_subagent`, `architecture_lead`). For multi-step work, run:
   `python tools/sgps_model_router.py decompose --task task.json --out plan.json`
2. **Route.** `python tools/sgps_model_router.py route --task task.json --payload draft-input.txt --weights <project>/model-weights.json`. Exit 2 = BLOCKED: do not send anything to a model.
3. **Dispatch** the `dispatch` rung through its channel. Order is free pool → Go → Claude API → Claude subscription; free and Go are reached only through a project worker:
   - `opencode_go` → the project Go worker (key pool, 429 cooldown, ledger) for both Tier 1 Free and Tier 2 Go models.
   - `antigravity_subagent` → Antigravity `invoke_subagent` tool using the `antigravity_subagent` payload (`TypeName`, `Role`, `Model: flash|inherit|pro`, `Workspace: inherit`).
   - `opencode_cli` → the project free-pool worker (Sổ Trọ: `node scripts/opencode-free-worker.mjs --fallback-go`), which gives the CLI an isolated account config, a per-attempt timeout and a ledger row. Never call `opencode run` directly: without the account config the CLI runs anonymously and hangs silently for 45-100 s (measured 2026-11-09), while the worker answers in 3-9 s. `tools/sgps_direct_cli_guard.py` blocks direct calls in code.
   - `claude_api` → Anthropic Messages API with `anthropic-workspace-id` when `ANTHROPIC_API_KEY` + `ANTHROPIC_WORKSPACE_ID` or `SGPS_CLAUDE_API_MONTHLY_CAP_USD > 0` is configured.
   - `claude_sub` → `Agent` tool with `model: <alias>`.
4. **Verify** with the project's own gates (tests, lint, typecheck) and a reviewer from another model family, the lead lane (`argon` or `claude-opus-5-5`) or a human.
5. **Record.** `python tools/sgps_model_router.py record --ledger <project>/model-routing.jsonl --event outcome.json --gate-cmd "<the gate command>"`.
6. **Escalate on failure** after the rung's attempts: `route --task task.json --after <model>`. Any failure in Tier 3 (`claude-sonnet-5-5`, `antigravity-claude-sonnet`, `claude-haiku-5-5`) escalates directly to Tier 4 (`claude-opus-5-5` / `argon`). `EXHAUSTED` returns the task to the Accountable Owner.

## Daily & Weekly Operations

- **Daily:** `env-status`, `quota --go-status <pool status json> --out <project>/model-quota.json`, `discover --fetch --out <project>/discovered.json`, `health --calls <ledger>... --merge-quota <project>/model-quota.json`, `compliance --ledger <ledger>`.
- **Weekly:** `report`, `learn --ledger … --out <project>/model-weights.json` and `review --ledger … --out <project>/model-review-<date>.json`; the Lead (`claude-opus-5-5` or `argon`) records `verdict` for each proposal.

## Commit trailers (SGPS-DEC-2026-053)

A Claude commit changing more than 30 code lines carries `Drafted-by: opencode-go|free-pool|antigravity-flash <ledger-id>` or `No-Go: <category> <reason>`. `tools/sgps_go_trailer.py check` runs inside verify.

## Never

Send secrets, personal data or tenant data to a grunt tier; let a model grade its own output; supply a reward; retry around a 429; lower a policy floor through weights.

## FinOps harness

`SGPS:FinOps FULL` (`SGPS-DEC-2026-054`) wraps this skill for application projects: keep `docs/finops/FINOPS_CONTRACT.json` passing `python tools/sgps_finops.py doctor --project .`, and build the portfolio view with `python tools/sgps_model_router.py index --project <id>=<ledger dir> ... --out finops-index.json`.
