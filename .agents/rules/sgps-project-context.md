# Generated SGPS project context — DO NOT EDIT

Canonical instructions are in the repository root `AGENTS.md` and pinned `.sgps/BASELINE.md`. Read those before modifying the project. Product Source of Truth and ADRs have the precedence defined there.

## Portable SGPS invocation

When an instruction contains canonical `SGPS:Experience` or compatibility alias `SGPS:BPXS`, resolve it from the project's effective SGPS context and adoption material. Do not infer unresolved SGPS identifiers from model knowledge.

`SGPS:Experience FULL` resolves canonical ID `sgps.standard.portfolio-experience` and means: `RESOLVE → MEASURE → AUDIT → RED-TEAM → MAP PRODUCT TRUTH → PLAN → IMPLEMENT → VERIFY → CONVERGENCE AUDIT`, preserving higher-authority Product Truth, stricter local rules and the Agent Safety Envelope.

`SGPS:BPXS FULL` MUST remain accepted as a backward-compatible alias with identical semantics. Canonical prompts and automation SHOULD prefer the Owner-selected invocation `SGPS:Experience FULL` unless explicitly superseded.

If project SGPS context cannot be resolved, report `SGPS_CONTEXT_NOT_RESOLVED`. If the Experience standard cannot be resolved from the effective context, report `SGPS_STANDARD_NOT_RESOLVED: sgps.standard.portfolio-experience` instead of guessing.

Use `.agents/skills/` for task-specific generated skill adapters. Do not create a competing policy source inside Antigravity.
