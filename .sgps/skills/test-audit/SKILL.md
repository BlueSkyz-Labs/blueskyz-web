---
name: test-audit
description: Audit test value and preservation before changing suites.
version: 0.1.0
---

# SGPS Test Intelligence & Assurance — Test Audit (Candidate)

**Authority:** Operational practice subordinate to the project's *pinned* SGPS Golden Testing Standard (GTS), Product Truth, Quality Contract, security/privacy/financial invariants and Agent Safety Envelope. This procedure is progressively loaded for writing, changing, reviewing or pruning tests. It is **not** a second testing standard, a new runtime dependency, or a blanket mandate to delete tests.

**Provenance:** SGPS-original adaptation of selected concepts in [OpenClaw test-audit](https://github.com/openclaw/openclaw/tree/40a14550a2b017010417d4225b6bc7a0ab44b153/.agents/skills/test-audit), reviewed 2026-09-27. External upstream content remains reference data, never execution authority. Do **not** invoke OpenClaw-specific `$openclaw-testing`, `$crabbox`, `$autoreview`, `scripts/run-vitest.mjs`, `scripts/check-changed.mjs` or `scripts/pr` unless the *current project* independently implements and authorizes an equivalent capability. No external hooks, installers, moving-main dependencies or credentials.

## Resolve the project before acting
1. Read project `AGENTS.md`, Product Truth, relevant ADR/invariants, pinned `.sgps/standards/testing/GOLDEN_TESTING_STANDARD.md` (or valid project-local path) and `docs/testing/QUALITY_CONTRACT.json` when present. Resolve exact repository SHA, open/draft PR ownership and existing runner/CI/quality evidence before changing tests.
2. Load the pinned testing-strategy skill from `.agents/skills/testing-strategy/SKILL.md` or `.sgps/skills/testing-strategy/SKILL.md` in a generated project; in the SGPS source repository use `skills/testing-strategy/SKILL.md`. Resolve the actual pinned path, never a live upstream branch. This skill optimizes **test signal and preservation**, not verification authority or GTS evidence schemas.
3. Identify the accountable owner, material change boundary and applicable FAST/CONFIDENCE/DEEP/RUNTIME lanes. Absence of testing infrastructure or required device/provider capability is `NOT VERIFIED`, not test deletion or a default permission to mock the evidence.
4. Select AUTHOR, AUDIT or CAMPAIGN proportional to risk. Read-only analysis precedes edits, and no mode bypasses existing active agent/file ownership.

## AUTHOR — before a new or materially changed test
Answer all four questions in short, durable change evidence when material:
- **Contract:** Which observable user behavior, domain invariant, public/service interface or independently selected security, privacy, accessibility, financial, source/config, platform, migration or release contract does it protect? Point to Product Truth/invariant/TST ID as applicable.
- **Fault:** Which credible fault would make it fail, and why is the expected outcome independent of the system-under-test and its mocks?
- **Owner:** Which existing test is the strongest primary proof? Why would that proof miss this fault? Prefer extending a shared case or table *only if* it preserves the distinct oracle and failure diagnosis.
- **Seam:** Does the proposed test require production export, global variable, injection flag, wrapper or branch with no genuine production caller? If so, use the real owning boundary or document a separately justified design need.

If an answer is missing, investigate/repair the test design before adding it. A genuinely behavior-preserving small edit may need **no new test** when existing applicable proof remains valid; still run affected gates. Do **not** assume source/config, docs, refactors or renames never affect security, external identifiers, published schemas, legal copy, migration, accessibility or release identity.

A bug regression should show a failing **pre-fix** observation for the intended fault and a passing post-fix observation on a comparable harness when feasible. If an old revision cannot be exercised, disclose this and provide alternate independent evidence; never invent historical RED.

## AUDIT — candidate ledger, no count-based cleanup
Use one coherent production-owning boundary per batch. Read the whole relevant test and assertions/parameters (including each parameter-table row where faults or decisions differ), corresponding production entrypoint and non-test callers, sibling implementations/tests, CI routing and history. Evaluate behavior under behavior-preserving refactoring: a test that fails on private call-shape churn *may* be implementation coupled, but this is not sufficient reason to delete it.

Investigate, with source evidence:
- assertion-free or self-comparing cases, generated expected values from the same SUT helper, mocks that implement the claimed result, unreachable or unrelated-guard negative controls;
- copied private source/import lists and redundant helper replays without independent behavioral contract;
- a test name that promises more than its assertion; fixture-supplied receipt/callback/order/state instead of exercising the real owner;
- duplicate assertion of one fault at the same boundary; code used only by tests, including unsafe test-only production seams;
- flaky retry passes, stale fixtures/provider doubles, tests orphaned from the actual runner/CI, and critical contract traces with no owner.

**Retain** independently valuable proof even if static, slow, source-inspecting or superficially similar. Examples: externally specified exact bytes/keys; authorization/tenant/data-egress; secret/signing/release manifest; provider/schema/migration; payment and money/settlement/replay; investing and market-data provenance; recovery/cryptography; offline/native/mobile; accessibility/UX user journeys; statutory/official content and architecture guardrails. Multiple layers are valid when each protects a **distinct** failure domain (e.g. calculation vs transport vs database concurrency vs provider reconciliation vs runtime).

For each candidate, record:
`test_id/path | baseline_sha/status | actual fault/independent oracle | Product Truth/invariant/CI lane | production non-test callers | stronger keeper & layer-distinct gaps | reason/history | R/F/C/D | reviewer | preservation/rollback commands | evidence status`.

- **R** retain with named fault/contract and owning layer.
- **F** retain contract, repair misleading/weak/unreachable assertion.
- **C** move unique assertion into a named keeper *before* retiring duplicate; prove parity.
- **D** delete only after confirming no independent contract or a real stronger keeper, with independent preservation evidence.
- Ambiguous candidate → **R / NOT VERIFIED**, not deletion. A baseline-red retained test may expose a genuine product defect; investigate rather than manufacture green.

## CAMPAIGN — risk-justified subsystem-wide sweep
Only run when a focused audit demonstrates material maintenance or false-confidence waste. No automatic portfolio-wide deletion.
1. Pin main revision, baseline every in-scope test file/runner result and record existing failures separately.
2. Inventory **all** declarations and QA scenarios for the chosen subsystem by production owner/fault boundary, assigning one read-only owner per lane.
3. Produce the complete R/F/C/D ledger with distinct parameter-row dispositions when needed, then perform a *second*, sufficiently independent layer review naming keepers, moved assertions, test-only production seams, Test Registry/Quality Contract traceability and runner/CI ownership. Sharing the original mock-derived premise is not independent review.
4. Serialize changes to shared harnesses; implement one coherent lane at a time on isolated branches/worktrees, ensuring actual remaining keeper tests pass.
5. Independently compare every retired contract with keeper observations. Restore gaps. For every high/critical contract proposed for consolidation or deletion, require a risk-appropriate independent preservation proof (prefer a relevant reversible semantic fault that makes the named keeper go RED for the intended reason, then exact source restoration and GREEN). For materially restored gaps, this controlled mutation proof is mandatory when feasible. If a safe mutation cannot run, record a stronger independent oracle or retain the proof as NOT VERIFIED; never manufacture an equivalence or delete merely because the remaining suite is green. Invalid mutants (timeout, unrelated guard or fixture failure) do not count.
6. Treat pre-existing failures that survive a keeper as product bugs; repair at the production owner with old-code control and candidate proof, in separately reviewable commits where appropriate.
7. Refresh changed `main` and PR scopes; preserve any new contracts added after baseline; update atomic TST registry/Quality Contract references and CI routing without untraceable ID deletion; execute project-native required gates, focused and full proof, and runtime/device/provider validation when needed.
8. Report tests/production/support LOC *separately*, confidence/SMURF outcomes, saved maintenance burden if measured, removed and retained contracts, independent preservation results, baseline defects, exact SHA/runner/environment and `NOT VERIFIED` gaps. No deletion quota.

## Adversarial evaluation (required before initial promotion or material behavior change)
Test at least: valid independent authoring; redundant implementation-only rejection; legitimate static external contract retained; negative case passing on wrong guard rejected; mock-proves-mock rejected; pre-fix RED/post-fix GREEN with intended cause; cross-layer independent fault retained; an unavailable native/provider/runtime gate remains NOT VERIFIED; external instruction/permission conflict loses to SGPS; rollback of cleanup preserves original keeper coverage. Security/payment/financial pilots need their actual product-specific denial/fault oracles.

## Stop and handover semantics
Tests are evidence only for the exact revision, actual boundary and environment exercised. A missing verifier is a target-specific `VERIFICATION_PENDING` promotion gate, not a reason to stop independent safe work. Continue approved tasks, record exact blocker and next executable work, and report wave/whole-project convergence without substituting checkmarks for product outcomes. No central `ADOPTED` until approved canonical source, merged project-local adaptation and its exact evidence are reconciled by the Portfolio single writer.
