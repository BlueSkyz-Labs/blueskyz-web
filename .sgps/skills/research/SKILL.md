---
name: research
description: Research material questions with GRES convergence.
version: 1.0.0
---
# SGPS Research Skill

Use this skill for material research, deep audit, comparison, architecture qualification, product/market study, technology selection, policy/legal source study, current/latest verification, or multi-round red-team work.

## 1. Resolve context first

Before searching:

1. recover higher-authority Product/Portfolio/SGPS truth;
2. identify the actual decision or claim;
3. identify what is already `LOCK`, `VALIDATE`, `DEFER`, `OPEN`, or `REJECT`;
4. do not restart settled architecture merely because a new session/model began.

If a valid durable research checkpoint already exists, **RESUME, DON'T RESTART**.

## 2. Select research mode

### QUICK

Use for bounded low-risk facts. Ground the answer in the claim-specific authoritative source and perform a material contradiction/recency check when the consequence of staleness is meaningful.

### DEEP

Use for material architecture/product/technology/market decisions. Create or update the research contract, authority map, contradiction search, selected red-team lenses, claim-evidence ledger and durable decision state.

### FULL

Use for new-product qualification, major architecture, security/privacy/legal-sensitive decisions, portfolio standards, major UX systems and expensive/hard-to-reverse decisions. FULL requires explicit falsification, multi-angle red-team, grounded user/field reality when user outcomes matter, evidence escalation, durable checkpoints/handover and freshness triggers.

Choose by risk/impact, not desired report length.

## 3. Frame the research contract

For DEEP/FULL, record:

- decision question;
- current thesis;
- strongest counter-thesis;
- what evidence would confirm, weaken, reject, defer or pivot the decision;
- scope/exclusions;
- locked higher-authority context;
- claim-specific authority map;
- required red-team lenses;
- target evidence level/scope;
- promotion target;
- stop/diminishing-return condition.

Do not collect sources before knowing what uncertainty they are meant to reduce.

## 4. Build a claim-specific authority map

Ask **who has authority for this claim**, not merely whether a source is popular or reputable.

Classify material sources as one or more of:

- `PRIMARY_AUTHORITY`;
- `VENDOR_GROUNDING`;
- `DISCOVERY`;
- `CROSS_CHECK`;
- `USER_EVIDENCE`;
- `COMMUNITY_SIGNAL`;
- `SECONDARY_ANALYSIS`;
- `WATCH`.

Do not let discovery sources silently become decision authority.

If evaluating an external framework, agent skill, MCP, methodology or executable reference, invoke the External Reference Governance procedure.

## 5. Research in rounds that change perspective

A repeated query is not another research round.

Each material round should improve at least one of:

- question quality;
- authority/directness;
- freshness/version fit;
- contradiction handling;
- evidence fidelity;
- failure-surface coverage;
- decision precision.

Typical FULL sequence, adapted to risk:

1. baseline / landscape;
2. primary authority;
3. technical/runtime contradiction;
4. security/privacy/legal/rights;
5. operations/recovery;
6. USER REALITY / accessibility;
7. economics/scalability;
8. future compatibility/migration;
9. strongest red-team against current conclusion;
10. closure/diminishing-return audit.

Do not mechanically run irrelevant lenses.

## 6. Mandatory falsification and CONTRADICTION round

Before converging on a material thesis, actively search for the strongest reason it may be wrong.

Look for relevant classes such as:

- contradictory primary/official source;
- newer release/regulation;
- transition/exception clause;
- negative runtime/user evidence;
- security/privacy/legal/rights issue;
- license/supply-chain trap;
- unsupported device/platform;
- recovery/operability failure;
- economics/scalability failure.

Record contradictory evidence even when the final conclusion remains unchanged.

## 7. Ground user-facing product research

For material product/UX research, include grounded USER REALITY before claiming outcome convergence.

Acceptable evidence may include real reviews/support complaints, interviews, field observation, usability testing, usage data, controlled experiments or production outcomes.

Model-invented personas are brainstorming aids, not user evidence.

## 8. Maintain claim-evidence truth

For each material claim record:

- claim statement/type;
- research status: `SUPPORTED`, `CONTESTED`, `NOT_VERIFIED`, `SUPERSEDED`, `STALE`, or `OUT_OF_SCOPE`;
- supporting evidence;
- contradicting evidence;
- authority/freshness limits;
- SGPS evidence level/scope where applicable;
- decision impact;
- next required evidence.

Do not promote research consistency beyond `E0 — Researched/Strategic` unless the stronger evidence was actually executed.

Multiple agents agreeing does not establish independence if they share the same premise/source/model bias.

## 9. Evidence escalation and diminishing returns

After each material round ask:

- Did this change a decision?
- Did it close meaningful uncertainty?
- Did it discover a material risk?
- Did it increase authority/evidence fidelity?

If repeated rounds answer `NO` to all, stop broad desk research.

Escalate to the oracle that can close the gap:

```text
DESK RESEARCH
→ PRIMARY-SOURCE VERIFICATION
→ SPIKE / EXPERIMENT
→ RUNTIME TEST
→ USER / FIELD TEST
→ PRODUCTION OBSERVATION
```

Do not substitute more similar web sources for a required runtime/user/legal evidence lane.

## 10. Synthesize decisions explicitly

Research claim state is not project decision state.

After synthesis, use the destination's decision vocabulary such as:

- `LOCK`;
- `VALIDATE`;
- `DEFER`;
- `OPEN`;
- `REJECT`.

A polished research report does not become Product Truth/ADR/SGPS authority automatically. Promote through the correct higher-authority mechanism.

## 11. Create durable checkpoints before context loss

For long research, periodically persist:

- decision question;
- current conclusion;
- decision states;
- source/evidence map;
- contradiction/red-team findings;
- residual uncertainty;
- exact next frontier;
- freshness/review triggers.

Do this before session/token/context limits make recovery risky.

## 12. Produce execution-grade handover

A fresh worker must be able to answer from durable artifacts alone:

- What are we deciding?
- What is locked and why?
- What supports it?
- What contradicts it?
- What remains NOT VERIFIED?
- What must not be inferred?
- What would invalidate/promote the decision?
- What exact evidence/action comes next?

Narrative history without executable continuation is not sufficient.

## 13. Freshness after promotion

If research is promoted into freshness-sensitive canonical knowledge, register/review it through SGPS Knowledge Governance. Byte identity and the continued existence of a URL do not prove semantic freshness.

## 14. Stop rules

Stop and mark the relevant dimension `NOT_VERIFIED` rather than guessing when:

- primary authority is unavailable or contradictory and material;
- the remaining uncertainty requires runtime/user/legal evidence unavailable to the lane;
- rights/license status is material and unresolved;
- the research has hit diminishing returns;
- a higher-authority Owner/Product/SGPS decision is required for promotion.

A blocked research claim does not automatically stop unrelated safe work.
