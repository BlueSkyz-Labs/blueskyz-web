---
name: prompt-orchestration
description: Route the active vNext prompts by phase and surface.
version: 0.2.0
---
# Prompt Orchestration

Procedure only. The active prompt set is `prompts/vnext/` under `SGPS-DEC-2026-036`: an active SGPS source overlay, not a published release, and not adopted by a project until that project maps it locally. The router sits on top of `protocols/task-context-routing.json` (each role links to its `route_id`) and never replaces it or Effective SGPS Context resolution. `ROUTE_SELECTED != AUTHORITY_GRANTED`, `PROMPT_LOADED != WORK_READY`, `SPECIALIST_VERDICT != RELEASE_AUTHORITY`, `SOURCE_ACTIVE != PROJECT_ADOPTED`.

Catalog: `prompts/prompt-routing-vnext.json`. Router: `python tools/sgps_prompt_route_vnext.py route --phase P [--surfaces a,b] [--changed-files FILE|-]`. Check the catalog with `validate`; both `validate` and `self-test` run in `tools/sgps_gate.py source`.

When the Owner names one task prompt (candidate pack `prompts/tasks/v1.5/`), run `python tools/sgps_task_prompt_entry.py select --task NN [--changed-files FILE|-]` for the exact load list; `TASK_SELECTED != AUTHORITY_GRANTED`.

## When the orchestrator runs it

1. Session start, after Effective SGPS Context resolves.
2. Every phase change.
3. Before review or merge judging, and again when the diff grows to new paths.
4. Before any release or PAID verdict.
5. After drift (HEAD, config, provider or runtime changed): re-run, then re-bind.

## Load order

1. `00_SGPS_COMMON_EXECUTION_KERNEL_v1.0_FULL_OPERATING`. Always first. It is not a role and grants no authority.
2. `01_SGPS_AI_FACTORY_MASTER_v2.0_FULL_OPERATING` in the phase's `mode`. Always.
3. The specialists the router returns, in its order: Product Evolution v1.0, Experience v4.0, Security & Paid v1.6, Release & Production v1.0 (all FULL OPERATING, the Owner's Operating Suite 2026-10-04). No A/B test, pilot, experiment promotion, or evaluation-harness run is required before using the prompts. Paid production go-live = Security + Paid + Release + Production (+ Experience when user journeys are affected); the `RELEASE` phase and the `production_surfaces` mapping already select this.

## Pick the phase

| Phase | Use when | Master mode | Mandatory | By surface | Forbidden |
|---|---|---|---|---|---|
| `DISCOVERY` | new product, opportunity or deep research | AUDIT_PLAN | product_evolution | experience, security | release |
| `AUDIT_PLAN` | read-only audit, planning, handoff | AUDIT_PLAN | none | product_evolution, experience, security | release |
| `EXECUTE` | approved implementation and verification | EXECUTE | none | all four | none |
| `REVIEW` | pre-merge judging; maker != judge | REVIEW | none | all four | none |
| `RELEASE` | exact-artifact readiness or Go-Live | RELEASE | security, release | experience | product_evolution |
| `INCIDENT` | contain, recover, remediate | INCIDENT | security | experience, release | product_evolution |

Feed surfaces from `--surfaces` (what the work contract names) and `--changed-files`, for example:

```
git diff --name-only origin/main...HEAD | python tools/sgps_prompt_route_vnext.py route --phase REVIEW --changed-files -
```

Path rules only ADD surfaces. They never remove a role required by the phase or named in `--surfaces`, and a phase's forbidden list still applies (reported as `forbidden_in_phase`). A project may override the globs locally.

## Reading the result

- `ROUTE_RESOLVED` (exit 0): load the kernel, then the listed prompts in order.
- `ROUTE_PARTIAL` (exit 1, an unmapped surface): hold only the affected boundary, fix the surface name, re-run.
- `ROUTE_NOT_RESOLVED` (exit 3, unknown phase or catalog drift): fix the input or catalog; do not load prompts from memory.
- `paid_assurance_required` / `production_assurance_required`: the Security PAID verdict or the Release binding is required before any promotion claim.

## Rules every run carries

- `mandatory_gates` in the output: live-truth rebind, authority check, evidence freshness, pre-verdict rebind, and trace assurance before promotion.
- Trace assurance: record the run's events (`LIVE_REFRESH`, `KERNEL_LOADED`, `MASTER_LOADED`, `CAPABILITY_CENSUS`, `THREAT_MODEL`, `RELEASE_BIND`, `PRE_VERDICT_REBIND`, `VERDICT`) and check them with `python tools/sgps_prompt_assurance_vnext.py check <trace.json>`. The trace is self-reported evidence, not independent proof (AGENTS rule 43).
- Specialists re-confirm live freshness themselves; Master evidence is context, reusable only after a freshness and applicability check.
- A blocked specialist holds only its own boundary; independent safe work continues (AGENTS rule 28).
- A specialist verdict is evidence for the promotion gate, not release authority. Protected promotion and Owner gates stay as before.
- Do not paste a prompt into project always-on context; load by route, progressively.
- The Owner-facing report is in the Owner's language and ends with the kernel's continuation answer (K10).

## Worked example: Sổ Trọ Paid Go-Live

```
python tools/sgps_prompt_route_vnext.py route --phase RELEASE --surfaces payment,webhook,entitlement,ui,deployment
```

Result: `ROUTE_RESOLVED`. Kernel, then Master in RELEASE mode, Experience, Security and Release. `paid_assurance_required` and `production_assurance_required` are both true. Security issues the PAID verdict; Release binds the exact deployed artifact, rollback and post-release proof. The PAID verdict still needs the real merchant evidence and the Owner's protected-action authority.

## Fallback

The superseded `prompts/2026-10-04/` pack and `tools/sgps_prompt_route.py` stay in place. Rollback is in `SGPS-DEC-2026-036` §6.


## Candidate task-entry v1.6.2 — Intelligence & Evidence / Current Work First

**Candidate only, not activated by this skill:** `prompts/tasks/v1.6.2/` (8 independent Owner-provided task prompts) and `docs/portfolio-adoption/SGPS_TASK_PROMPTS_V1_6_2_ORCHESTRATION.md` describe task selection and project-local adoption. New default at the **task entry** layer is `01 Current Work & PR Convergence`; it does **not** supersede the live Kernel/Master/specialist routing and does **not** change v1.5 command semantics or the active router.

**Important task ID collision:** `tools/sgps_task_prompt_entry.py select --task 01` continues to select **v1.5 Product Discovery**. Never silently interpret it as v1.6.2 Current Work. For candidate evaluation, read the explicitly named `prompts/tasks/v1.6.2/NN_*.md`, determine phase/surfaces from the versioned orchestration guide and invoke the **effective project's** canonical router. Task selection alone grants no scope, Owner permission, project adoption, release or paid authority. Project-by-project mapping and active-route promotion require separate governance and evidence.

For portfolio propagation, use the versioned guide's rollout matrix and test/evidence gates; do not assert `ADOPTED` from this source PR.