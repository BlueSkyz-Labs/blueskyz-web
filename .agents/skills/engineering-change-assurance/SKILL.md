---
name: engineering-change-assurance
description: Assure material engineering changes before execution.
version: 1.0.0
---

# Engineering Change Assurance

Use this skill when creating/reconciling a material plan, deciding whether work is ready to execute, verifying completion, or applying PD-2026-022 to a project.

## 1. Read higher-authority truth first

Read the project entry contract, Product Truth, applicable ADRs/invariants, pinned/adopted SGPS standards and active plan/task. Measure the current revision before concluding.

Do not turn conversation memory or a historical plan into current authority without reconciliation.

## 2. Classify the assurance profile

Assess the highest material need across:

- complexity;
- uncertainty;
- coupling;
- security/privacy/identity;
- data integrity/migration;
- operations/release;
- external/business consequence;
- provider/cost/lock-in;
- reversibility/recovery;
- legal/contractual consequence.

Select `A0..A4` from `standards/assurance/profiles.json` or the pinned project copy. When uncertain between adjacent profiles, take the higher profile until evidence supports reduction.

Do not classify by LOC alone.

## 3. Build the minimum Planning Contract

Every material task needs explicit answers to:

```text
WHY    objective/outcome
WHAT   scope/boundary
DONE   testable acceptance
PROOF  verification/evidence
RISK   risk/recovery proportional to profile
```

A1+ adds implementation approach. A2+ uses a durable versioned plan or equivalent execution contract.

Reject generic placeholders such as `follow best practices`, `test thoroughly`, `handle edge cases` or `add validation` unless replaced by concrete requirements/proof.

## 4. Reconnaissance before substantial planning

For A2+ inspect enough current repository/runtime truth to avoid designing from stale assumptions:

- exact revision/branch;
- current architecture/contracts;
- schemas/migrations as relevant;
- tests/guards;
- active decisions/risks;
- execution environment/tooling constraints.

Record material discoveries that change the intended approach.

## 5. Decide WORK_READY

A material task is `WORK_READY` only if:

```text
intent_sufficient
scope_bounded
acceptance_testable
material_requirements_resolved
applicable_constraints_known
risk_classified
required_planning_or_design_complete
dependencies_satisfied_or_safely_partitioned
verification_defined
authorization_valid
```

Add the required architecture/risk/independent/human gates for A3/A4.

Do not treat an open/assigned issue, agent label, task checklist or plan-file existence as WORK_READY.

If one promotion/action is gated, continue dependency-independent safe work when the executable frontier is still non-empty.

## 6. Execute in bounded increments

Prefer small, reversible, independently testable units. Preserve dependency order and isolate parallel workers appropriately.

A plan is a hypothesis. If material reality invalidates it:

1. preserve valid completed evidence;
2. hold only the affected unsafe/wasteful action;
3. record the discovery;
4. update/supersede the plan/decision;
5. resume the next valid step.

Do not obey a stale plan merely to satisfy plan compliance.

## 7. Verify before claims

Before saying work is complete:

1. identify what evidence proves each material acceptance/risk claim;
2. run/obtain the applicable fresh evidence;
3. read the actual output/artifacts;
4. distinguish `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE`;
5. bind evidence to the relevant revision/artifact/environment;
6. use independent assurance where the profile/risk requires it.

Agent success reports, PR creation, task checkmarks or low-fidelity green tests are not sufficient by themselves.

## 8. Run Engineering Convergence

Compare implementation/evidence against governing intent/spec/plan/decisions.

Classify material gaps:

- `MISSING`
- `PARTIAL`
- `CONTRADICTS`
- `UNREQUESTED/SCOPE_CREEP`
- `SATISFIED`

Unsatisfied material gaps return to bounded work unless higher authority explicitly defers/excludes/accepts an exception.

`PLAN COMPLETE != PROJECT COMPLETE`.

## 9. Run Outcome Convergence when applicable

For user/business/operational outcomes, separate engineering acceptance from observed outcome.

If the result is not yet observable, record it pending. Never infer real-user/production/business success solely from source/test conformity.

## 10. Completion states

Use precise states when relevant:

```text
IMPLEMENTED
VERIFIED
ACCEPTED
RELEASED
OBSERVED
OUTCOME_CONFIRMED
```

Do not collapse a missing promotion/runtime/outcome state into generic `DONE`.

## 11. Emergency path

For urgent restoration, use the minimum emergency contract:

```text
Problem
Immediate bounded action
Material risk
Verification
Rollback/backout
```

After stabilization, persistent remediation returns to the normal profile. Emergency status does not grant new destructive/security/authority rights.

## 12. Anti-ceremony check

Before adding a document, reviewer, tool or gate ask:

> What material ambiguity/risk/rework/blast-radius/verification uncertainty does this reduce?

If the answer is not concrete and no non-negotiable invariant requires it, simplify.

Prefer machine-derived evidence/metadata over duplicated prose.

## 13. Project adoption

When adopting PD-2026-022:

1. bind the exact canonical SGPS commit/decision/standard reviewed;
2. map local planning/risk/verification/convergence rules;
3. preserve stricter local rules;
4. record `ADOPT` or an explicit justified exception;
5. make the adoption discoverable from durable project governance;
6. do not claim a full SGPS-release upgrade unless the normal pin/update flow actually completed.
