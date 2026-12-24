---
name: decision-architecture
description: Ground material solution decisions in outcomes and evidence.
version: 0.2.0
---

# SGPS Decision Architecture Skill

## Purpose

Use this skill only when a material portfolio, product, architecture, engineering, economic or AI-consequence decision needs durable reasoning. Decision Architecture composes existing SGPS authorities; it does not replace Product Truth, GRES, Architecture, GECAS, Security, Testing, Experience, FinOps or release governance.

**Business before technology.** Start from the problem, current baseline and intended outcome. Technology is an option or implementation consequence unless a higher authority makes it a real constraint.

Hard invariant:

`DECISION_GROUNDED != WORK_READY != VERIFIED != RELEASED != OUTCOME_CONFIRMED`

Do not infer Product Truth. Reference the current authority instead of copying or redefining strategic truth inside an SDC.

Do not create a separate document for A0/A1 merely to satisfy ceremony. Small or obvious implementation choices should remain in the existing work item unless durable decision reasoning would materially improve safety, clarity or handoff.

## Procedure

1. Resolve Product/Portfolio Truth and current repository/runtime state.
2. Decide whether a material decision exists; do not invoke SDC ceremony for trivial implementation detail.
3. State problem, baseline and intended outcome without embedding the preferred technology.
4. Resolve real constraints and specialist authority refs.
5. For material A2+ reasoning, inspect realistic options including keep-current/do-nothing where relevant.
6. Record quality priorities/trade-offs/reversibility only where decision-significant.
7. For A3/A4 material architecture, invoke `standards/decision-architecture/POST_DESIGN_ARCHITECTURE_CHALLENGE_PROFILE.md` before claiming `DECISION_GROUNDED`; for A2 use only the applicable challenge lenses when identity/authz/tenant/paid/private-data/provider/AI/recovery/cross-product risk is material. The challenge supplies findings/evidence needs to existing authorities and cannot create `WORK_READY`, security PASS, release readiness or Product Truth.
8. Record failure/recovery/economic/AI consequence lenses only where materially applicable, reusing challenge findings rather than duplicating them.
9. Choose/record the selected option through the proper authority; Decision Architecture never self-promotes strategy.
10. Validate the SDC locally with `tools/sgps_decision_architecture.py` where an SDC artifact exists.
11. Hand the result to GECAS; only GECAS and applicable higher authorities may establish `WORK_READY`.
12. On stale/contradicted evidence, hold only dependent unsafe/wasteful work, refresh the decision, and preserve still-valid evidence.
13. Observe outcome separately from engineering completion.

## Post-Design Challenge routing

The challenge exists to make architecture claims falsifiable, not to create another checklist authority.

Use the canonical scenario grammar:

```text
SOURCE -> STIMULUS -> ENVIRONMENT -> ARTIFACT / BOUNDARY -> EXPECTED RESPONSE -> RESPONSE MEASURE
```

Challenge only decision-significant lenses. For full A3/A4 material architecture, cover the registered profile's business outcome, quality scenarios, authority/data flow, trade-off/sensitivity, scale/capacity, economics/Owner attention, security/privacy, failure/degradation, recovery/exit, operability/observability, compatibility/migration and evidence/revisit lenses.

Do not use a weighted architecture score as decision authority. Do not treat diagrams, configured backup, declared failover, autoscaling, provider feature lists or multiple controls in one failure domain as proof of the quality they claim.

For material security/privacy concerns assume partial compromise and ask the attacker's next move. Route actual risk/treatment/recovery truth to RCR and security findings to GSRS; do not invent parallel risk or security states.

## Authority and safety rules

- `DECISION_GROUNDED` means the reasoning is sufficiently grounded for its stated scope; it is not permission to execute.
- Reversibility and AI consequence are descriptive attributes, never authorization tiers.
- Existing `L0..L2`, GECAS `A0..A4`, Safety Envelope, Product Truth and specialist authorities remain authoritative.
- A stale or contradicted decision blocks only materially dependent unsafe or wasteful work; unrelated safe work continues.
- Do not infer authority from filenames, technology names, provider defaults or a model score.
- Do not fabricate baselines, KPI precision, benchmark superiority, economics, user demand or outcome evidence.
- SDC v1 is local and deterministic. Do not recursively infer transitive authority from reference links.
- Preserve old rationale when superseding; do not silently rewrite decision history.
- Shared provider/SSO does not imply shared Product identity, entitlement or authorization.
- Missing runtime/provider/device/user/recovery evidence remains `NOT VERIFIED`; more prose cannot promote it.

## Output expectations

When an SDC is appropriate, keep it compact and reference-first. Record only decision-significant fields. Prefer explicit `NOT_VERIFIED`/uncertainty over invented confidence. Handoff should make the next worker able to explain the problem, chosen option, major trade-offs, authority refs, evidence refs, reversibility and revisit triggers without reconstructing the entire history.

For a material post-design challenge, persist the minimum additional scenario/finding/evidence material needed to make the decision falsifiable. Reuse existing ADR/spec/SDC/GECAS/RCR/GSRS artifacts rather than creating duplicate truth.
