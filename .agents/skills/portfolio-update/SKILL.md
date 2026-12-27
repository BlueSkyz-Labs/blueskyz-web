---
name: portfolio-update
description: Propagate Portfolio decisions to projects.
version: 1.1.0
---
# Portfolio Update

Use this skill when a Portfolio/SGPS decision or independently versioned standard may affect an existing project. The goal is durable, reviewable adoption — never chat-only inheritance, silent upgrade or fake automation.

## Current runtime truth

The current SGPS propagation runtime is **GitHub-native**:

```text
canonical decision
→ impact assessment
→ project-local adoption record
→ branch/worktree
→ project adaptation
→ GitHub PR
→ project CI/evidence
→ merge
→ Portfolio adoption registry
```

**Symphony is `NOT_DEPLOYED` and is not required.** Do not assume it exists, do not wait for it, and do not cite it as execution/verification evidence. A future verified Symphony deployment may automate dispatch/retry/reconciliation only; it does not become governance authority.

Read `decisions/PD-2026-023-github-native-adoption-propagation.md` and `standards/adoption/GOLDEN_ADOPTION_PROPAGATION_STANDARD.md` when available in the pinned/adopted SGPS source.

## Inputs

Read before classifying impact:

- canonical decision ID, source and version;
- exact canonical release/tag or commit revision;
- measured project branch/commit SHA;
- `sgps.lock.json` and pinned standards/profiles;
- project Source of Truth, invariants and relevant ADRs;
- current implementation/runtime evidence for the affected surface;
- existing project-local adoption/exception records for the same decision family.

## Workflow

1. **Measure current project truth before changing policy or code.** Record exact repository/ref/commit.
2. **Bind exact canonical provenance.** Never use live `main`, an unmerged PR, chat summary or branch name as the only decision identity.
3. **Classify impact** as `MANDATORY`, `RECOMMENDED` or `NO_IMPACT`, with evidence-backed rationale.
4. **Set adoption state** from the GAPS state machine: `NOT_EVALUATED → IMPACT_ASSESSED → MAPPING_REQUIRED → IMPLEMENTING → VERIFYING → ADOPTED`, or the truthful `NO_IMPACT / BLOCKED / EXCEPTION` branch.
5. **Create/update durable project-local adoption truth** under the project's governance/portfolio-update convention. Prefer the machine-readable `project-adoption.schema.json` contract when the project supports it; a Markdown companion may explain rationale.
6. **Map canonical rule to local reality** exactly as `Canonical rule → Current state → Gap → Adaptation → Verification`.
7. **Record Owner disposition** as `ADOPT`, `DEFER`, `EXCEPTION` or `NO_IMPACT`. A mandatory decision cannot silently downgrade to an exception/defer state.
   - `ADOPT != ADOPTED`: disposition records the authority decision; `state` records lifecycle/evidence.
   - `DEFER != BLOCKED`: a blocker never rewrites an approved ADOPT into DEFER.
   - Keep domain-specific convergence/readiness (Experience, Paid GO, RCR, release) outside generic GAPS records; compose it only in portfolio read models.
8. **Implement only affected surfaces:** governance/agent context, architecture/security/data, product/UX, code/tests, migration, release/operations. Preserve stricter project rules.
9. **Use normal project isolation and promotion:** branch/worktree + GitHub PR + project-required CI/review. Do not require Symphony.
10. **Verify at the strongest applicable evidence class.** Missing runtime/device/production/user evidence stays `NOT VERIFIED`; a deviation, open PR or agent claim never becomes PASS.
11. **Distinguish pre-existing baseline failures from adoption regressions.** Investigate/root-cause rather than weakening a gate to make adoption green.
12. **Merge project-local adoption truth before central closure.** An open PR remains `VERIFYING` or `BLOCKED`, not `ADOPTED`.
13. **Update the Portfolio adoption registry only from merged project-local evidence.** Central state indexes local truth; it does not create it.
14. **Update project lock, Source of Truth, ADRs and handover only when project truth actually changed.** Never change the SGPS release pin merely because a post-release decision overlay was adopted.
15. **Close only when exact evidence and residual gates are durable.** Otherwise report the propagation as OPEN.

## State orthogonality

Always report these separately when they are material:

```text
impact_classification
disposition
adoption_state
domain_state(s)
residual_gates
```

Do not emit synthetic states such as `DEFER/BLOCKED`. A project may be `disposition=ADOPT` while `state=VERIFYING` or `state=BLOCKED`; that means adoption is approved but closure evidence is incomplete.

## Adoption state semantics

- `NOT_EVALUATED` — no evidence-backed impact assessment.
- `IMPACT_ASSESSED` — project truth measured and impact classified.
- `MAPPING_REQUIRED` — canonical requirement needs explicit local mapping.
- `IMPLEMENTING` — local change is being made.
- `VERIFYING` — candidate exists but required exact evidence is incomplete.
- `ADOPTED` — required local truth is merged and evidence-backed.
- `BLOCKED` — a real prerequisite/capability/evidence gate prevents closure.
- `EXCEPTION` — authorized durable deviation/risk acceptance.
- `NO_IMPACT` — evidence proves no local change is required.

## Overlay vs release pin

Keep these separate:

```text
project SGPS release pin
!=
post-release SGPS decision overlays
```

A project can adopt an approved overlay without pretending it upgraded to a newer SGPS release. When a later baseline release absorbs the overlay, reconcile/retire duplicate overlay mechanics while preserving decision provenance.

## Standards-domain rules

For independently versioned standards such as Golden UX/UI, GECAS or GAPS:

- compare the project pin/overlay state with the candidate standard version;
- select only applicable profiles/controls;
- preserve stricter project, legal, security, privacy and accessibility constraints;
- record the vocabulary required by the standard (`PASS / FAIL / N/A / DEVIATION` or engineering evidence equivalents);
- do not copy every profile, dependency, trend or platform lane by default.

## Central registry rule

The Portfolio Control Plane may maintain a separate `adoption-registry.json` conforming to `portfolio-adoption-registry.schema.json`.

It records:

- exact canonical decision/revision;
- each project's state/disposition;
- project-local record path;
- merged project revision/PR when available;
- residual gate/exception;
- reconciliation date;
- current propagation runtime.

Do not overload the project identity/pin registry with per-decision mutable adoption state.

## Symphony boundary

Current status:

```text
Symphony = NOT_DEPLOYED
required = false
authority = none
evidence role = none
```

If Symphony is deployed later, it may execute already-authorized `WORK_READY` adoption work. It may not:

- decide canonical policy;
- override Product/Portfolio truth;
- self-expand worker authority;
- waive risk/security/Owner gates;
- mark a project adopted without merged project-local evidence.

A runtime-status change requires a separate explicit implementation decision and exact runtime evidence.

## Closure contract

A propagated decision is closed only when durable truth contains:

- decision/version/exact provenance;
- measured project SHA;
- impact classification and Owner disposition;
- complete canonical-to-local mapping;
- exact implementation or `NO_IMPACT` rationale;
- verification evidence with scope/environment;
- project-local merged adoption record/revision;
- lock/truth/handover updates where applicable;
- explicit `NOT VERIFIED / BLOCKED / EXCEPTION` section;
- central registry reconciliation after local merge;
- propagation runtime truth (GitHub-native today; Symphony `NOT_DEPLOYED`).

If any required item is missing, report the propagation as OPEN rather than inferred complete.
