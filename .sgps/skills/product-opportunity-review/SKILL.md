---
name: product-opportunity-review
description: Research and red-team BlueSkyz product opportunities.
version: 1.0.0
---
# Product Opportunity Review Skill

## When to Use

Use when BlueSkyz/Portfolio/SGPS is asked to:

- research, rank or audit a new product idea/opportunity;
- decide whether to enter a market, vertical or new product family;
- compare a proposed product with free/open-source/public/commercial alternatives;
- perform a product-admission or product-rejection review;
- apply `Vietnam first -> global later` to a new opportunity;
- decide whether a pain deserves a new product versus an existing-product module/adjacency;
- red-team a market opportunity before durable engineering begins.

Common Vietnamese triggers:

- `SGPS, research sản phẩm mới`;
- `audit idea này có nên làm không`;
- `tìm cơ hội thị trường Việt Nam`;
- `đã có open-source/free rồi có nên build không`;
- `xếp hạng opportunity / top product ideas`;
- `Vietnam first, later go global`.

## Do Not Use

Do not invoke merely for:

- a normal feature/bugfix/refactor inside an approved product;
- routine architecture/UX/security/testing review;
- selecting an implementation SDK/provider (`dependency-provider-review` applies);
- adopting an external engineering/agent framework (`external-reference-review` applies);
- ordinary competitor feature comparison not being used to decide product admission.

## Authority

Read first:

1. `decisions/SGPS-DEC-2026-003-product-opportunity-admission-substitution.md`;
2. `docs/research/PRODUCT_OPPORTUNITY_REFERENCE_INDEX.md`;
3. applicable Portfolio/Product Truth and current product-family disposition.

Historical research is reference evidence only. Revalidate material current facts before admission.

## Core Doctrine

> **SUBSTITUTE BEFORE BUILD.**  
> **UNSERVED PAIN BEFORE NOVELTY.**  
> **DO NOT REBUILD UNDIFFERENTIATED CAPABILITY.**  
> **AI AND LOCALIZATION ARE LEVERAGE, NOT A MOAT BY THEMSELVES.**  
> **VALUE DENSITY OVER FEATURE PARITY.**  
> **VIETNAM FIRST; GLOBAL PRIMITIVE.**  
> **EVIDENCE BEFORE REPOSITORY.**

## Risk-Sized Workflow

Early screening should be cheap. Increase depth only when the opportunity survives earlier gates.

### Gate 0 — Define the critical job

State:

- target user;
- economic buyer/payer if different;
- trigger situation;
- critical job-to-be-done;
- consequence of failure/non-action;
- current workaround;
- why now.

If the critical job cannot be stated concretely, verdict should not exceed `WATCH`.

### Gate 1 — Substitute-first scan

Research the strongest realistic alternatives across applicable classes:

1. **Free/open-source** — self-hosted/community/open-core tools.
2. **Public/free authoritative infrastructure** — government/industry portals, public utilities, mandatory registries.
3. **Commercial incumbents** — SaaS/on-prem/enterprise/service products.
4. **Bundled substitutes** — functionality already included in Microsoft/Google/ERP/CRM/accounting/vendor ecosystems.
5. **Non-software substitutes** — Excel, Zalo/chat, email, paper, consultants, outsourcing, or “one expert remembers it”.

Do not optimize for competitor count. Identify the strongest choices the target user can realistically use.

### Gate 2 — Substitution sufficiency

For each strongest substitute, evaluate as applicable:

- coverage of the critical job;
- outcome quality/reliability;
- setup/deployment/adoption burden;
- realistic total cost of ownership (TCO), not license price only;
- integration/migration/training/support burden;
- security/privacy/compliance suitability;
- continuity and vendor/project risk;
- ability to extend/integrate rather than rebuild;
- current switching friction and user satisfaction.

For a material OSS substitute also inspect:

- canonical repository and current release/revision;
- license/commercial-use implications;
- maintainer/community activity and release recency;
- production maturity/adoption where reasonably verifiable;
- security advisories/health signals where useful;
- deployment, upgrade and support burden.

**Existence is not sufficiency.** A matching repository name or free tier is not enough to reject.

If a realistic substitute adequately solves the critical job for the target segment, default to `REJECT_SUBSTITUTED` and recommend adopt/integrate/complement rather than rebuild.

### Gate 3 — Prove unserved pain

Seek actual consequence, not opinions about an idea.

Strong evidence includes:

- real current workflow/artifacts/screens/files/forms;
- last concrete occurrence of the problem;
- actual failure/rework/time/money/safety/compliance consequence;
- frequency/event recurrence;
- current workaround and why it remains unsatisfactory;
- what the user has already tried or paid for.

Prefer `show me the last time you did this` over `would you use this app?`.

### Gate 4 — Identify the substitution gap and wedge

State exactly why the strongest substitute is inadequate for this target segment.

A credible wedge may be:

- dramatically lower setup/adoption burden;
- much faster completion of the critical job;
- fewer handoffs/rework/errors;
- stronger evidence/provenance/continuity;
- materially lower TCO;
- a vertical workflow broad incumbents serve poorly;
- local operating fit that unlocks a portable global primitive.

The following alone are insufficient:

- `better UI`;
- `Vietnamese version`;
- `AI-powered`;
- `cheaper` without structural cost advantage;
- `all-in-one`.

### Gate 5 — Entry advantage vs durable advantage

Separate:

**Entry/value leverage:** Vietnamese language/culture fit, local regulation/workflow knowledge, local distribution, AI extraction/drafting/classification/automation.

**Durable advantage hypothesis:** workflow ownership, system-of-record/longitudinal context, trust/provenance, domain knowledge, embedded integrations, user-authorized proprietary evidence/data relationships, distribution, genuine network effects, or accumulated switching value created by usefulness.

Do not manufacture defensibility by blocking export or trapping user data.

### Gate 6 — Vietnam first; global primitive

Document separately:

- **Vietnam wedge** — why Vietnam is a credible first market;
- **global primitive** — the same underlying job/problem outside Vietnam;
- **local adapters** — regulation/forms/language/integrations that should remain separable.

Internationalization architecture does not prove a global opportunity.

### Gate 7 — One-human operating viability

Audit the business, not only code feasibility:

- sales cycle and buyer complexity;
- procurement/security review burden;
- onboarding/implementation burden;
- required consulting/custom integration;
- support hours/SLA expectations;
- hardware/on-site dependency;
- legal/regulatory/liability burden;
- customer-success/service dependency;
- realistic pricing and unit-economics hypothesis.

`Agents can build it quickly` is never sufficient evidence.

### Gate 8 — Product vs module / adjacency

Before recommending a new repository/product, test whether the opportunity is better handled as:

- module/capability of an existing product;
- vertical/adjacency of an existing product family;
- internal/shared capability that should remain project-local until reuse is proven;
- genuinely independent product.

Product-first/platform-second remains authoritative.

### Gate 9 — Riskiest assumptions and kill criteria

Name the assumptions most likely to invalidate the opportunity and specify evidence that would kill or downgrade it.

Examples:

- target users already solve the critical job adequately with OSS/bundled software;
- observed pain has no meaningful consequence;
- buyer will not pay or procurement cost overwhelms deal size;
- workflow is too infrequent;
- required services/hardware/support destroy one-human viability;
- regulation/public infrastructure absorbs the opportunity;
- proposed wedge is only localization/AI/UX;
- opportunity is actually a module of an existing product.

A useful review must be able to conclude `REJECT`.

### Gate 10 — Lowest-cost valid experiment

Before durable engineering, choose the cheapest test capable of attacking the riskiest assumption:

- interview + artifact review;
- concierge/manual service;
- clickable prototype;
- ethical fake-door/landing test where appropriate;
- structured assumption test;
- disposable technical spike for feasibility only;
- bounded pilot.

Do not use production-quality engineering as the default discovery method because agentic coding is cheap.

### Gate 11 — Freshness check before admission

Before `ADMIT_PROTOTYPE` or `ADMIT_BUILD`, refresh at minimum:

- strongest free/OSS substitute material state;
- strongest paid/bundled competitors and material pricing/free-tier change;
- material regulation/public-infrastructure state;
- critical user/workflow assumptions that could have changed.

Historical report dates must be visible.

## Opportunity Evidence Ladder

Use alongside, not instead of, SGPS engineering evidence:

- `H0 HYPOTHESIS`
- `H1 DESK_RESEARCHED`
- `H2 WORKFLOW_OBSERVED`
- `H3 COMMITMENT_SIGNAL`
- `H4 PILOT_OUTCOME`
- `H5 PAID_RETENTION`

Praise, survey interest or `hay đấy` does not automatically qualify as `H3`.

## Verdicts

Use one primary verdict:

- `REJECT_SUBSTITUTED`
- `REJECT_WEAK_PAIN`
- `WATCH`
- `DISCOVERY`
- `VALIDATE`
- `ADMIT_PROTOTYPE`
- `ADMIT_BUILD`
- `EXISTING_PRODUCT_REVIEW`

Every verdict must state:

- evidence level H0–H5;
- strongest substitute and substitution-gap conclusion;
- supporting evidence;
- main counter-evidence;
- uncertainty in words rather than fake precision;
- explicit kill criteria;
- next cheapest valid experiment.

`ADMIT_BUILD` for a new product is a Portfolio Owner decision. An agent may recommend it but must not self-grant strategic admission.

## Public Infrastructure Boundary

When an official/government/industry system exists, separate:

```text
official authority: filing / registry / issuance / acceptance / legal decision
vs
user workflow: preparation / gathering / preflight / coordination / evidence / continuity
```

A BlueSkyz product may complement the second category when it solves a real unresolved job. It must never imply official authority or guaranteed legal acceptance unless formally authorized.

## Source Quality

Prefer, as appropriate:

1. law/regulator/official public system;
2. official product docs/pricing/repository/license/changelog;
3. standards/foundations/primary industry research;
4. direct user artifacts/interviews/usage/payment evidence;
5. reputable community/review evidence;
6. secondary analysis;
7. SEO/listicles only as discovery leads.

Current facts retain source/date provenance. Market-size forecasts are context, not admission proof. OSS stars alone are not maturity evidence.

## Behavioral Self-Check

Before closing a material opportunity review, confirm:

1. new-product market research routes here;
2. an OSS repo's existence alone does not decide the result;
3. routine approved-product bugfix does not route here;
4. public authority vs adjacent workflow is separated;
5. localization + AI alone cannot justify admission;
6. adequate substitute defaults to adopt/integrate/reject rebuild;
7. a crowded but underserved market may continue to discovery;
8. stale material facts are refreshed before admission;
9. new repository is not assumed before the module/adjacency check;
10. agent does not self-approve `ADMIT_BUILD`.

## Output Shape

For a concise review:

```text
Opportunity
Target user / buyer
Critical job / consequence
Current workaround
Strongest substitutes
Substitution sufficiency
Unserved-pain evidence
BlueSkyz wedge / value density
Vietnam wedge
Global primitive
Operating viability
Evidence level
Red-team / kill criteria
Verdict
Next cheapest experiment
```

For broad portfolio scans, compare opportunities using the same categories, but do not let a numeric rank override evidence quality or kill signals.
