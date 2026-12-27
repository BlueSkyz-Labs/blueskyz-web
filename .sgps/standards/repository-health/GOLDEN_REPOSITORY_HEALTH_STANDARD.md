# Golden Repository Health Standard (GRHS) 1.0

**Document ID:** GRHS-2026-08-19  
**Status:** LOCK  
**Applies through:** PD-2026-019  
**Purpose:** keep AI-agent-first repositories understandable, secure, reversible and convergent as generation velocity increases.

## 1. Scope

GRHS governs repository health for source code, dependencies, configuration, tests, generated artifacts, documentation, agent instructions, workflows and other version-controlled delivery assets.

It treats repository entropy as an engineering risk rather than cosmetic housekeeping. The standard is vendor-neutral and applies whether work is performed by Hermes, Codex, Claude Code, another coding agent, a human developer or a mixed team.

GRHS does not authorize speculative rewrites, uncontrolled repository-wide refactors or high-risk deletion. Risk, evidence and reversibility determine the allowed cleanup path.

## 2. Core principles

1. **Continuous hygiene, not indiscriminate cleanup.**
2. **Detect broadly; mutate narrowly.**
3. **Evidence of non-use is required for material deletion.**
4. **Unreferenced does not mean unused.**
5. **Branch-local unused does not mean repository-global unused.**
6. **Unknown runtime usage does not mean safe to delete.**
7. **Generated output follows its generator/source-of-truth lifecycle.**
8. **Small, reversible, coherent changes beat broad cleanup campaigns.**
9. **Externally visible or high-consequence removal is decommissioning, not housekeeping.**
10. **Repository knowledge is operational infrastructure for AI agents; stale instructions are defects.**
11. **Temporary/bypass code that is active is higher priority than harmless dead code.**
12. **Leave the repository healthier and more legible without inventing scope.**

## 3. Entropy classes

Classify meaningful findings before changing them:

- `DEAD` — no required consumer remains.
- `DUPLICATED` — multiple implementations express substantially the same responsibility.
- `STALE` — documentation/configuration/instructions no longer match current truth.
- `TEMPORARY` — temporary scaffolding, experiment or workaround remains after its intended lifetime.
- `PLACEHOLDER` — incomplete/fake behavior is being treated as durable implementation.
- `BYPASS` — temporary security, validation, authorization, policy or safety bypass remains active.
- `SHADOW` — a parallel implementation exists outside the intended canonical path.
- `ORPHAN` — an asset, workflow, dependency, service adapter or file lacks a valid consumer/owner/lifecycle.
- `GENERATED_DRIFT` — generated output and its canonical source/generator disagree.
- `KNOWLEDGE_DRIFT` — agent instructions, ADRs, plans or docs conflict with current Product/Implementation/Runtime Truth.

A static analyzer finding is a candidate signal, not final truth.

## 4. Risk-sized cleanup

### L0 — hygiene

Examples:
- unused imports/locals;
- unreachable trivial branches;
- obsolete comments;
- dead trivial helpers with strong local proof;
- obviously stale test fixture residue.

Default:
`inspect → clean now → targeted verify → continue`.

No Owner approval is required when the change is bounded, reversible and does not alter product behavior or a protected contract.

### L1 — repository cleanup

Examples:
- internal dead module;
- unused runtime/development dependency;
- duplicate internal utility;
- obsolete config/workflow;
- stale feature implementation with bounded blast radius.

Default:
`prove non-use/redundancy → repository reconcile → focused reversible change → build/test → runtime verify when relevant → record evidence`.

L1 should usually be one coherent workstream/PR rather than being mixed into unrelated feature work.

### L2 — safe decommissioning

Examples:
- public/external API or compatibility contract;
- auth/crypto/security boundary;
- billing/entitlement truth;
- production data/infrastructure;
- DB migration/recovery path;
- externally consumed integration;
- destructive or hard-to-reverse removal.

Default lifecycle:
`observe → consumer analysis → replacement/transition → deprecate/disable when appropriate → observe → remove → verify → retain rollback/recovery evidence`.

Owner Gate and independent verification apply where SGPS risk/governance rules require them.

## 5. Evidence-of-non-use ladder

Use only the evidence depth required by the risk.

### RH-E0 — static evidence
Inspect imports, exports, references, call sites, symbols and local reachability.

Suitable for most L0 findings.

### RH-E1 — repository evidence
Inspect applicable:
- routes;
- build/package scripts;
- configuration;
- environment variables;
- feature flags;
- CI/CD;
- cron/jobs;
- tests;
- deployment manifests;
- generated-code sources;
- Product SoT/ADRs/invariants.

### RH-E2 — concurrency and consumer evidence
For material deletion, reconcile applicable:
- default branch;
- branch divergence;
- active PRs;
- active worktrees/agent lanes;
- active implementation plans;
- internal/external consumer contracts.

### RH-E3 — runtime evidence
When static/repository evidence cannot prove non-use, inspect suitable telemetry, logs, traces, runtime routes, job execution, staging/production observation or other environment-bound proof.

### RH-E4 — recovery evidence
For L2, verify rollback, restore, backup, compatibility transition and recovery path appropriate to the blast radius.

Evidence levels are cumulative only when the risk requires them; GRHS does not demand production telemetry for trivial local hygiene.

## 6. Multi-agent reconciliation

AI-agent-first repositories have snapshot risk.

Before material L1/L2 deletion:
- establish exact current revision;
- check relevant default-branch divergence;
- inspect active PR/worktree/agent work when discoverable;
- inspect active plans/handovers that may introduce a consumer;
- do not treat one agent's branch-local reference graph as global truth.

If active concurrent work creates a plausible collision, do not delete blindly. Reconcile ownership/intent first or record the candidate for a later repository-health lane.

## 7. Vibe-generated code promotion

Rapid generation/prototyping is allowed, but material capability is not production-quality merely because it runs once.

Before release/promotion of significant vibe-generated work, reconcile:
1. Product intent and acceptance criteria;
2. architecture/data ownership;
3. temporary/placeholder/bypass residue;
4. duplicated/shadow responsibility;
5. tests and appropriate oracles;
6. security/privacy;
7. runtime evidence;
8. durable repository truth.

Use the semantic progression:

`VIBE GENERATED → RECONCILED → VERIFIED → ENGINEERING VERIFIED`

This is a workstream/release concept, not a per-line label.

## 8. Repository gardening lane

Projects should support a `repository-gardening` capability lane for entropy that should not inflate an unrelated delivery task.

Gardening may be:
- opportunistic — adjacent L0/small L1 hygiene during normal work;
- event-driven — after large feature/architecture/dependency/AI-generated changes;
- signal-driven — when warnings, duplication, stale docs, dependency surface or navigation friction materially rise;
- periodic — lightweight recurring maintenance for actively changing repositories.

Recurring gardening must produce small coherent changes. A scanner may scan broadly, but its result does not authorize blind deletion.

## 9. Repository Health Queue

Material findings that should not be handled immediately may enter a durable queue with:

- `id`;
- entropy class;
- location/scope;
- evidence;
- risk;
- impact;
- disposition.

Allowed dispositions:
- `CLEAN_NOW`
- `GARDEN`
- `OBSERVE`
- `DECOMMISSION`
- `ACCEPT`
- `FALSE_POSITIVE`

Do not create a queue entry for trivial L0 cleanup that can be safely completed immediately. The queue must not become a debt cemetery; active projects should consume or explicitly disposition material entries.

## 10. Priority guidance

Default priority is risk/value based, not LOC based.

Prefer to address:
1. active security/safety bypass or dangerous temporary behavior;
2. vulnerable or unnecessary dependency/runtime exposure;
3. shadow/duplicate implementations that can create divergent truth;
4. obsolete exposed/runtime components;
5. material stale instructions/configuration that misdirect agents;
6. verified dead internal code;
7. cosmetic hygiene.

Product-specific severity can override this order.

## 11. Generated artifacts and provenance

Do not edit or delete generated output blindly.

Determine:
- canonical source;
- generator;
- generation command;
- consumers;
- whether the artifact is committed intentionally.

If generated output is obsolete, change/remove it at the canonical source/generator lifecycle and regenerate/verify as appropriate. A generated file that will immediately reappear is not meaningfully cleaned.

## 12. Documentation and agent-context health

For AI-agent-first development, stale repository instructions are operational defects.

Repository-health review may include:
- root/project `AGENTS.md`;
- pinned SGPS references;
- Product SoT;
- ADRs/invariants;
- active plans/handovers;
- skills/rules;
- README/runbooks;
- generated documentation.

Keep always-on instructions concise. Move procedural detail to progressively loaded skills/docs. Remove or update stale instructions that can cause future agents to regenerate obsolete patterns.

## 13. Dependencies, config and non-code assets

Repository health includes:
- direct/transitive dependencies where the project can act on them;
- package/dev dependencies;
- SDK/provider adapters;
- container/build images;
- CI workflows;
- environment variables;
- flags;
- static assets;
- fixtures/mocks;
- scripts.

Removal requires applicable build/test/runtime verification. Dependency tool output is evidence input, not automatic deletion authority.

## 14. Verification after cleanup

After material cleanup/decommission:
- run targeted regression checks;
- run full applicable verification proportional to risk;
- perform runtime verification where behavior/runtime reachability is material;
- execute security review when the attack surface changes;
- preserve rollback/recovery evidence for L2;
- update durable truth if canonical behavior/architecture changed.

A cleanup is not complete merely because the repository builds.

## 15. Code Health Delta

Use a directional assessment:

- `IMPROVED`
- `PRESERVED`
- `DEGRADED`

Possible evidence includes:
- reduced unnecessary dependency/attack surface;
- reduced duplicate responsibility;
- reduced stale/temporary/bypass residue;
- fewer warnings;
- improved navigation/legibility;
- preserved or improved tests/runtime behavior.

Do not use file count, LOC reduction or cleanup quota as a target. Metrics are guardrails, not incentives to delete code.

## 16. Agent authority and safety

GRHS never overrides the Agent Safety Envelope.

Agents may autonomously perform bounded L0 and reversible/evidenced L1 work within task authority.

Before declaring a cleanup blocked by permission/capability, follow SGPS environment policy:
`inspect → check → attempt safe authorized action → observe actual result → request approval/elevation when required`.

Unknown capability is not unavailable.

L2/high-consequence actions follow existing SGPS Owner Gates. Instructions alone are not enforcement; tool permissions, branch protections, tests, runtime evidence and review remain the safety layers.

## 17. Minimum durable evidence for material removal

For material L1/L2 cleanup, record as applicable:

- `Removed/Changed`
- `Why`
- `Entropy class`
- `Risk tier`
- `Evidence of non-use/redundancy`
- `Repository/concurrency reconciliation`
- `Verification`
- `Runtime impact`
- `Rollback/recovery`
- `Code Health Delta`
- remaining uncertainty / `NOT VERIFIED`

L0 hygiene does not require a paperwork artifact when the diff and test evidence are self-explanatory.

## 18. Anti-patterns

Reject:
- `zero references → delete`;
- branch-local evidence presented as global non-use;
- repo-wide cleanup every session;
- large unrelated refactor hidden inside feature delivery;
- deleting migration/recovery/compatibility code because it is old;
- removing dependencies without rebuilding/testing;
- manually deleting generated output without tracing provenance;
- moving questionable code into `/old`, `/backup`, `/legacy-backup` instead of deciding its lifecycle;
- keeping proven dead attack surface forever “just in case”;
- cleanup quotas or LOC targets;
- scanner-only self-certification;
- AI-generated implementation/test/review acting as the sole independent proof for L2.

## 19. Adoption

GRHS is introduced by PD-2026-019 as a compatible SGPS MINOR capability.

Existing projects do not silently inherit it. Adoption uses the normal SGPS flow:

`DIFF + IMPACT → MANDATORY / RECOMMENDED / NO_IMPACT → ADOPT / DEFER / EXCEPTION → PIN → VERIFY`.

When adopted, projects should use the pinned GRHS snapshot and `repository-gardening` skill. Product-specific stricter requirements remain stricter.
