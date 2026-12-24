---
name: integration-verification
description: Diagnose integration evidence and required-check drift.
version: 1.0.0
---

# Integration Verification

Use this procedure when a PR is red/blocked, a branch is stale/diverged, CI/provider behavior is ambiguous, a required check is missing, or integration evidence may not bind the actual landing candidate.

Canonical authority: `decisions/SGPS-DEC-2026-005-integration-verification-truth.md` plus GECAS/GTS/GSRS and stricter project-local governance.

## 1. Resolve live integration truth

Record repository, intended integration branch, current base SHA, PR head SHA, merge-base/divergence, synthetic/test merge or merge-group SHA when available, stacked dependency topology and project delivery-plane contract.

Never diagnose from stale screenshots/plans/previous green runs when live state is measurable.

## 2. Inspect the evidence producer

For every blocking/important check determine producer/provider, trigger/event, tested SHA/topology, environment/runtime, substantive commands, diagnostic continuation behavior, final aggregate semantics, artifact/log availability and whether protection actually requires it.

Do not infer a required check from its name alone.

## 3. Classify RED before fixing

Choose the narrowest truthful primary class:

`PRODUCT_CODE_FAILURE | TEST_FAILURE | TEST_CONTRACT_DRIFT | INTEGRATION_CONFLICT | DEPENDENCY_FAILURE | CI_INFRA_FAILURE | NATIVE_RUNNER_FAILURE | EXTERNAL_CAPABILITY_FAILURE | REQUIRED_CHECK_MISCONFIGURATION`

Preserve the failing observation and exact revision before remediation.

## 4. Test-contract drift route

If Product Truth/design/architecture intentionally moved:

1. identify each failing invariant;
2. keep it if still authoritative and move the oracle to the new surface;
3. replace with compatibility/negative/new-contract proof when superseded but still materially risky;
4. delete only dead tests with no approved invariant/regression value;
5. rerun targeted and applicable downstream verification.

Never bulk-delete failures for green.

## 5. Product/implementation failure route

Reproduce with the smallest valid evidence, apply normal TDD/repair discipline, rerun the failing test, rerun affected downstream gates, then bind final evidence to the current candidate SHA.

## 6. Provider/runner failure route

When the lane fails before valid product evidence:

- classify provider/environment failure separately;
- repair it when within scope;
- use an authorized equivalent-capability lane when it provides required fidelity;
- otherwise leave evidence `NOT VERIFIED` and hold only the affected promotion boundary;
- never replace a meaningful gate with a lower-fidelity mock merely to manufacture PASS.

## 7. Required-check drift route

Before deleting/renaming/moving a check producer:

1. inspect branch protection/rulesets/promotion configuration when accessible;
2. identify required check name and expected source/app where applicable;
3. verify successor producer topology coverage;
4. change producer and protection together when authorized;
5. if protection is inaccessible, record the exact admin residual `NOT VERIFIED`/blocked;
6. if a required check has no live producer, classify `REQUIRED_CHECK_MISCONFIGURATION`.

Do not retain forbidden/obsolete CI only to keep merge UI green.

## 8. Stacked/stale PR route

A stacked PR requires a real dependency. Before final promotion, ensure the intended parent is represented in the landing state, retarget/rebase as appropriate and re-evaluate evidence invalidated by base movement.

For stale/diverged branches, compare to current integration truth. Close as superseded when valid outcomes already landed elsewhere and merging would reintroduce obsolete state.

## 9. Convergence record

Report:

```text
BASE_SHA
HEAD_SHA
LANDING_CANDIDATE_SHA / NOT_AVAILABLE
TOPOLOGY
DELIVERY_PLANE
PRIMARY_FAILURE_CLASS
SECONDARY_FAILURE_CLASS / NONE
ROOT_CAUSE
REMEDIATION
TARGETED_EVIDENCE
INTEGRATION_EVIDENCE
REQUIRED_CHECK_PRODUCER_STATE
NATIVE/EXTERNAL EVIDENCE
RESIDUAL PROMOTION GATES
```

Use `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE` exactly. A red UI badge is never sufficient root-cause evidence by itself.