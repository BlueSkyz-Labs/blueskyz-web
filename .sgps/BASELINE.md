# SGPS MASTER SPEC v1.2

**Status:** LOCKED BASELINE  
**Date:** 2026-08-18  
**Purpose:** define the reusable development operating system for current and future Sổ projects.

## 1. Mission

SGPS makes an AI-heavy, multi-tool software organization behave like a disciplined engineering organization without recreating enterprise bureaucracy. It preserves product autonomy while standardizing the parts that should not be reinvented: source-of-truth hierarchy, risk decisions, evidence, security, execution environments, handover, multi-agent isolation and learning propagation.

## 2. Authority hierarchy

When applicable sources conflict:

1. Applicable law and explicit Owner decisions.
2. Sổ Portfolio Constitution / approved Portfolio Decision records.
3. The **pinned SGPS baseline** adopted by the project.
4. Product Master Source of Truth.
5. Product ADRs and invariants.
6. Approved active plan/task contract.
7. Existing implementation.

Current code may prove documentation stale but never silently changes strategic intent. Raise `SOURCE-OF-TRUTH DRIFT` when intent, implementation and runtime disagree.

## 3. Decision labels

- **LOCK** — binding until changed by an approved decision/ADR.
- **VALIDATE** — hypothesis; test before promoting to permanent truth.
- **DEFER** — preserve boundary if useful; do not implement now.
- **REJECT** — explicitly forbidden in current strategy.
- **OUT OF SCOPE** — outside the active product stage.

## 4. Operating doctrine

1. Product first, platform second.
2. Trust before features.
3. Simplicity before cleverness.
4. Explicit behavior before magic.
5. Recoverability before convenience.
6. Human control means visibility, override authority and meaningful intervention at true strategy/risk/irreversibility boundaries; it does not mean synchronous approval for routine progress.
7. Small, reversible, reviewable changes before broad rewrites.
8. Low lock-in/high portability at **real** substitution/compliance boundaries, not speculative abstraction everywhere.
9. Security-first and privacy-by-design.
10. AI-assisted, never AI-dependent for core product truth.
11. Runtime evidence outranks claims of completion.
12. `NOT VERIFIED` is an acceptable engineering result; invented confidence is not.
13. Execution environments are selected by capability/evidence need, not by physical location or AI vendor.
14. Environment bootstrap is part of delivery when an applicable dependency/tool can be safely provisioned within the execution boundary.
15. Every material task has one Accountable Owner who finishes all reversible/applicable work the current environment can safely prove before transferring only a genuinely residual capability gate.
16. A handover is executable continuation, not narrative history: bind exact revision, completed evidence, unresolved gate, required capabilities/prerequisites, stable commands/procedure, expected evidence and merge/stop/report conditions.
17. Approved active plans are execution commitments. When a valid approved plan exists, the Accountable Owner resumes the next valid unfinished plan step by default rather than restarting planning, replacing the plan or selecting unrelated work merely because the session/agent/environment changed.
18. Plan continuity is subordinate to higher-authority truth and risk. Follow the plan by default; reconcile/re-plan only when explicit Owner scope, Product/Portfolio truth, strategic LOCKs, material risk/evidence, an actual blocker or mandatory adopted-SGPS impact justifies it, and preserve the durable reason/state transition.
19. Required review, independent verification, manual evidence or Owner/user feedback does not automatically create a global execution stop. Distinguish target-specific promotion/claim boundaries from whole-project execution state.
20. Independent verification is exact-revision-bound and target-specific by default. Pending/unavailable verifier evidence remains non-PASS and blocks the affected promotion boundary, while safe dependency-independent work continues.
21. Owner/user testing at major user-visible milestones is a non-blocking feedback channel by default. Formal UAT/Owner acceptance blocks promotion only when explicitly required by Product Truth, contract/regulation or a true Owner Gate.
22. Evidence levels/scopes describe what may truthfully be claimed; they do not by themselves define whether the Accountable Owner must stop executing unrelated safe work.
23. Engineering assurance is mandatory for material work; ceremony is adaptive. Intent, risk, acceptance and proof must be sufficient for the affected work, but SGPS does not require the same planning artifact for every change.
24. Material work becomes executable through a `WORK_READY` assurance outcome, not merely because an issue is open, a plan exists or an agent is assigned.
25. `IMPLEMENTED`, `VERIFIED`, `ACCEPTED`, `RELEASED` and `OBSERVED/OUTCOME_CONFIRMED` remain distinguishable when their evidence boundaries differ.
26. Engineering Convergence and Outcome Convergence are separate: implementation can match a spec while the upstream objective still fails in real use.

Golden shorthand:

> **RESUME, DON'T RESTART.**
>
> **FINISH VALID APPROVED WORK BEFORE OPENING NEW WORK.**
>
> **FOLLOW THE PLAN BY DEFAULT; RECONCILE IT WHEN TRUTH OR RISK CHANGES.**
>
> **MANDATORY ASSURANCE, ADAPTIVE CEREMONY.**
>
> **WORK_READY, NOT DOCUMENT_READY.**
>
> **EVIDENCE BEFORE ACCEPTANCE.**
>
> **GATES BLOCK PROMOTION, NOT PROGRESS.**
>
> **VERIFY INDEPENDENTLY. CONTINUE AUTONOMOUSLY.**
>
> **MILESTONE FEEDBACK INFORMS THE PRODUCT; IT DOES NOT PAUSE THE AGENT.**

## 5. Development lifecycle

```text
MEASURE CURRENT STATE
      ↓
INTENT / IMPLEMENTATION / RUNTIME MATRIX
      ↓
GAP MATRIX
      ↓
CLASSIFY ASSURANCE / RISK
      ↓
RECONCILE ACTIVE APPROVED PLAN / TARGET
      ↓
RESUME NEXT VALID STEP
  or create the minimum RISK-SIZED PLANNING CONTRACT when no valid plan exists
      ↓
WORK_READY for the affected execution
      ↓
ADR / OWNER GATE only if required
      ↓
EXECUTION-ENVIRONMENT DETECTION
      ↓
MINIMUM-SUFFICIENT BOOTSTRAP
      ↓
IMPLEMENT
      ↓
TARGETED VERIFY
      ↓
REVIEW / FIX / RE-VERIFY
      ↓
FULL APPLICABLE VERIFY
      ↓
SECURITY / UX / DATA REVIEW as applicable
      ↓
RUNTIME EVIDENCE where current capabilities permit
      ↓
INDEPENDENT VERIFICATION where required
      ↓
VERIFICATION_PENDING / PASS / FAIL for the affected target
      ↓
ENGINEERING CONVERGENCE
      ↓
ACCEPT / REMEDIATE
      ↓
HOLD AFFECTED PROMOTION BOUNDARY while pending/failing
      ↓
UPDATE PLAN / EVIDENCE / DURABLE TRUTH
      ↓
GAP REASSESSMENT
      ↓
CONTINUE SAFE DEPENDENCY-INDEPENDENT PLAN WORK / CONVERGENCE TARGET
      ↓
OWNER FEEDBACK CHECKPOINT at major user-visible milestones when useful
      ↓
RELEASE / OBSERVE when applicable
      ↓
OUTCOME CONVERGENCE when the objective requires runtime/user/business evidence
      ↓
PRECISE RESIDUAL-GATE HANDOVER only if a required capability/evidence lane remains unavailable
      ↓
RELEASE / PHASE GATE when its required evidence is satisfied
```

Routine reversible work should flow through the cycle without repeated approval. High-risk/irreversible work gets explicit gates. A missing safely installable test/runtime tool is not a valid reason to skip an applicable verification gate. An environment limitation is not permission to stop all work while source/static/portable/build/security/documentation/preparation work remains safely executable.

A new session, model or execution environment does not by itself justify recreating an approved plan. Before planning new work, recover durable active-plan state, reconcile it against current higher-authority truth and continue the next valid unfinished step. Do not abandon or reorder active approved work merely because another task is easier, newer or more attractive to the current worker.

Interrupt or re-plan only on material justification such as a newly discovered P0/P1 safety/security/privacy/data risk, explicit Owner reprioritization, Product Truth/LOCK change, runtime evidence invalidating plan assumptions, an actual dependency/blocker, mandatory adopted-SGPS impact or evidence that the current sequence would create material waste/regression/risk. Preserve completed valid evidence and record the reason and new continuation point.

A blocked plan step does not automatically block the whole plan. Continue dependency-independent planned work when safe and materially useful.

A required independent verifier, physical/device lane, formal UAT or manual evidence lane closes only the claim/promotion boundary that requires it unless the underlying risk makes further engineering unsafe. Dispatch/hand off the residual gate, keep it `NOT VERIFIED`/`VERIFICATION_PENDING` as appropriate, and continue other safe material work. A verifier `FAIL` normally triggers remediation and re-verification, not automatic Owner escalation.

At major user-visible milestones, notify the Owner with a concise feedback checkpoint and meaningful test steps, then continue. Owner/user feedback is folded back into Product Truth/acceptance/plan state when it arrives; absence of feedback does not invalidate engineering evidence already achieved.

The receiving worker starts by reconciling live repository state and active-plan state against the handover revision and does not blindly redo completed verified work; rerun when live state moved, an exact-head gate requires it or independent/repeated verification is part of the risk contract.

## 6. Risk tiers

### L0 — routine/reversible
Examples: narrow bug, test, docs, UI polish, small refactor.

Default: one Owner agent may inspect → implement → verify → commit. GECAS normally maps this work to A0/A1 unless another material risk elevates it.

### L1 — elevated
Examples: medium refactor, complex user journey, moderate data change, cross-module behavior.

Default: Owner + independent review or focused subagent when it materially improves confidence. Pending review holds the affected promotion claim when required; it does not stop unrelated safe work. GECAS normally maps this work to A2/A3 according to actual risk.

### L2 — high risk / hard to reverse
Includes production release/cutover, auth/security boundary, cryptography/key lifecycle, destructive migration, financial invariant, tenant isolation, AI sensitive-data egress, billing/entitlement truth, provider/architecture changes with material lock-in/cost, irreversible data deletion.

Default: explicit durable planning/design, independent verification and human/Owner gate where the action is irreversible or externally consequential. The required verifier/Owner gate blocks the affected high-risk action or promotion boundary, not the entire project while other safe material in-scope work remains. GECAS normally maps this work to A3/A4.

Risk tier and assurance profile are related but not identical. Profile selection uses the highest material need, not LOC or a fixed one-to-one table.

## 7. Multi-agent doctrine

- One accountable Owner controls the task and source of truth.
- Delegate by **capability**, not fixed personas or vendor names.
- Parallel coding lanes require isolated branches/worktrees and non-overlapping file ownership unless an integration plan explicitly allows overlap.
- Subagents receive a self-contained task contract; never assume parent conversation memory.
- Builder cannot be the only final verifier for L2 work.
- Independent verification binds exact target revision/artifact, claim/risk and required evidence. A materially changed reviewed target requires evidence-applicability reassessment/re-verification.
- A pending verifier lane blocks only the affected promotion boundary by default; the Accountable Owner continues safe dependency-independent planned work.
- Git is the synchronization boundary; shared mutable planning files are not distributed locks.
- A delegated verification lane may use a different Execution Environment when browser, container, network, platform, device or provider capability requires it.
- Delegation does not excuse unfinished work that the current Owner environment could safely complete. Transfer the residual capability gate, not the entire task by default.
- Active-plan ownership/state must be reconciled before starting a new material lane; do not duplicate work already actively owned elsewhere merely because another agent can see the backlog.
- Multiple agents sharing the same assumptions do not automatically constitute independent assurance; route review by failure surface and use the minimum useful independent lane.

Default capability lanes:

`planning`, `implementation`, `security-review`, `ux-review`, `runtime-verification`, `release`, `research`.

Hermes Agent may be the preferred current primary Owner lane. Claude Code, Codex, Antigravity, cloud coding workers, CI/self-hosted runners and future equivalents are selected by capability, evidence needs and environment access. This preference never defines `local`, Product Truth or a vendor-specific Golden workflow.

## 8. Context doctrine

- Root `AGENTS.md` is the canonical portable project entry contract.
- Always-on context is concise.
- Procedures use progressive disclosure (`skills/`).
- Incident rationale belongs in `lessons/`/postmortems, not always-on rules.
- Project runtime/state truth stays in the repository, not in a single agent's private memory.
- Durable active-plan state records enough completed/active/blocked/remaining context and the next valid step to resume execution without private conversation memory.
- Durable handovers carry enough exact state and executable continuation detail for the next worker to proceed without conversation memory.
- Pending verification/promotion/feedback state is durable project state; do not rely on private conversation memory to remember what target/revision is awaiting evidence.
- Material assurance state should remain discoverable without loading every historical spec/plan/review into context; use progressive disclosure and stable references instead of giant always-on instructions.

## 9. Evidence doctrine

Every material completion claim records an evidence **level** and **scope**.

Levels:
- **E0 — Researched/Strategic**
- **E1 — Implemented/Static**
- **E2 — Executed/Runtime verified in a named environment**
- **E3 — Production/User validated**

Scopes may include STATIC, PORTABLE, BUILD, INTEGRATION, RUNTIME, PHYSICAL, SECURITY, RELEASE, USER, PRODUCTION.

A lower scope/level never auto-promotes to a higher one.

Engineering evidence status uses `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE`. A standards-domain release/conformance decision may define a separate explicit vocabulary; Golden UX/UI uses `PASS / FAIL / N/A / DEVIATION`. `DEVIATION` means an approved, traceable exception and is never equivalent to PASS.

Material E2/E3 evidence records the execution environment, exact revision, relevant toolchain versions, bootstrap/install actions, services actually started, commands/tests actually executed, runtime paths/evidence artifacts and all environment/platform limitations.

Evidence level/scope describes what may truthfully be claimed; it does not itself create a global stop. Pending E3 Owner/user validation, physical-device evidence or independent verification remains `NOT VERIFIED` for that dimension and blocks only claims/promotion boundaries that explicitly require it.

Plan/task completion never promotes missing runtime/security/device/user evidence to PASS. Agent self-report, PR creation, document existence or low-fidelity green checks do not independently establish acceptance.

## 10. Security baseline

Profiles decide which detailed controls apply, but SGPS always requires:

- secrets/PII/private content excluded from source/logs by default;
- allowlist-first sensitive telemetry;
- dependency/provider inventory when third-party runtime components are added;
- fail-closed auth/security boundaries;
- parameterized data access and authorization at authoritative boundaries;
- recovery/rollback planning for material migrations/releases;
- explicit AI data-class/provider policy before private-data egress;
- supply-chain provenance for SGPS releases and commercial product releases as maturity grows.

Reference baselines are risk-profiled OWASP ASVS 5.0 for web/backend, OWASP MASVS for mobile, NIST SSDF 1.1 for SDLC and SLSA-compatible provenance principles where useful.

## 11. Cloud and data portfolio doctrine

- Cloudflare is the default Sổ cloud/control-plane choice where it fits, **not an irreversible dependency**.
- Use provider/storage interfaces only at real portability, compliance, residency or resilience seams.
- Classify product data as `DEVICE_OWNED`, `SYNC_WORTHY`, or `SERVER_AUTHORITATIVE` before selecting persistence architecture.
- Do not build a universal Sổ sync engine before two real products prove substantially identical semantics.
- Schema evolution for production data favors `EXPAND → MIGRATE → CONTRACT`.

## 12. AI portfolio doctrine

- Free for discovery/evaluation, cheap approved providers for scale, selective premium escalation only when measured value justifies it.
- Provider eligibility is controlled by data class and policy, not price tier alone.
- Cloudflare AI Gateway is a preferred control plane for multi-provider production routing where relevant; product code retains an internal capability abstraction.
- Workers AI and Groq free lanes may support approved low-risk evaluation/bootstrap workloads.
- Gemini Free is limited to synthetic/public/non-sensitive evaluation; not private production data.
- OpenRouter is a model-exchange/diversification lane, not the root AI backend; sensitive data prefers direct explicitly approved processors.
- AI output is untrusted: validate schema, authorization and domain invariants before material state changes.
- Voice/Audio AI is out of current Sổ Portfolio scope unless an explicit future decision reopens it.

## 13. Free product doctrine

`FREE FOR VALUE → STAY FOR MEMORY → EXPAND BY NEED → PAY FOR DEPTH`

Free is not a disguised trial. Shared identity does not imply shared data permission. Cross-Sổ transfer requires explicit purpose and user-approved bridge data.

## 14. Global-ready doctrine

- Portfolio language baseline is Vietnamese, English, Simplified Chinese (`zh-Hans`) and Traditional Chinese (`zh-Hant`). Existing product pins may converge incrementally; no product may claim a locale is first-class before its own runtime/content evidence passes.
- Language, script, format locale, country, market, currency, timezone and jurisdiction are distinct.
- Explicit user language choice outranks inferred signals and MUST be persisted where the product has durable client/user preferences. Browser/device language and coarse country/IP are first-visit hints only.
- Initial resolution order is: explicit saved choice → authenticated profile preference → supported browser/device preference → coarse country hint (`VN` → Vietnamese; otherwise English) → product default.
- Automatic inference MUST NOT silently switch a returning user away from an explicit prior choice.
- `zh-Hans` and `zh-Hant` are separate first-class targets; character/script conversion may seed a draft but is not canonical translation evidence and release-critical Traditional Chinese MUST NOT silently inherit Simplified Chinese.
- UI language never implies US, Vietnam, China, Taiwan, Hong Kong or other business/legal rules.
- Editorial, sacred, medical, legal, financial, security/privacy or otherwise authoritative translation preserves source/provenance and receives review appropriate to risk.

## 15. Commercial doctrine

- Billing transaction truth and entitlement capability truth are separate concerns.
- Store/provider events require verification/reconciliation before durable capability grant.
- Paid status must not make existing user-owned data recovery/export/delete safety access hostage.
- Store policies, fees and digital-goods rules are re-verified before commercial launch.

## 16. Project profiles

Profiles are composable. A product may adopt more than one:

- `web-cloud`
- `mobile-local-first`
- `sensitive-private`
- `multi-tenant`
- `financial`
- `commercial-paid`
- `free-entry`
- `global-ready`
- `ai-enabled`

Profiles add constraints; they do not silently replace product decisions.

## 17. UX/UI standards domain

Golden UX/UI is a first-class, independently versioned SGPS standards domain under `standards/ux/`. GUX-2026-08-17 Rev 1.0 is canonical for UXD-001..018.

- External design/platform sites are provenance; actionable project truth is the pinned Golden standard/profile snapshot.
- Projects explicitly compose UX profiles and never consume live SGPS `main`.
- Cross-platform shares product semantics/brand/accessibility goals while adapting navigation, controls and interaction to platform/context.
- Responsive and adaptive behavior are separate concerns.
- Semantic design tokens are architecture contracts where a design system exists.
- Accessibility combines automation with interaction/human/runtime evidence.
- UX quality includes non-happy-path states, performance/resilience, security/privacy and AI human-control behavior.
- Release decisions use evidence gates (`PASS / FAIL / N/A / DEVIATION`), not screenshots or subjective scores as primary proof.
- Major user-visible milestones should expose a concise Owner feedback checkpoint when meaningful, without making routine continued engineering wait for feedback.
- TV/watch/spatial remain deferred unless a product roadmap explicitly activates them.

## 18. Golden adoption

A project records the exact SGPS release and profiles in `sgps.lock.json`. The local `.sgps/` package is generated from that release. A project does not follow live SGPS `main`.

Update flow:

```text
NEW SGPS RELEASE
 → DIFF + DECISION IMPACT
 → MANDATORY / RECOMMENDED / NO IMPACT
 → OWNER REVIEW
 → ADOPT / DEFER / EXCEPTION
 → regenerate local baseline
 → verify
 → update lock
```

Post-release Golden decisions may be evaluated/adopted as explicit overlays only when their decision contract allows that mode. Overlay adoption records exact upstream provenance and does not falsify the pinned release identity.

## 19. Exceptions

Golden rules are defaults, not dogma. An exception record must state the rule, reason, risk, mitigation, owner, review/expiry trigger and evidence. Exceptions must not be used to bypass legal/security constraints silently.

## 20. Golden learning loop

```text
PROJECT EVENT
 → LESSON
 → ROOT CAUSE / CONTEXT
 → GENERALIZE?
 → PATTERN CANDIDATE
 → EVIDENCE + REVIEW
 → PORTFOLIO/OWNER APPROVAL
 → SGPS RELEASE
```

A lesson is never automatically a Golden pattern. A `VALIDATE` pattern candidate remains non-binding until promotion criteria are met. A project-specific implementation tool, runner or provider may demonstrate a reusable problem/solution shape without itself becoming a Golden dependency.

## 21. Execution Environment and simulation doctrine

PD-2026-014 and GTS 1.1 define the portable execution contract:

- Execution Environment is capability-based and may be local, cloud, CI/self-hosted or future equivalent; named vendors are implementations, not Golden dependencies.
- Every material implementation/verification session audits its environment before trusting preinstalled tooling.
- The task selects a Minimum Sufficient Test Environment after reconnaissance; do not mechanically install a maximal tool stack.
- Within the Agent Safety Envelope and task authority, safe bootstrap of missing development/test/browser/platform tooling, disposable services, test migrations, deterministic seed and temporary non-production config is part of delivery.
- Use real dependencies or sufficiently faithful simulation when a lower-fidelity mock would hide the risk being claimed.
- Browser/UX, Android, iOS and physical-device evidence are environment-class specific; unsupported gates are explicitly handed to capable environments and remain non-PASS until executed.
- Bootstrap/test failures are investigated and rerun when repairable; gates are not weakened merely to make output green.
- Missing platform/runtime evidence holds only the claims/promotion boundaries that require it; continue other safe dependency-independent engineering work when possible.
- Every material handover includes `ENVIRONMENT BOOTSTRAP & TEST EXECUTION` and records actual environment/toolchain/bootstrap/services/commands/runtime paths/artifacts/limitations/blockers.

PD-2026-016 narrows the handoff boundary further: complete all reversible/applicable work the current environment can safely prove before transferring only the residual capability gate, with exact continuation/evidence/merge/stop/report requirements. Its execution-continuity hardening also requires resuming a valid approved active plan by default across agent/session/environment changes, reconciling that plan when higher-authority truth or material risk/evidence changes, preserving durable plan state rather than silently restarting, and treating independent verification/Owner feedback as target-specific oversight rather than unnecessary whole-project stop points.

## 22. Non-blocking oversight and milestone feedback doctrine

SGPS separates evidence/approval boundaries from overall execution state:

- **EXECUTION_STOP** — no further safe, material, in-scope work can proceed, or an explicitly bounded/assessment session has legitimately ended.
- **PROMOTION_GATE** — a specific target/action cannot cross merge/release/deploy/cutover/phase-exit/acceptance until its required evidence/approval exists.
- **VERIFICATION_PENDING** — required evidence is pending for the affected claim/target; the target remains non-PASS/non-promotable while unrelated safe work continues.
- **FEEDBACK_CHECKPOINT** — Owner/user feedback is requested at a meaningful milestone to improve Product Truth/acceptance; it is non-blocking by default.

Independent verification rules:

1. bind the target to exact revision/artifact and risk/acceptance contract;
2. use a distinct verifier lane where independence is required;
3. do not reuse evidence blindly after material target changes;
4. verifier `FAIL` leads to remediation/re-verification when in scope;
5. verifier unavailable/pending remains `NOT VERIFIED`, never PASS;
6. hold the affected promotion boundary and continue safe dependency-independent work.

Owner milestone feedback rules:

1. trigger at major user-visible milestones, not every task/refactor;
2. provide exact revision/build, material changes, concise primary-journey test steps, known limitations and high-value feedback areas;
3. continue execution immediately after the checkpoint;
4. reconcile later feedback into Product Truth, acceptance, risk and active plan state;
5. formal UAT/Owner acceptance is a promotion gate only when explicitly required by higher-authority truth/contract/regulation/Owner Gate.

These semantics preserve both autonomy and control: oversight must prevent unsupported promotion without turning the Owner or verifier into a routine synchronous bottleneck.

## 23. Engineering Change Assurance doctrine

PD-2026-022 / GECAS defines the reusable assurance contract for material engineering changes.

### 23.1 Seven invariants

1. **Explicit Intent** — the intended outcome and material boundaries are clear enough to verify safely.
2. **Adaptive Assurance** — rigor scales with risk, uncertainty, coupling and irreversibility.
3. **Evidence Before Acceptance** — no agent self-report, plan/task completion, PR or document existence substitutes for applicable fresh proof.
4. **Independent Authority** — workers cannot expand their own authority, accept material risk for the Owner or bypass a required independent/human gate.
5. **Traceable Material Decisions** — material requirement/architecture/risk/execution deviations leave durable rationale.
6. **Incremental Convergence** — prefer small, reversible, independently verifiable changes and reconcile actual state continuously.
7. **Minimum Necessary Ceremony** — controls that add no measurable assurance value should be simplified or removed unless they protect non-negotiable authority/security/legal invariants.

### 23.2 Tunable assurance profiles

`A0..A4` profiles are versioned policy, not Constitution. They scale from micro/routine work to critical irreversible work. Profile selection uses the highest material assurance need across complexity, uncertainty, coupling, security/privacy, data, operations, external/business impact, provider/cost/lock-in, reversibility and legal/contractual consequence.

A two-line destructive change may be A4. A large deterministic documentation regeneration may be A0/A1. LOC is not the risk model.

### 23.3 Minimum Planning Contract

Every material task answers, at the depth required by its profile:

```text
WHY    objective/outcome
WHAT   scope/material boundaries
DONE   testable acceptance
PROOF  verification/evidence
RISK   risk/recovery treatment
```

A1+ states an implementation approach; A2+ uses a durable versioned plan or equivalent execution contract. A standalone `plan.md` is not universally required.

### 23.4 WORK_READY

Material work becomes executable only when applicable intent, scope, requirements, constraints, risk classification, planning/design, dependencies, verification and authorization are sufficient for the affected action. Open/assigned/agent-labelled work is not automatically executable.

### 23.5 Acceptance and convergence

Use precise states where material:

```text
IMPLEMENTED
→ VERIFIED
→ ACCEPTED
→ RELEASED
→ OBSERVED
→ OUTCOME_CONFIRMED
```

**Engineering Convergence** compares implementation/evidence to approved requirements/spec/plan. **Outcome Convergence** compares released/observed behavior to the approved user/business/operational objective. The second is not implied by the first.

### 23.6 Living plans and emergency path

Plans are current execution hypotheses. Material evidence can justify re-planning; preserve valid completed evidence and durable rationale rather than forcing implementation to match stale assumptions.

Urgent restoration may use a minimum emergency assurance contract: problem, immediate bounded action, material risk, verification and rollback/backout. After stabilization, persistent remediation returns to the normal assurance profile.

### 23.7 Standards/reference boundary

GECAS may map selected industry standards and frontier engineering references for provenance/gap analysis, but mapping never establishes certification/compliance by itself. Tools, templates, reviewer counts, named agents and orchestration products remain implementation choices rather than Constitution.

## 24. Risk, Control & Resilience doctrine

`SGPS:RCR — Risk, Control & Resilience` is the first-class SGPS domain for material cross-domain risk truth, treatment, control-confidence, residual risk, resilience and recovery proof.

Governance remains the authority/risk-appetite plane. Security/GSRS, Architecture, Assurance/GECAS, Testing/GTS, Delivery/Operations, Research/GRES and Product Truth remain specialist evidence/authority sources. RCR references them and does not create a competing evidence universe.

### 24.1 RCR lifecycle

```text
CONTEXT → IDENTIFY → MODEL → PRIORITIZE → TREAT → VERIFY → MONITOR → RECOVER → LEARN
```

A material risk is not closed merely because a preventive control exists. The canonical control chain is:

```text
PREVENT → DETECT → CONTAIN_RESPOND → RECOVER → VERIFY_RECOVERY
```

Missing applicable stages are explicit gaps.

### 24.2 RCR risk tiers

RCR uses `R0 / R1 / R2 / R3 / R4` for risk truth:

- `R0` — negligible;
- `R1` — low;
- `R2` — material;
- `R3` — high/critical;
- `R4` — root/existential: failure can materially impair the ability to control, recover or economically sustain the affected system/portfolio.

These RCR tiers are a different axis from the historical `L0/L1/L2` engineering-change execution-risk classes in section 6. `L0..L2` select change ceremony/oversight; `R0..R4` describe the material risk/control/resilience object. Neither silently replaces the other.

R4 residual-risk acceptance requires explicit Human Owner authority. Autonomous agents may not self-accept R4 or acquire standing R4 mutation authority by implication.

### 24.3 Risk vector and Authority Blast Radius

Material risk is not reduced to `likelihood × impact`. RCR supports impact, exposure, blast radius, exploitability, detectability, reversibility, recovery complexity, control confidence, correlation and time sensitivity.

Authority Blast Radius is portable as `ABR-0..ABR-4`, from local/read-only scope to portfolio/root authority. Granted authority must not exceed the minimum authority required for the approved outcome.

### 24.4 Treatment, evidence and recovery

Canonical treatments are `AVOID / MITIGATE / TRANSFER / ACCEPT`. Acceptance never means ignore; material acceptance preserves owner, rationale, residual risk, authority and review/expiry truth.

Control confidence distinguishes `UNKNOWN / DECLARED / IMPLEMENTED / EVIDENCED / VERIFIED / STALE / FAILED / NOT_APPLICABLE`. Prose/configuration presence cannot create `VERIFIED`.

A recovery claim is not `VERIFIED` without recovery evidence. A backup/failover path is not considered effective merely because it is configured or documented; applicable restore/recovery proof binds observed result, integrity, environment/state, freshness and limitations.

### 24.5 Initial RCR profiles

RCR 1.0 provides reusable Owner Continuity, Agentic AI and Paid/Financial profiles. Profiles define expectations only; actual project/portfolio risk state remains project-local evidence-bound truth.

## Effective SGPS Context and Product Compatibility

When the Owner or an approved work contract says **reference SGPS / tham chiếu SGPS**, resolve the current project's exact SGPS pin and verified local overlays. Do not substitute latest/moving SGPS or silently upgrade. If exact context cannot be resolved, report `SGPS_CONTEXT_NOT_RESOLVED`.

For material shipped changes, classify `none | patch | minor | major` against the Product Compatibility Contract, not commit-message wording alone. Breaking user/data/API/identity/tenant/recovery/protocol/device/automation compatibility requires at least MAJOR.

