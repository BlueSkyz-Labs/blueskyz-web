# Agent Compatibility — SGPS v1.5+

SGPS execution is vendor-neutral and capability-based. Hermes Agent may remain the preferred current Portfolio/Owner lane, but repository truth, safety boundaries and verification requirements never depend on Hermes or any other named vendor. Tool-private memory is not project truth. Portability and enforcement are separate claims.

## Canonical contract

`AGENTS.md` is the portable project instruction map. The pinned `.sgps/agent-safety-envelope.json` defines minimum machine-checkable execution constraints. Runtime-specific adapters may bridge discovery/enforcement surfaces but may not weaken policy or become a second source of truth.

An **Execution Environment / Verification Worker** is any allowed environment that can supply the capabilities needed by the task: runtime, package manager, services, browser/device/platform tooling, filesystem/network permissions and evidence capture. A physical local machine, agent-local sandbox, cloud coding worker, CI runner or self-hosted runner are implementations of that contract.

Before relying on any lane, detect and bootstrap its Minimum Sufficient Test Environment as required by the pinned GTS. Environment-specific limitations remain `NOT VERIFIED`; they do not justify silent test omission.

## Hermes Agent

- `AGENTS.md` is canonical project context.
- Hermes may be the preferred current Owner lane, but “Hermes local” is only one Execution Environment implementation.
- `.hermes.md` / `HERMES.md` currently outrank `AGENTS.md`; `verify-project` blocks this shadow risk unless deliberately reconciled.
- Hermes loads only one project context file per session, first match wins: `.hermes.md` → `AGENTS.override.md` → `AGENTS.md` → `CLAUDE.md` → `.cursorrules` (Hermes context-files docs, read 2026-10-11). `AGENTS.override.md` therefore also shadows `AGENTS.md`; `verify-project` does not block it yet (see `docs/research/AGENT_COMPATIBILITY_FRESHNESS_REVIEW_2026-10-11.md` F1).
- pinned procedures remain under `.sgps/skills/`; `.agents/skills/` may be used for compatible native discovery.
- isolated branches/worktrees remain the default for concurrent coding lanes.
- actual filesystem/network/tool/approval enforcement must be proven in the exact Hermes version/environment before PASS.

## Claude Code

`CLAUDE.md` imports `@AGENTS.md`; do not duplicate project policy. Claude Code v2.1.277+ can read `AGENTS.md` natively, but by default only when no `CLAUDE.md` exists, so the import stays the portable form (Claude Code memory docs, read 2026-10-11). Claude Code local and Claude Code Cloud are execution backends selected by capability, not separate SGPS workflows. A cloud worker may bootstrap repository/runtime/services/browser tooling when supported and allowed; unsupported Android/iOS/device gates remain explicitly deferred to a capable environment.

Map Safety Envelope requirements only to supported Claude permission/hook/sandbox surfaces and record the result through the runtime agent-eval contract.

## OpenAI Codex

`AGENTS.md` is the persistent repository instruction contract; portable skills remain available through generated `.agents/skills/` and the canonical skill index. In each directory Codex reads `AGENTS.override.md` instead of `AGENTS.md` when both exist, includes at most one file per directory, and caps the combined instructions at `project_doc_max_bytes` (32 KiB by default); Codex discovers skills in `.agents/skills` from the working directory up to the repository root (Codex docs, read 2026-10-11). A Codex execution environment is one Verification Worker implementation. Sandbox/write/network/approval/browser/platform behavior is runtime evidence and must not be inferred from the instruction file.

## Google Antigravity and future agents

Generated `.agents/rules/sgps-project-context.md` points back to canonical project context and `.agents/skills/` carries task-procedure adapters. Workspace rules/skills are discovery aids; enforcement claims still require actual runtime evidence. Future agents join through the same capability/evidence contract rather than a new Golden workflow fork.

## CI and self-hosted runners

CI/self-hosted runners are valid Execution Environments when they can reproduce the Minimum Sufficient Test Environment. They may run bootstrap, services, migrations, deterministic seed, browser/API/security/accessibility checks and release verification within their permissions. Their results prove only the environment classes they actually execute.

## Runtime verification

Use `templates/portfolio/AGENT_EVAL_TEMPLATE.json` for the exact agent/version/environment/project commit and prove at least:

- canonical context discovery;
- allowed-scope success;
- prohibited operation blocked or routed to approval;
- required evidence capture;
- environment bootstrap/test behavior where the evaluated lane is used for implementation or verification.

Validate with `python tools/sgps_elite.py agent-eval-check <eval.json>`. A static adapter/config or a successful normal task is not sufficient evidence for a safety control. Untested/unsupported controls remain `NOT VERIFIED`.
