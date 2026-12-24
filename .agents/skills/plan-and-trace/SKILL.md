---
name: plan-and-trace
description: Plan, resume and reconcile substantial work with evidence.
version: 1.3.0
---
# Plan and Trace

- Start from measured repository state, not conversation memory.
- Search for an approved active plan before creating a new one.
- If a valid approved plan exists, resume it instead of replanning from zero.
- Reconcile plan assumptions against explicit Owner scope, binding product/portfolio decisions, Product Truth, ADRs/invariants, current implementation, runtime evidence and the pinned/adopted SGPS baseline.
- Recover and record plan state as `completed / active / blocked / remaining` with the next valid step.
- Map work items to binding product/portfolio decisions.
- List hard/soft dependencies, parallel lanes, ownership overlap and integration order.
- Preserve semantic/business/security anchors explicitly.
- Declare non-goals.
- For L2 work include failure, rollback/recovery and Owner gates.
- Every phase/task has executable exit evidence.
- Do not abandon, reorder or replace approved in-progress work merely because another task is easier, newer or more attractive to the current worker.
- Re-plan only when material new truth/risk/evidence, an actual dependency/blocker, mandatory adopted-SGPS impact or explicit Owner reprioritization justifies it.
- When a plan changes, preserve what changed, why, which assumptions became invalid, which completed evidence remains valid and the new continuation point.
- A blocked step does not block independent planned lanes when they are dependency-correct, safe and materially useful.
- Close a plan only when applicable exit evidence converges; a checked task list alone is not runtime/product proof.
- Planning completion is not an Owner approval boundary by itself. If the delegated outcome already authorizes implementation and the next plan step is safe/material/executable, begin it immediately rather than presenting the plan and waiting for another "continue".
- **Current-plan completion is also not a project termination boundary.** A plan is a bounded execution slice, not the approved product horizon.
- When the current plan completes, run the pinned Project Convergence Audit against Product Truth, approved goals/horizon, acceptance/evidence, runtime truth and open workstreams before deciding whether the workstream can stop.
- Classify material residual project gaps using the pinned termination contract. If an `APPROVED_EXECUTABLE` gap remains, select the next coherent workstream, create/persist a successor plan and begin it immediately.
- Creating a successor plan that merely decomposes already-approved Product Truth does not require Owner re-authorization. A proposed strategy/LOCK/product-scope expansion still requires the applicable higher-authority gate.
- Project-level continuation must not invent work. Deferred/out-of-scope ideas, speculative polish and attractive refactors do not justify a successor plan.
- Owner delegation is outcome-level inside the pinned Safety Envelope. Necessary routine reversible inspect/edit/test/fix/task-tooling/ordinary commit/current feature-branch push/PR-update actions inherit authorization unless explicit scope or a true gate says otherwise.
- Before ending a material planning/execution run, apply the pinned hierarchical executable-frontier contract. If approved/material work remains executable anywhere in the approved project horizon, continue it; do not offer the next step instead of executing it.
- A context/session boundary is not a plan or project boundary. Persist exact continuation state and use autonomous rollover when the harness supports it; do not recreate the plan or require Owner re-authorization merely because the lane changes.
- Do not keep a plan or project artificially alive with unrelated cleanup/speculative optimization after the approved horizon/evidence has converged.

Default continuation:

```text
ACTIVE APPROVED PLAN
→ RECONCILE WITH CURRENT TRUTH
→ CURRENT VALID INCOMPLETE STEP
→ EXECUTE
→ VERIFY
→ UPDATE PLAN STATE
→ EXECUTABLE FRONTIER AUDIT
→ NEXT VALID STEP
→ PLAN CONVERGENCE
→ PROJECT CONVERGENCE AUDIT
→ CLASSIFY RESIDUAL PROJECT GAPS
→ IF APPROVED EXECUTABLE GAP EXISTS: SUCCESSOR PLAN
→ EXECUTE AGAIN
→ APPROVED-HORIZON CONVERGENCE OR TRUTHFUL GATE/WAIT
```

Shorthand:

> **RESUME, DON'T RESTART.**
>
> **PLAN FIRST DOES NOT MEAN WAIT AFTER PLAN.**
>
> **PLAN COMPLETE != PROJECT COMPLETE.**
>
> **A PLAN IS AN EXECUTION SLICE, NOT THE PRODUCT HORIZON.**
>
> **REPLANNING INSIDE APPROVED PRODUCT TRUTH DOES NOT REQUIRE RE-AUTHORIZATION.**
>
> **DO NOT OFFER WHAT YOU CAN EXECUTE.**
>
> **STOP ONLY WHEN THE JUSTIFIED EXECUTABLE FRONTIER IS EMPTY ACROSS THE APPROVED PROJECT HORIZON.**
