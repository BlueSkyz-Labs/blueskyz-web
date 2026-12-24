---
name: handover
description: Create durable handovers and checkpoints for open gates.
version: 1.4.0
---
# Handover

A handover or checkpoint preserves executable continuation after the current Accountable Owner has completed every reversible/applicable action the current execution environment can safely and truthfully prove. Do not use handover as an early exit or convenience delegation.

A handover does not automatically mean the Accountable Owner stops all work. A residual verification/capability gate may be transferred while the Owner continues safe, dependency-independent planned work elsewhere.

Record objective, measured SHA, source-of-truth refs, changes/files, decisions, security/data/migration impact, risks, Owner decisions, branch/commit/PR and next action.

Before handing off:

1. re-read live repository state;
2. reconcile approved remaining work against Product Truth/active plan/current failures/evidence gaps;
3. finish all source/static/portable/build/security/docs/preparation work executable here;
4. bootstrap missing task-scoped tooling when safe and allowed;
5. preserve, diagnose and repair/rerun failures when possible;
6. classify every applicable remaining gate `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE`;
7. run the executable-frontier audit from `docs/continuation/TERMINATION_CONTRACT.md` (or the pinned project copy) and identify `SAFE_EXECUTABLE_NOW`;
8. if `SAFE_EXECUTABLE_NOW` is non-empty, continue execution instead of creating a whole-workstream handoff;
9. classify the legitimate residual state as `AUTONOMOUS_ROLLOVER`, `PROMOTION_GATE`, `VERIFICATION_PENDING`, `EXTERNAL_CAPABILITY_WAIT`, `TRUE_OWNER_GATE`, `FEEDBACK_CHECKPOINT` or `COMPLETE` as applicable;
10. synchronize durable truth for completed work;
11. transfer only the genuinely residual capability/verification/Owner gate;
12. continue dependency-independent planned work when safe and materially useful.

Do not offer work the current agent is already authorized and capable to perform. Ordinary reversible inspect/edit/test/fix/task-tooling/commit/current feature-branch push/PR-update steps inside the delegated outcome do not become Owner decisions merely because a handover boundary is convenient.

Every material implementation/session handover MUST include a section named:

## ENVIRONMENT BOOTSTRAP & TEST EXECUTION

Record:
- execution environment/backend and exact project revision;
- detected stack, required runtime versions and package manager;
- required services/test infrastructure and environment constraints;
- missing tooling found plus installation/bootstrap actually performed;
- relevant tool/runtime versions after bootstrap;
- services/containers/dependencies actually started;
- migrations, deterministic seed and temporary test configuration actually used;
- commands/build/tests actually executed with passed/failed/skipped counts;
- runtime/API/browser/device paths actually exercised;
- evidence artifacts such as logs, screenshots or traces where relevant;
- platform-specific areas not executed and the capable environment needed next;
- blockers and exact `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE` disposition.

Within task authority and the pinned Agent Safety Envelope, the receiving worker may safely install missing development/test/browser dependencies, pull disposable container images, start local services, run test migrations, seed deterministic data, create temporary non-production test configuration and execute runtime verification. These permissions never authorize production behavior changes, secret exposure, destructive data actions or security weakening.

## EXECUTABLE FRONTIER / TERMINATION STATE

For material handoff/termination, record:

- state;
- approved remaining work;
- `SAFE_EXECUTABLE_NOW`;
- verification/promotion/Owner/external-capability/feedback gates;
- Owner-gate basis when applicable;
- scope-convergence state;
- exact next action;
- state rationale;
- stop-guard result/evidence when the adopted SGPS baseline provides the guard.

If the pinned baseline includes `tools/sgps_stop_guard.py`, validate the material termination record before claiming a legitimate full stop/handoff. Guard PASS validates record consistency, not truthful frontier discovery; runtime agent-eval evidence is still required for behavioral PASS.

If context/session quality is the only reason to leave while approved executable work remains, use `AUTONOMOUS_ROLLOVER`: preserve exact revision/plan/evidence/next action and resume through a fresh lane when the harness supports it. Do not require Owner re-authorization merely because the session changes.

Golden semantics:

> **OWNER DELEGATES OUTCOMES, NOT ROUTINE ACTIONS.**
>
> **DO NOT OFFER WHAT YOU CAN EXECUTE.**
>
> **SESSION END MUST NOT BECOME WORK END.**
>
> **HANDOFF ONLY AFTER THE LOCAL EXECUTABLE FRONTIER IS EXHAUSTED.**
>
> **STOP ONLY WHEN THE JUSTIFIED EXECUTABLE FRONTIER IS EMPTY.**

## OVERSIGHT / PROMOTION-GATE STATE

For every material pending verifier/manual/user gate, record:

- gate type: `PROMOTION_GATE / VERIFICATION_PENDING / FEEDBACK_CHECKPOINT / EXECUTION_STOP`;
- exact affected target revision/artifact;
- claim/action boundary that remains blocked;
- verifier/manual/user evidence required;
- whether independent planned work continues;
- exact re-verification trigger if the target changes;
- formal UAT/Owner approval requirement, if explicitly applicable.

`VERIFICATION_PENDING` or `FEEDBACK_CHECKPOINT` is not a global stop by default. Keep the affected promotion/claim boundary closed and continue safe dependency-independent work.

## OWNER FEEDBACK CHECKPOINT

Use only at major user-visible milestones or when Product Truth explicitly requests human/product feedback. Record:

- milestone + exact revision/build;
- material changes;
- concise primary-journey test steps;
- known limitations / pending evidence;
- feedback areas that would be most valuable;
- status: `FEEDBACK_PENDING / FEEDBACK_RECEIVED / NOT_APPLICABLE`.

After creating the checkpoint, continue execution unless formal UAT/Owner approval is explicitly a promotion gate or no other safe material in-scope work remains.

## RESIDUAL CAPABILITY GATE / EXECUTABLE CONTINUATION

When any material gate remains unresolved and must move to another capable environment/verifier, write a self-contained continuation block that includes:

- exact repository, branch/PR and source revision expected;
- completed scope and evidence already achieved;
- exact remaining gate and why this environment/worker cannot execute it;
- gate type and affected promotion boundary;
- required capabilities rather than a vendor name;
- required non-secret inputs/test resources/staging/device/provider prerequisites and any Owner interaction;
- exact stable commands/procedure where the repository exposes them;
- expected observations, artifacts and evidence level/scope;
- merge/phase-exit condition;
- true stop/Owner-gate conditions;
- exact return-report fields.

The receiver MUST begin by reconciling live state against the expected revision. It MUST NOT redo completed verified work merely because it is receiving a handover; rerun only when live state changed, the revision differs, an exact-head gate requires it or independent/repeated verification is part of the risk contract.

Independent verification must bind to the exact target revision/artifact. If the reviewed scope materially changes, do not reuse stale verification evidence without re-evaluating applicability.

Do not write “done” without a `NOT VERIFIED` section (use “none” only when genuinely none). A handover is not evidence unless the referenced commands/runtime were actually executed.
