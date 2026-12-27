---
name: testing-strategy
description: Design risk-based testing, environment and evidence.
version: 1.1.1
---

# Testing Strategy

Use when a feature, migration, architecture change or release needs a verification strategy.

1. Read the pinned `.sgps/standards/testing/GOLDEN_TESTING_STANDARD.md` and project `docs/testing/QUALITY_CONTRACT.json`.
2. Trace material Product SoT requirements, invariants, security/privacy constraints, critical journeys and runtime SLOs to atomic `TST-*` records.
3. Audit the candidate Execution Environment: required runtime versions, package manager, infrastructure/services, current test stack, missing tools, browser/container/device capabilities and safety constraints.
4. Define the **Minimum Sufficient Test Environment** needed for the current risks. Bootstrap missing applicable tooling/services when safe and permitted; do not install a maximal tool stack by habit.
5. Select the smallest layer/oracle with enough fidelity; do not default to E2E or mocks by habit. Use real dependencies or sufficiently faithful simulation when database/cache/queue/auth/provider/platform behavior is material.
6. For high-risk logic consider property testing, scoped mutation and fuzz/metamorphic/differential techniques where they materially strengthen the oracle.
7. Keep FAST feedback cheap/reliable; move expensive deep verification to risk-triggered DEEP rather than skipping it or running everything on every edit.
8. For browser-capable UI, include real-browser runtime checks when responsive/layout/focus/navigation/accessibility/runtime-console behavior is material.
9. Treat mobile/platform evidence as environment-class specific. Unsupported Android/iOS/device gates are explicitly deferred as `NOT VERIFIED` to a capable runner/device rather than omitted.
10. Record environment/revision/toolchain/bootstrap/services/evidence/reproduction identity. Runtime claims require runtime-class evidence.
11. Treat retry-pass as flaky/non-PASS until dispositioned. Quarantine is temporary, owned and reviewable.
12. AI-generated tests/graders are untrusted until independently grounded; critical AI evals require calibrated oracles and exact harness/model identity.
13. If bootstrap/test execution fails, preserve the observation, diagnose root cause, repair/re-run when in scope and never replace a meaningful gate with a weaker mock merely for PASS.
14. Finish by updating project Test Registry/Test Evidence and state all `NOT VERIFIED` gaps explicitly.
