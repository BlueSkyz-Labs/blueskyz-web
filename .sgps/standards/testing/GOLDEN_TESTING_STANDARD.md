# Golden Testing Standard — GTS 1.1

**Document ID:** GTS-2026-08-18  
**Status:** LOCK  
**Principle:** Quality risk → verification strategy → sufficient execution environment → executable evidence → runtime truth.

## 1. Purpose

Testing is a verification fabric across the lifecycle, not a phase after coding. A green suite is evidence only for the risks, environments and oracles it actually covers. The environment used to produce evidence is part of the evidence boundary.

## 2. Quality contract

Every project maintains `docs/testing/QUALITY_CONTRACT.json`. It selects risk tier, GTS profiles, relevant quality attributes, critical invariants/journeys, execution lanes and evidence rules. Quality objectives trace to Product SoT, invariants, ADR/security requirements and runtime SLOs; tools never define Product Truth.

Before executing a lane, the task owner also identifies the Minimum Sufficient Test Environment needed to prove the applicable claims. This is an execution decision derived from the Quality Contract and task risk, not a universal tool list.

## 3. Atomic test registry

Every material automated/manual verification has a stable `TST-*` ID with applicability, risk, layer, oracle, lane, procedure, expected observation, owner, review date and traceability references. Prefer one authoritative machine-readable registry over duplicated checklist spreadsheets.

## 4. Layers and oracles

Layers: static, unit, component, integration, contract, E2E, non-functional, runtime. Choose the smallest/highest-signal layer that proves the risk with sufficient fidelity. Use real/runtime-native dependencies where mocks would hide material behavior; preserve hermetic isolation where possible.

Oracles may be example, invariant, property, metamorphic, differential, fuzz, security/accessibility rule, threshold, human, grader or runtime signal. When a direct expected-output oracle is weak, use independent properties/relations/differential references rather than vague snapshot approval.

A pending human/user/manual oracle remains `NOT VERIFIED` for that evidence dimension. It blocks only a release, promotion, phase-exit or acceptance claim that explicitly requires that evidence; it does not automatically block unrelated or dependency-independent engineering work.

## 5. Execution lanes

- **FAST** — every material change; static/unit/component and cheap high-signal checks. Target fast developer/agent feedback; budget is project-declared, not a universal SLA.
- **CONFIDENCE** — change candidate/PR; integration, contract where applicable, critical E2E, security/accessibility smoke.
- **DEEP** — risk-triggered or scheduled; mutation, broader property/fuzz, performance, deeper security/resilience.
- **RUNTIME** — deployed or runtime-representative environment; smoke, synthetic/canary and observable invariant/SLO evidence.

Do not run every expensive test on every edit merely for ceremony. Test selection may use affected scope and risk, but critical cross-cutting invariants must never be silently excluded.

## 6. Reliability and flake

Retries are diagnostic, not evidence laundering. A test that fails then passes is `FLAKY`/`NOT VERIFIED` until dispositioned. Quarantine requires owner, reason, expiry/review and must not silently satisfy a release gate. Fix isolation, timing/state/environment causes rather than normalize retries.

## 7. Test-quality controls

Code coverage is diagnostic, never a release proof by itself. For high-risk logic use stronger test-of-test techniques where applicable:

- property-based testing for invariants and large input spaces;
- scoped mutation testing to reveal weak oracles/assertions;
- fuzzing for parsers, untrusted inputs, state machines and security boundaries, with reproducible seed/corpus/crash artifacts promoted to regression tests;
- metamorphic/differential testing when the oracle problem prevents trustworthy exact-output assertions.

No universal 100% coverage, mutation or fuzz target exists.

## 8. Security, accessibility, performance and UX runtime

Use current stable references by profile: OWASP ASVS for web/API; MASVS/MASTG for mobile; WCAG/ACT for accessibility; NIST SSDF for secure-development context. These are verification references, not automatic compliance claims. Performance thresholds must be tied to calibrated budgets/SLOs; an arbitrary threshold can create false PASS/FAIL signal.

For browser-capable Web/PWA/UI work, a sufficient runtime lane normally uses a real browser engine where layout, navigation, focus, responsive behavior, console/runtime failures or accessibility are material. Playwright/Chromium, screenshots, traces, console checks, axe and Lighthouse are possible implementations when relevant; visual polish or static inspection never substitutes for functional runtime proof.

## 9. AI/agent evals

AI-generated implementation + AI-generated test/grader is not independent evidence. High-risk agent/AI behavior records dataset/case version, model/runtime/harness identity, grader/oracle, repeated trials where stochasticity matters and concrete evidence. Critical model graders require calibration against deterministic or expert/human references. Broken/underspecified evals are quarantined and repaired rather than optimized against.

For claims requiring independent verification, the verifier must be sufficiently separate from the builder to challenge the claim rather than merely repeat the builder narrative. Bind independent verification to the exact revision/artifact and stated risk/acceptance contract. A different vendor/model may add diversity but is not required by itself.

## 9A. Non-blocking verification and promotion gates

Required verification is normally a **target-specific promotion gate**, not a global execution stop.

Use these semantics:

- `EXECUTION_STOP` — no further safe, material, in-scope work can proceed, or an explicit bounded/assessment session has legitimately ended.
- `PROMOTION_GATE` — a specific target cannot cross a merge/release/deploy/cutover/phase-exit/acceptance boundary until required evidence exists.
- `VERIFICATION_PENDING` — evidence is still pending for the affected claim; the claim is non-PASS, but unrelated/dependency-independent work may continue.
- `FEEDBACK_CHECKPOINT` — human/user feedback is requested to improve Product Truth or acceptance; it is non-blocking unless formal acceptance was explicitly defined as a promotion gate.

When independent verification is required:

1. bind the target to an exact revision/artifact;
2. execute or dispatch the verifier lane when available;
3. keep the affected target `VERIFICATION_PENDING` until evidence returns;
4. hold only the affected promotion boundary;
5. continue safe, material, dependency-independent work;
6. if the reviewed target materially changes, re-evaluate evidence applicability and reverify the changed scope when required.

A verifier `FAIL` triggers remediation and re-verification when within scope; it does not automatically require Owner intervention. A verifier unavailable/pending remains `NOT VERIFIED`, never PASS.

> **GATES BLOCK PROMOTION, NOT PROGRESS.**

## 9B. Owner/user milestone feedback

Owner/user testing is a product-feedback oracle, not default synchronous QA for every task.

At major user-visible milestones, provide a concise feedback checkpoint with exact revision/build, material changes, primary journey test steps, known limitations and the feedback areas that would be most valuable. Continue development immediately on safe, material, justified work instead of waiting for feedback.

If feedback arrives later, classify it as appropriate (bug/regression, UX issue, preference, new requirement, acceptance change or strategy decision) and reconcile Product Truth/plan state. Absence of feedback means only that user-validation evidence is pending for that dimension.

Formal UAT/Owner acceptance blocks promotion only when Product Truth, contract/regulation or an explicit Owner Gate requires it. Even then, continue unrelated or dependency-independent engineering work while acceptance is pending.

## 10. Evidence and release truth

Final engineering evidence remains `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE`. Reliability is separate (`STABLE / FLAKY / QUARANTINED`). Runtime/device/production claims require evidence from that environment class. Missing evidence never becomes PASS because a tool, agent or retry says so.

Evidence level/scope describes what may truthfully be claimed; it does not by itself define an execution stop. `NOT VERIFIED` may hold a specific promotion/claim boundary while the Accountable Owner continues other safe in-scope work.

Completion evidence for material verification states the execution environment, exact revision, relevant runtime/toolchain versions, bootstrap/install actions, services actually started, commands/tests actually executed, pass/fail/skip disposition, runtime paths exercised, evidence artifacts where relevant, known limitations, untested platform-specific areas and remaining blockers.

## 11. Tool neutrality

Playwright, Workers Vitest/workerd harness, Testcontainers, Pact, k6, fast-check/Hypothesis, Stryker, fuzzers, Docker and platform CLIs are recommended implementations for applicable profiles, not Golden dependencies. SGPS defines capability/evidence contracts so tools can change without changing the standard.

A named coding agent, cloud coding worker, CI provider or physical workstation is likewise not a Golden dependency. Named environments are implementations of the generic Execution Environment contract.

## 12. Deferred by default

Central test-management platforms, mandatory GitHub Actions, whole-repo mutation on every change, blanket chaos engineering, mandatory Pact broker, model-based testing (the relevant ISO/IEC standard is now published, Owner read-back 2026-10-22; adoption stays deferred by default until a decision promotes it), vendor-specific AI-eval platforms and bulk installation of every possible test tool are not baseline requirements.

## 13. Execution Environment

An **Execution Environment** is any environment that can safely provide the capabilities required to implement or verify a task. It may be a developer workstation, agent-local environment, cloud coding worker, CI/self-hosted runner or future equivalent. `local` describes proximity/topology only when useful; it does not mean “physical local machine” and it does not identify a vendor.

Before implementation/verification relies on an environment, detect as applicable:

1. project stack and repository instructions;
2. required runtime versions;
3. package manager/build tooling;
4. required application/infrastructure services;
5. existing test infrastructure and lane commands;
6. missing testing/simulation/platform tools;
7. environment safety/permission/network/container/device constraints.

Do not assume a test/runtime dependency exists merely because another worker had it.

## 14. Environment bootstrap and Minimum Sufficient Test Environment

Environment bootstrap is part of delivery when allowed by the Agent Safety Envelope and task authority. If an applicable runtime/test component is missing and can be safely installed in the current environment, install/bootstrap it, verify its version and continue; “tool not preinstalled” is not a valid reason to skip the gate.

After reconnaissance choose the **Minimum Sufficient Test Environment**: the smallest environment that has enough fidelity to prove the current task’s material claims. Examples may include the repository runtime/package manager, database/cache/queue or local service dependencies, browser engine, platform CLI/bindings and selected security/accessibility tooling. Prefer reproducible disposable containers/services when they materially improve fidelity and isolation, but do not introduce Docker or containers merely for ceremony.

Bootstrap actions may include installing task-scoped development/test/browser dependencies, pulling disposable images, starting local services, applying test migrations, seeding deterministic test data and creating temporary non-production test configuration. Ephemeral setup must not silently alter production behavior, weaken security gates or persist secrets/private production data.

## 15. Simulation environment and fidelity

Preferred verification flow when applicable:

```text
Repository + exact revision
→ environment detection
→ minimum-sufficient bootstrap
→ infrastructure/service startup
→ database migration
→ deterministic seed
→ application startup
→ runtime smoke
→ FAST
→ CONFIDENCE
→ risk-triggered DEEP
→ browser/API/integration/security/accessibility checks
→ independent verifier lane where required
→ RUNTIME evidence
→ PASS / FAIL / NOT VERIFIED / NOT APPLICABLE
```

Simulation is useful only at the fidelity it actually provides. A mock database does not prove database concurrency; a mocked identity provider does not prove live federation; a browserless renderer does not prove responsive layout; an emulated platform does not prove physical-device behavior when device hardware is material. Select real dependencies or higher-fidelity simulation whenever a lower-fidelity substitute would hide the risk being claimed.

## 16. Platform-capable verification and mobile limitation

Do not assume every cloud/Linux runner supports Android or iOS simulation.

- Android emulator/device gates run only where the required emulator/device stack genuinely works. Otherwise execute all environment-appropriate checks and defer the Android-specific gate to a capable worker/device.
- iOS Simulator/device gates require a macOS/Xcode-capable environment as applicable.
- Physical-device claims require physical/device-class evidence when hardware/runtime behavior is material.

For every platform gate record one of: `PASS` in the current capable environment, `NOT VERIFIED` with explicit deferred capable environment, `FAIL`/blocked with root cause, or `NOT APPLICABLE`. Never drop a platform gate and then claim production readiness.

A missing platform/device gate holds only the claims/promotion boundaries that require that evidence. Continue other dependency-independent engineering work when safe.

## 17. Bootstrap/test failure policy

When bootstrap, infrastructure startup or verification fails:

1. preserve the failing observation;
2. determine the root cause rather than weakening the test;
3. repair when within task scope and authority;
4. rerun the affected and required downstream gates;
5. retain evidence of the final disposition;
6. continue dependency-independent planned work when the failure does not make that work unsafe or invalid.

If the environment cannot satisfy an applicable gate, report the exact limitation as `FAIL` or `NOT VERIFIED` and hand the unresolved gate to a capable execution environment. Do not replace a meaningful real/integration/runtime gate with a mock or a lower-fidelity check merely to create PASS. The unresolved gate does not become a global stop unless no other safe, material, in-scope work remains.
