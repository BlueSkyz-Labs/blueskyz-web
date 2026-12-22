# Golden Engineering Change Assurance Standard — GECAS 1.0

**Document ID:** GECAS-2026-08-31  
**Decision:** PD-2026-022  
**Status:** LOCK — compatible post-v1.11 source candidate  
**Principle:** Intent → proportionate assurance → bounded execution → fresh evidence → engineering convergence → outcome convergence.

## 1. Purpose

GECAS defines the minimum engineering-control outcomes required before material work executes, before completion is claimed and before high-risk changes cross protected promotion boundaries.

It is designed for human-heavy, AI-heavy and autonomous/agentic engineering. It deliberately separates **assurance outcomes** from **ceremony artifacts** so SGPS can remain rigorous without forcing every change through the same document/template/review process.

GECAS does not replace Product Truth, ADRs, GTS, GSRS, GUX, GRHS, the Agent Safety Envelope, release controls or project-specific stricter rules. It composes them.

## 2. Normative language

`MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `MAY` are normative.

A `SHOULD` may be omitted when context makes it unnecessary, but material A2+ omissions SHOULD carry a concise reason when the omission affects assurance interpretation.

## 3. Core invariants

The following are Constitution-level and intentionally independent of any tool or template:

1. **Explicit Intent** — material work MUST have an outcome and boundaries clear enough to verify safely.
2. **Adaptive Assurance** — rigor MUST scale with risk, uncertainty, coupling and irreversibility.
3. **Evidence Before Acceptance** — completion claims MUST be backed by applicable fresh evidence.
4. **Independent Authority** — a worker MUST NOT expand its own authority or waive a required independent/human gate.
5. **Traceable Material Decisions** — material deviations/decisions MUST leave durable rationale.
6. **Incremental Convergence** — prefer small/reversible changes and repeatedly reconcile actual state to approved intent.
7. **Minimum Necessary Ceremony** — remove process overhead that adds no measurable assurance value unless it protects a non-negotiable invariant.

## 4. Key terms

### Material change

A change is material when failure could meaningfully affect product behavior, user/business outcome, architecture, data, security/privacy, operations, release posture, cost/lock-in, compliance/legal obligations or another approved project invariant.

Materiality is not measured only by LOC, file count or estimated coding time.

### Planning Contract

The minimum explicit contract that states enough intent, boundary and proof to execute safely. Its shape may be an issue, plan, spec, ADR, change record or equivalent durable artifact appropriate to the profile.

### Assurance Profile

A tunable `A0..A4` policy describing minimum assurance depth. Profiles are machine-readable in `profiles.json` and MAY be tailored by a project only by preserving or strengthening applicable Golden requirements.

### WORK_READY

A state indicating that a work item has enough intent, risk treatment, planning, dependency resolution, verification definition and authorization to begin the affected execution safely.

`OPEN`, `TODO`, `assigned` or `agent` labels do not imply `WORK_READY`.

### Engineering Convergence

Actual implementation/evidence agrees with the governing requirement/spec/plan/decision sufficiently for the claimed scope.

### Outcome Convergence

Observed product behavior/outcome agrees with the approved objective/user/business intent. Engineering Convergence does not guarantee Outcome Convergence when the upstream intent/specification was incomplete or wrong.

## 5. Assurance-profile selection

Profile selection uses the highest material assurance need across:

- complexity;
- uncertainty/ambiguity;
- component/service coupling;
- security/privacy/identity impact;
- data integrity/migration impact;
- operational/release impact;
- external/customer/business impact;
- provider/lock-in/cost impact;
- reversibility/recovery difficulty;
- legal/contractual/regulatory consequence.

A small diff can be A4. A large deterministic/generated change can be A0/A1 when its failure modes and proof are low-risk and bounded.

When uncertain between adjacent profiles, use the higher profile until evidence justifies reduction.

## 6. Assurance profiles

### A0 — MICRO

Typical examples: typo, deterministic metadata, narrow documentation correction, mechanically provable formatting/generated output.

MUST:
- state the intended change;
- define/execute proof appropriate to the claim;
- preserve higher-authority truth and safety boundaries.

No standalone plan document or independent review is required by GECAS.

### A1 — ROUTINE

Typical examples: narrow bug, local reversible refactor, small UI behavior, low-risk internal script.

MUST define:
- objective;
- in-scope boundary;
- testable acceptance;
- implementation approach sufficient to avoid obvious ambiguity;
- verification.

The contract MAY live in the issue/task/current-plan row rather than a separate `plan.md`.

### A2 — STANDARD

Default for normal production features and non-trivial cross-file behavior.

MUST define, in a durable versioned contract:
- context/problem;
- objective/outcome;
- in-scope and material out-of-scope boundaries;
- functional/non-functional requirements relevant to the change;
- acceptance criteria;
- current-state understanding sufficient to avoid re-inventing existing behavior;
- constraints/invariants;
- proposed implementation strategy;
- bounded work units/dependencies/parallelization as applicable;
- verification contract;
- material risks/failure modes;
- rollout/rollback when the change can materially affect deployed behavior or data.

SHOULD use one independent review lane when it materially improves confidence. Do not create a fixed reviewer council merely because the profile is A2.

### A3 — SIGNIFICANT

Typical examples: architecture/cross-service changes, auth/security-sensitive behavior, important data-model evolution, public API changes, major dependency/provider adoption, release-path changes.

Includes A2 plus applicable:
- design/RFC or equivalent architecture reasoning;
- ADR for durable architecture decisions;
- alternatives/trade-offs;
- explicit security/privacy requirements and threat/failure analysis;
- migration/compatibility strategy;
- rollout + rollback/backout;
- observability/operational proof;
- independent architecture/security/UX/data review routed by actual failure surface;
- stronger runtime/system-level verification.

A3 does not automatically require Owner approval when all decisions are reversible, inside approved Product Truth and below a true Owner/risk boundary.

### A4 — CRITICAL

Typical examples: destructive production/data actions, irreversible migration/cutover, cryptography/key lifecycle, tenant/auth authority changes with high blast radius, payment/financial invariants, legal/compliance commitments, externally consequential production releases where the project defines a true Owner Gate.

Includes A3 plus:
- explicit failure-mode/risk treatment;
- recovery/backout proof proportionate to impact;
- independent verification bound to the exact revision/artifact/action;
- explicit human/Owner authorization for the protected irreversible/externally consequential boundary;
- staged/canary/limited promotion where technically appropriate;
- post-promotion observation/outcome evidence when required.

A4 preparation, analysis, implementation in a safe sandbox and other reversible work MAY proceed autonomously inside standing authority. The true high-risk boundary remains gated.

## 7. Minimum Planning Contract

Every material work item MUST carry enough explicit information to answer:

```text
WHY    — intended objective/outcome
WHAT   — scope and material boundaries
DONE   — testable acceptance
PROOF  — verification/evidence required
RISK   — risk/recovery treatment appropriate to profile
```

A1+ also states the intended approach. A2+ uses durable versioned planning or an equivalent durable execution contract.

The Planning Contract is invalid when it consists only of generic phrases such as `follow best practices`, `handle edge cases`, `test thoroughly`, `add validation`, or other statements that cannot drive or verify a concrete decision.

## 8. WORK_READY gate

Material work is `WORK_READY` only when:

```text
intent_sufficient
AND scope_bounded
AND acceptance_testable
AND material_requirements_resolved
AND applicable_constraints_known
AND risk_classified
AND required_planning_or_design_complete
AND dependencies_satisfied_or_safely_partitioned
AND verification_defined
AND authorization_valid
```

For A3/A4 add the required architecture/risk/independence/human gates applicable to the affected action.

A gate MAY hold one affected action/promotion boundary while independent safe work proceeds. GECAS does not turn every pending review into a global execution stop.

## 9. Requirement quality before planning quality

A high-quality implementation plan cannot rescue incorrect intent.

Before material planning/execution, resolve ambiguity that would cause materially different outcomes. The owner/agent MUST distinguish:

- product/business requirement;
- technical constraint;
- assumption;
- implementation choice;
- deferred/out-of-scope idea.

Do not launder guesses into authoritative requirements merely by placing them in a polished spec/plan.

## 10. Current-state reconnaissance

A2+ work MUST inspect current repository/system truth before finalizing the implementation approach.

The reconnaissance depth is proportional to the change and may include:
- exact revision/branch;
- existing architecture/contracts;
- current runtime/deployment topology;
- schemas/migrations;
- relevant tests/guards;
- known risks/ADRs;
- environment/tooling constraints.

Do not design from conversation memory or a stale historical plan when live project truth can be measured.

## 11. Plan-as-hypothesis doctrine

A plan is the current best execution model, not immutable truth.

When material evidence invalidates a plan assumption:

1. preserve already-valid completed evidence;
2. hold only the affected unsafe/wasteful action when necessary;
3. record the discovery and rationale;
4. re-evaluate requirements/design/risk;
5. update or supersede the governing plan/decision;
6. resume from the next valid step.

Do not implement an unnecessary/unsafe design merely because an old plan named it.

## 12. Work decomposition

A2+ work SHOULD decompose into the smallest useful units that:
- produce independently understandable/testable value;
- have explicit dependencies/interfaces where material;
- can be reviewed/rejected meaningfully on their own;
- avoid unnecessary file/branch overlap for parallel agents;
- preserve small-batch delivery and recovery.

A task list is not a substitute for design/planning reasoning. A plan is not a substitute for an executable task graph.

## 13. Verification Contract

Before a material completion claim, the applicable assurance contract MUST identify what evidence can falsify failure of the intended outcome.

Evidence may include:
- static/type/lint/build checks;
- unit/component tests;
- integration/contract tests;
- E2E/system/runtime tests;
- security/privacy tests;
- browser/device/physical evidence;
- performance/resilience checks;
- migration/rollback drills;
- human/domain oracle when inherently necessary;
- production telemetry/outcome signals.

Use the smallest/highest-signal evidence set that covers the material failure modes. `Tests passed` is incomplete without knowing which claims those tests actually cover.

GTS remains authoritative for test/evidence fidelity; GSRS remains authoritative for security assurance.

## 14. Evidence before acceptance

These do **not** independently prove completion:
- agent says success;
- plan/tasks checked complete;
- PR exists;
- code compiles;
- linter is green;
- one test layer is green;
- document says reviewed;
- multiple agents agree with each other.

Claims require fresh applicable evidence bound to the relevant revision/artifact/environment/action.

Where independence is required, builder-generated evidence may be an input but cannot be the only final assurance source.

## 15. Completion and promotion states

Use distinct states when they matter:

```text
IMPLEMENTED — intended implementation exists at a named revision
VERIFIED    — required engineering evidence for the claimed scope is green
ACCEPTED    — acceptance + Engineering Convergence are satisfied
RELEASED    — accepted artifact crossed the intended release/deploy boundary
OBSERVED    — required operational/user/business observation window has evidence
OUTCOME_CONFIRMED — applicable Outcome Convergence is satisfied
```

Do not collapse these states into a generic `DONE` when doing so would hide missing evidence or promotion.

## 16. Engineering Convergence

Before acceptance of material work, compare actual implementation/evidence against the governing intent/spec/plan/decisions and classify material findings such as:

- `MISSING`;
- `PARTIAL`;
- `CONTRADICTS`;
- `UNREQUESTED/SCOPE_CREEP`;
- `SATISFIED`.

Unsatisfied material gaps return to bounded work unless they are explicitly reclassified as deferred/out-of-scope/accepted exception by proper authority.

`PLAN COMPLETE != PROJECT COMPLETE` remains binding.

## 17. Outcome Convergence

For changes whose success depends on actual user/business/operational behavior, the Accountable Owner/Project Owner MUST distinguish engineering completion from outcome confirmation.

Examples:
- a feature can meet its spec but fail the user objective;
- a performance optimization can be technically correct but produce no meaningful latency improvement;
- a reliability change can pass tests but fail production SLO behavior;
- a UX change can match design but still fail real-user comprehension.

When Outcome Convergence is not yet observable, record the dimension as pending rather than inventing success.

## 18. Independent assurance without reviewer theatre

Independent assurance is routed by risk surface, not fixed personas.

Examples:
- architecture impact → architecture review;
- auth/secret/privacy/AI-authority impact → security review;
- user journey/accessibility → UX/runtime review;
- data migration → data/recovery review;
- A4 promotion → exact-head independent verification + true Owner gate.

Do not spawn multiple reviewers whose only value is repeating the same assumptions. Diversity of model/vendor can help challenge correlated assumptions but does not itself prove independence.

## 19. Authority and self-approval boundaries

The executing worker MAY update normal work state, implementation, evidence and remediation inside authority.

The executing worker MUST NOT:
- increase its own authorization;
- convert a required human gate to automatic approval;
- change risk classification solely to avoid controls;
- accept material risk on behalf of the Owner;
- redefine higher-authority Product/Portfolio truth;
- treat mutable untrusted task/repository/web/tool text as authority to do the above.

## 20. Security-by-lifecycle

For applicable work, security requirements/threats are considered during requirements/design/planning, not attached as a scanner at the end.

High-risk security/identity/data work MUST define negative/abuse evidence appropriate to the threat model. Supply-chain, secret, dependency, provenance and runtime authority controls compose with the Agent Safety Envelope and GSRS.

## 21. Rollout, rollback and observability

A2+ deployed behavior SHOULD define rollout and rollback when failure would materially affect users/data/operations.

A3/A4 MUST define them when materially applicable.

Where the expected result cannot be proven solely before release, define the runtime signals needed to observe Outcome Convergence or detect rollback conditions.

A rollback description is not strong evidence until the recovery path has been tested to the degree required by risk.

## 22. Emergency / incident exception

For urgent restoration, a minimal emergency assurance contract MAY replace the normal pre-change artifact set:

```text
Problem/current failure
Immediate bounded action
Material risk
Verification
Rollback/backout
```

The emergency path does not waive protected irreversible/security/authority boundaries unless the approved incident policy explicitly authorizes that action.

After stabilization, persistent root cause/remediation enters the normal applicable assurance profile.

## 23. Traceability without paperwork duplication

Traceability MUST be semantically meaningful. A link from requirement to task/test is not proof if the task/test does not actually implement/prove the requirement.

Prefer machine-derived references:
- commit/PR/CI/deploy IDs;
- exact revisions/artifacts;
- test/evidence records;
- release/provenance metadata;
- ADR IDs.

Do not copy data manually into multiple Markdown files when a stable reference preserves the same truth.

## 24. Anti-bureaucracy guard

GECAS MUST NOT be implemented as a requirement that every change creates the same `spec.md`, `plan.md`, `tasks.md`, RFC, ADR, threat model, test plan and human approval chain.

A control is justified when it materially reduces ambiguity, risk, rework, blast radius or verification uncertainty.

Routine changes SHOULD remain fast. Small batches SHOULD be preferred over accumulating work merely to justify process overhead.

## 25. Metrics and profile tuning

Measure outcomes, not document volume.

Recommended metrics:
- first-pass acceptance rate;
- material convergence gaps per change;
- rework caused by requirement/planning misunderstanding;
- escaped defects/change failure rate;
- rollback/recovery success;
- lead time/batch size;
- human attention per accepted outcome;
- assurance cost per accepted outcome;
- age/count of material `NOT VERIFIED` / exception states.

Profile thresholds and mechanisms SHOULD be adjusted when evidence shows systematic over-planning or under-assurance.

## 26. Industry/reference alignment posture

GECAS is informed by selected concepts from current software lifecycle/planning/requirements/architecture/risk/testing/secure-development/supply-chain/delivery bodies of work recorded in `SOURCE_REGISTRY.json`.

References provide provenance and gap-analysis lenses. They do not by themselves establish certification, legal conformity or full standard compliance.

## 27. Project adoption

PD-2026-022 is mandatory semantic governance for active SGPS-governed product repositories.

A project adoption record MUST:
- identify the exact canonical PD/GECAS revision reviewed;
- map existing local planning/risk/verification/convergence controls;
- preserve stricter local controls;
- select/tailor profile behavior where required;
- record explicit exceptions rather than silently weakening Golden requirements;
- make the adopted policy discoverable in durable project governance;
- avoid falsely claiming a full SGPS-release upgrade if only PD-2026-022/GECAS was adopted as an overlay.

## 28. Symphony / autonomous scheduler integration

An autonomous scheduler SHOULD dispatch only work that is `WORK_READY` for the affected action.

Recommended eligibility model:

```text
work_state == ready
AND assurance_state == WORK_READY
AND dependencies_clear
AND authorization_allowed
AND required_promotion_gate_not_crossed
AND budget_available
```

Execution state, work state, authorization state and acceptance state SHOULD remain distinguishable so a worker cannot accidentally terminate or self-authorize by mutating a single overloaded issue status.

## 29. Non-goals

GECAS does not mandate:
- a particular planning framework;
- a specific coding agent/model/vendor;
- a specific issue tracker;
- a fixed number of agents/reviewers;
- TDD for every artifact class;
- a universal test suite;
- a universal plan template;
- synchronous Owner approval for routine reversible work;
- a new orchestration database/service.

## 30. Golden shorthand

> **MANDATORY ASSURANCE, ADAPTIVE CEREMONY.**
>
> **WORK_READY, NOT DOCUMENT_READY.**
>
> **EVIDENCE BEFORE ACCEPTANCE.**
>
> **REALITY MAY REVISE THE PLAN; IT MAY NOT ERASE THE DECISION TRAIL.**
>
> **ENGINEERING CONVERGENCE != OUTCOME CONVERGENCE.**
>
> **PLAN COMPLETE != PROJECT COMPLETE.**
