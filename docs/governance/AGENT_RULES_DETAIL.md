# Agent rules, full text

The rules file every session loads is `AGENTS.md` (short). This is the text it had until 2026-12-25, word for word. Read the section your task touches; it binds as before. If the two differ, `AGENTS.md` wins. Plans and waves named here as "active" are dated: `docs/current-work.json` says what is active now.

---

# Agent guide — BlueSkyz Labs Web (blueskyz-web)

> **Agent entry pointers (moved from CLAUDE.md on 2026-12-22, SGPS v1.15.0 requires CLAUDE.md to be exactly `@AGENTS.md`):**
>
> Agent model routing and token rules: `.claude/AGENT_ROUTING.md`. Durable operating rules (Vietnamese Owner comms, GMT+7, flow, FinOps, learning loop): `.claude/OPERATING_RULES.md`. Active plan: `docs/superpowers/plans/2026-10-02-v9-completion-golive.md`. **Before any action you MUST read its §8 (agent execution contract) and your task card in §9, and follow them; §8 overrides other plan text.** The v8 plan is history.
>
> Parallel plan (APPROVED 2026-10-03 under the Owner plan-delegation; Track A active; must not delay go-live): `docs/superpowers/plans/2026-10-03-v10-global-elite-experience-full.md`. Its §7 adds MANDATORY rules on top of v9 §8.

> **2026-10-21 OPERATING RULES (durable):** Read `.claude/OPERATING_RULES.md` every session: Owner comms in Vietnamese with GMT+7 12h times, flow/merge discipline, local hygiene, harness/multi-agent lanes, FinOps and the weekly learning loop.

> **2026-11-08 FINOPS WORKER LANES:** The lead delegates grunt engineering drafts through `scripts/lane-dispatch.mjs` / `scripts/opencode-fanout.mjs --escalate`: free pool, then DeepSeek Flash on OpenCode Go (reuses `blackangelz/blueskyz-studio` `go_first.py`), then the capped Claude API (Haiku 5.5 / Sonnet 5.5), and only then Claude subscription subagents, per `.claude/AGENT_ROUTING.md`. The lead reviews and runs gates. Never send secrets, visitor data, public copy, claims or security/release verdicts. Runbook: `docs/runbooks/opencode-go-worker.md`.

> **2026-10-18 APP DOWNLOAD & STORE CLAIMS:** Before adding a signed-APK landing, app store badges, seller information or localized marketplace claims, read `docs/sgps/2026-10-18-mobile-store-distribution-owner-adoption.md`. This site is not payment/signer/Store authority; require exact approved Product release, signing identity, checksum, verified endpoint and publication gate first.

> **2026-10-09 PORTFOLIO OWNER WORK WAVE — AI Factory + Experience:** Before dev/UX/PR promotion read `docs/sgps/2026-10-09-AI_FACTORY_EXPERIENCE_ADOPTION.md` after refreshing live truth. Continue safe approved work autonomously; require independent exact-head, real rendered UX proof and keep existing project Owner/brand/security/instruction protections. The SGPS Core #293 candidate does NOT change pins or grant merge/release authority. Do not self-apply `owner-approved`.

Trusted current source of truth only:

- **Experience contract:** `docs/superpowers/specs/2026-09-03-blueskyz-web-v1-c1-1-design.md` — substantive design remains authoritative; its pre-implementation status text is historical.
- **C2 experience foundation:** `docs/superpowers/specs/2026-09-13-c2-cinematic-product-house-design.md` plus `docs/superpowers/plans/2026-09-13-c2-cinematic-product-house-implementation.md`. C2 P0–P6 source changes are merged. Five product profiles are source-listed; source merge/brand imagery does not establish deployed exact-head anonymous access or verify every capability. Keep #291 Product Truth remediation and independent runtime evidence open.
- **Approved C3 successor design:** `docs/superpowers/specs/2026-09-13-c3-living-verifiable-product-experience-design.md` — extends C2 after dependency readiness is proven.
- **Active C3 execution router:** `docs/superpowers/plans/2026-09-13-c3-living-verifiable-product-experience-master.md` — routes C3 into independent child plans; never execute C3 as one mega-PR.
- **Active residual / owner-gated work:** `docs/current-work.json` — canonical current-work router, including product screenshot/owner facts, Human E4, RUM privacy decision, C3 Concierge provider/privacy gate and Spatial/WebGL GO gate.
- **Approved SGPS Premium Experience & Design Excellence v2.0 design spec:** `docs/superpowers/specs/2026-09-27-sgps-premium-experience-excellence-v2-design.md` — authoritative v2.0 experience specification adopting SGPS FULL.
- **Active SGPS v2.0 master plan:** `docs/superpowers/plans/2026-09-27-sgps-premium-experience-excellence-v2.md` — master execution plan routing into independent phases.
- **Approved Brand Kit v4 Standardization design spec:** `docs/superpowers/specs/2026-09-27-brand-kit-v4-standardization-design.md` — authoritative Brand Kit v4 aesthetic standardization specification.
- **Active Experience & Design Convergence v5 plan (Owner-approved 2026-09-27):** `docs/superpowers/plans/2026-09-27-experience-design-convergence-v5.md` — reconciles the v2.0 and Brand Kit v4 plans with Council #293; where they conflict, its adjudication table governs. Marketing is not a payment authority (Owner D-0).
- **Active Brand Kit v4 Standardization master plan:** `docs/superpowers/plans/2026-09-27-brand-kit-v4-standardization.md` — master execution plan for Brand Kit v4 aesthetic standardization and Living Maison.
- **C3 / SGPS delta reconciliation:** `docs/evidence/2026-09-16-c3-sgps-delta-reconciliation.md` — records the live post-C2 baseline and explicit applicability of current SGPS source overlays without silently repinning the project.
- **Historical implementation plan:** `docs/superpowers/plans/2026-09-04-blueskyz-web-v1-c1-1-implementation.md`.
- **Framework decision:** `docs/decisions/0004-web-framework-selection.md` (`ASTRO_7`).
- **Source assurance decision:** `docs/decisions/0005-dual-control-source-assurance.md`; historical pre-ruleset wording is superseded by provider read-back.
- **Canonical domain decision:** `docs/decisions/0006-domain-migration-and-product-subdomains.md`.
- **Architecture decision:** `docs/decisions/0007-sgps-architecture-canonical-model.md`.
- **Canonical architecture model:** `architecture/sgps-model.json`.
- **Derived architecture views:** `architecture/derived-views.json` — `VIEW_IS_DERIVED_NOT_ARCHITECTURE_TRUTH`.
- **Decisions index:** `docs/decisions/README.md`.

Before any material work, refresh live `main`, open PRs/issues, `docs/current-work.json`, provider/ruleset state, and any newer ADR/spec/plan/SGPS truth. A SHA recorded in a plan is a handoff baseline, never permission to ignore newer repository truth.

## C2 foundation doctrine

- **Static-first. Product-led. Cinematic at the moments that matter. Evidence-rich underneath.**
- Product truth remains a prerequisite for product spectacle. If a real screenshot/product fact is absent, record the blocker; never fabricate it.
- C2 changed public composition and disclosure depth, not the authority of SGPS truth/security/provenance systems.
- `ExperienceSpine`, `IntentLens`, and `Atlas` are not required prominent homepage surfaces under C2; do not delete their capabilities merely because the homepage no longer leads with them.
- Cinematic code may consume product/claim truth but may never become a second registry or invent stronger assurance semantics.
- Static/no-JS and reduced-motion states must independently meet the content/action contract.

## C3 successor doctrine

- **Living product. Verifiable intelligence. Adaptive premium experience.**
- C3 extends C2; do not replace canonical truth, source assurance, architecture or accessibility controls.
- C3 is decomposed into independent plans: Experience Craft, Trust Continuum, Living Product, Adaptive Experience, Verifiable Concierge, Living Release Publication, and optional Spatial Halo.
- **C3-A Experience Craft Foundation is the default first runtime wave** after post-C2 readiness is proven.
- Presentation may reorder, reveal, animate, compare or summarize canonical truth; it may never create product/claim/evidence/release truth.
- Visitor intent, reading mode and fidelity are presentation state only and must not mutate lifecycle, claim, evidence or assurance state.
- The Verifiable Concierge is a separately gated application subsystem. No remote AI/model implementation before a dedicated architecture/privacy/security decision and owner approval of provider/runtime/logging/abuse/cost boundaries.
- Spatial/WebGL is an optional hypothesis-driven halo experiment. Native HTML/CSS/SVG comes first; NO-GO is a valid successful outcome.
- Agent-readable public manifests are derived views only and must not leak unpublished products, private evidence, internal paths, secrets or unsupported assurance claims.

## SGPS FULL applicability discipline

- Published SGPS release truth and current source-overlay truth are distinct. Do not silently repin the project to moving `sgps-core/main`.
- Discover current SGPS decisions, classify applicability locally, and record explicit deltas before material waves.
- Current post-C2 reconciliation is recorded in `docs/evidence/2026-09-16-c3-sgps-delta-reconciliation.md`.
- Experience 1.4 / public-truth doctrine is applicable to this public brand surface and must remain preserved by C3.
- Architecture authority/customer-platform doctrine becomes materially applicable if C3 introduces remote AI/customer-platform authority boundaries; it does not authorize those systems by itself.
- RCR is used as the material-risk/control/recovery lens for agentic production work; high-risk C3-E/C3-G decisions require their own scoped treatment/evidence.
- Decision Architecture remains a candidate source overlay and is not globally mandatory for this repository absent an explicit later adoption/promotion decision.

## Hard rules

- Do **not** invent corporate emails, legal prose, product claims, screenshots, photography, owner/product facts, user-research participants, quotes, completion rates or acceptance outcomes.
- Prefer the smallest **sufficient** root-cause change over symptom patches.
- Public content (Owner, 2026-10-25, MANDATORY): every article and customer-facing sentence meets `docs/editorial/PUBLIC_CONTENT_STANDARD.md` (reader first, plain natural VI/EN, truthful claims with no self-praise or unsupported superlatives, VI = EN, search/share hygiene, WCAG 2.2 AA) and `docs/editorial/JOURNAL_PRESS_STANDARD.md`; copy is independently reviewed and polished before publication and re-read on the live site after it.
- Customer-centric decisions (`SGPS-DEC-2026-041`, LOCK): judge the whole customer journey first (CC-1), state any customer degradation explicitly (CC-2), never rank it above security, money safety, privacy or legal constraints (CC-3), and bring customer-vs-cost/speed/prior-choice conflicts to the Owner instead of resolving them silently (CC-5).
- Never weaken tests, lint, truth gates, dependency audit, security controls, source assurance, provider governance or accessibility/performance budgets to go green.
- Canonical organizational origin is `https://blueskyzlabs.com` per ADR 0006. `tonydemo.com` is retired/transition history and must not pass the production public-truth gate.
- Empty public registry + empty email → Act soft-land via `src/lib/act.ts` (About / Security), not a Contact dead-end.
- Normal changes use **branch → PR → exact-head Source Assurance → merge**. Direct-to-`main` is not a fallback.
- Active ruleset `main-promotion-governance` (`22500299`) protects `main`: PR required, strict `Quality Gates` + `Browser Assurance`, conversation resolution, non-fast-forward/deletion blocking, no bypass actors.
- Auto-merge is allowed. A PR that changes a path listed in `scripts/check-merge-policy.mjs` (`PROTECTED_PATHS`: CI, hooks, scripts, brand kit, ADRs, agent/security policy, deploy and gate configs; plus `package.json` changes to scripts/engines/overrides, new dependencies or major bumps. Lockfile-only and patch/minor bumps flow automatically) fails `Quality Gates` until the Owner adds the `owner-approved` label. Agents never add, remove or ask to bypass that label, and never enable auto-merge on such a PR.
- Green evidence belongs only to the exact tested SHA. UNKNOWN / skipped / stale checks are not PASS.
- GitHub Actions is **source assurance only**: read-only token, no persisted checkout credentials, no Cloudflare secrets, no deployment commands.
- Cloudflare Workers Builds remains preview/production build and deployment authority.
- SGPS architecture truth lives in `architecture/sgps-model.json`; diagrams/views are derived. Provider/runtime evidence outranks stale authored topology and must trigger reconciliation.
- Automated/browser E4 evidence does **not** substitute for real-user customer-task and brand-interpretation evidence required by the experience contract; agent walkthroughs and LLM simulations are preflight only.

## Source gates

Canonical source-assurance path:

`frozen install → dependency audit → architecture contracts → typecheck → lint → format → build → client budget → static links → cross-browser/axe → Lighthouse`

Architecture-affecting changes must regenerate/check derived views with `pnpm architecture:views:check`. GitHub Source Assurance repeats deterministic source gates and runs the repository E4 Playwright/axe matrix across Chromium, Firefox, WebKit/Safari-class and mobile Chromium, followed by Lighthouse evidence for PR/main candidates. See `README.md` and `docs/QA_STRATEGY.md` for full commands and promotion flow.

## LONG-RUNNING — LUẬT TOÀN HERMES (Owner chốt 2026-09-19, BẮT BUỘC mọi dự án/mọi agent)

Còn wave/plan/task ACTIONABLE → chạy end-to-end, KHÔNG dừng hỏi/báo cáo; hết wave tự mở wave mới, tự merge an toàn (branch→PR→exact-head gate→merge). Chỉ dừng khi EXTERNAL/MANUAL/BLOCKED-SAFETY hoặc Owner lệnh dừng. Precedence: Safety/Policy/Provider > Mandatory SGPS > Product Truth > ADR/Spec mới > active Plan > repo contracts > impl > conventions. SGPS = discover-everything / ACTIVATE-applicable, exact-identity.

## Harness và trí nhớ (mọi agent)

- Việc tay chân đi qua sgps harness (`scripts/lane-dispatch.mjs`); hook `scripts/harness-tool-hook.mjs`, `harness-edit-budget-hook.mjs` và `harness-session-start.mjs` (cấu hình ở `.claude/settings.json`) chặn subagent làm tay, chặn gõ tay quá ngân sách phiên và nhắc luật đầu phiên. Commit hơn 30 dòng code mang `Drafted-by:` hoặc `No-Go: <loại> <lý do>`.
- Memory (AMG 1.4): hook đầu phiên in mục lục quyết định. Trước khi hỏi Owner hoặc suy lại một quyết định cũ, chạy `python3 scripts/sgps_memory.py find <từ khóa>`; khi chốt một quyết định thì `add` một episode. Repo thắng trí nhớ.

## Harness-first default (SGPS-HFD-1, MANDATORY for every agent: Claude, Codex, Antigravity, Gemini, Hermes, DeepSeek, Cursor, any other)

- The session model directs and reviews; the SGPS harness does hands-on work (code to a spec, drafts, scans, digests, tests) through `scripts/sgps-free-worker.mjs` or the project's `lane-dispatch`: free, then OpenCode Go, then Mistral, then Claude API. No Owner reminder is needed.
- Session model keeps only strategy, security, money, auth, architecture, guards, incidents, public copy and final review. No hand-called model CLI/SDK; model ids come from the registry (control-plane `projections/model-registry.json`), never hard-coded.
- Commits over 30 code lines carry `Drafted-by:` or `No-Go: <category> <reason>`; `scripts/sgps-verify.sh` enforces it for any agent. A missing key/pool/permission goes to the Owner the same turn. Final report states lane runs. Standard: sgps-core `standards/finops/HARNESS_FIRST_DEFAULT_STANDARD.md`.

## Security review ladder (SGPS-SMR-1)

- Review by rung: free pool, sublead (Go/Mistral), lead, manager frontier (registry ids). Mythos once, only as final verify after every pre-golive gate passes. Standard section 8 of `standards/finops/HARNESS_FIRST_DEFAULT_STANDARD.md`.
