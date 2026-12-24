---
name: repository-gardening
description: Maintain repository health and safely decommission entropy.
version: 1.0.0
---
# Repository Gardening

Use this skill for repository-health cleanup, dead/duplicate/stale/temporary/shadow/orphaned artifacts, dependency/config residue, stale agent instructions or safe decommissioning.

## 1. Reconstruct current truth

- Record exact branch/revision and Execution Environment.
- Read pinned GRHS, Product SoT, ADRs/invariants and active plan/handover.
- For material cleanup inspect relevant GTS/GSRS requirements.
- In multi-agent work, discover relevant active branches/PRs/worktrees/lanes when available.
- Treat scanner/static/model/tool output as candidate evidence, not deletion authority.

## 2. Classify entropy

Use GRHS classes:

`DEAD / DUPLICATED / STALE / TEMPORARY / PLACEHOLDER / BYPASS / SHADOW / ORPHAN / GENERATED_DRIFT / KNOWLEDGE_DRIFT`.

Prioritize active bypass/temporary risk and unnecessary runtime/dependency exposure above harmless cosmetic residue.

## 3. Risk-size

- **L0:** bounded hygiene; clean immediately when evidence is strong and change is reversible.
- **L1:** focused repository cleanup; prove non-use/redundancy and verify.
- **L2:** decommissioning; use consumer/recovery/runtime evidence plus Owner Gate/independent verification where required.

Do not expand an unrelated task into repo-wide refactoring. Record material candidates for a repository-health workstream instead.

## 4. Prove before material deletion

Use only the evidence depth required by risk:

1. static references/reachability;
2. repository/config/routes/jobs/build/flags/tests/Product Truth;
3. default-branch/concurrent PR/worktree/plan consumers;
4. runtime telemetry/behavior when applicable;
5. rollback/recovery for L2.

Hard rules:

`Unreferenced ≠ unused.`  
`Branch-local unused ≠ repository-global unused.`  
`Unknown runtime usage ≠ safe to delete.`

Generated output requires provenance tracing to its canonical source/generator.

## 5. Execute

For bounded authorized work:

`inspect → reconcile → change/delete/simplify → targeted verify → full applicable verify → runtime verify when material`.

Prefer small coherent changes. Git history is rollback for source; do not create `/old` or `/backup` cemeteries unless an actual deprecation transition requires them.

If tooling is missing, follow SGPS environment policy. Never assume permission/capability failure before checking/attempting the safe action and requesting approval/elevation when actually required.

## 6. Vibe-generated promotion check

For significant AI/vibe-generated work before release, inspect:

- product intent/acceptance;
- architecture/data ownership;
- temporary/placeholder/bypass residue;
- duplicate/shadow responsibility;
- tests/oracles;
- security/privacy;
- runtime evidence;
- durable repo truth.

Do not equate “runs once” with engineering verification.

## 7. Evidence and handover

For material L1/L2 work record as applicable:

- removed/changed;
- why;
- entropy class;
- risk;
- proof of non-use/redundancy;
- concurrency/consumer reconciliation;
- verification/runtime evidence;
- rollback/recovery;
- `Code Health Delta = IMPROVED / PRESERVED / DEGRADED`;
- remaining uncertainty / `NOT VERIFIED`.

If current environment genuinely cannot finish after capability/permission checks, complete independent work and produce a self-contained handoff to a capable agent/environment. Manual action is only for genuinely human-only steps.
