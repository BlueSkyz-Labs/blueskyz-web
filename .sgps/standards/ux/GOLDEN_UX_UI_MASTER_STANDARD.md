\
# GOLDEN UX/UI MASTER STANDARD

**Document ID:** GUX-2026-08-17  
**Revision:** 1.0  
**Status:** APPROVED FOR GOLDEN TEMPLATE INTEGRATION  
**Decision date:** 2026-08-17  
**Canonical implementation artifact:** This Markdown file  
**Human-readable companion:** `Golden_UX_UI_Master_Audit_and_Handover.docx`  
**Freshness baseline:** External sources re-verified on 2026-08-17  

> **Canonical rule:** This Markdown document is the implementation Source of Truth for AI/coding agents. The DOCX is the human-readable representation. If any discrepancy exists, this Markdown document prevails.

---

## 1. Purpose

This document converts multi-round UX/UI research into an operational standard for the Golden Project System. It is intentionally more than a list of websites. Its job is to make external standards, platform guidance, evidence, design-system practices, product patterns, and current design trends usable by engineers and AI agents without losing authority, scope, or implementation intent.

The standard is designed for production-grade product work. It optimizes for user task success, accessibility, security/privacy, platform correctness, performance, resilience, maintainability, design-to-code consistency, agent-readability, and runtime evidence. Visual polish and trend adoption are important, but they are downstream of those constraints.

### 1.1 Active scope

The Golden UX/UI Standard actively covers:

- Responsive Web and desktop web applications.
- Mobile Web and Progressive Web Apps (PWA).
- iOS and iPadOS applications.
- Android phone applications.
- Android tablet, foldable, resizable-window and adaptive applications.
- SaaS, productivity, admin, workflow and data-heavy products.
- AI-assisted and agentic products.
- Bilingual Vietnamese/English product experiences.
- Offline, degraded-network and resilient UX where relevant.
- Security and privacy UX.
- Performance UX and real-user quality signals.

### 1.2 Deferred coverage

The following are not current investment priorities and MUST NOT create implementation overhead unless a product roadmap explicitly requires them:

- TV / 10-foot interfaces.
- Smartwatch / wearable interfaces.
- Spatial / XR / vision interfaces.

They may remain in the future radar only.

---

## 2. Executive Decisions

The following portfolio-level decisions are approved. Receiving agents MUST preserve their intent unless an explicit portfolio decision supersedes them.

| Decision ID | Level | Approved decision |
|---|---|---|
| UXD-001 | MUST | Golden UX/UI lives inside the Golden Project System as a first-class standards domain; do not create a separate UX repository at this stage. |
| UXD-002 | MUST | Structure the UX domain so it remains independently versionable, composable, machine-readable where useful, and extractable into a separate package/repository later without major refactoring. |
| UXD-003 | MUST | External websites are authorities/provenance, not direct project Source of Truth. Translate relevant external guidance into actionable Golden rules and profiles. |
| UXD-004 | MUST | Use a source hierarchy. Standards and platform authorities outrank pattern libraries and trends. Trends MUST NOT override safety, accessibility, task success, platform convention, or performance. |
| UXD-005 | MUST | Projects consume explicit UX profiles and pinned Golden versions. Do not silently force projects to latest. |
| UXD-006 | SHOULD | Prefer a project-local generated/pinned standards snapshot over Git submodules so agents can work locally and deterministically. |
| UXD-007 | MUST | Cross-platform means shared product semantics and brand with platform-adapted navigation, controls and interaction. It does not mean identical pixel-for-pixel UI. |
| UXD-008 | MUST | Responsive and adaptive design are separate concerns. Adaptive decisions consider available space, input modality, posture/windowing and task context. |
| UXD-009 | MUST | Design tokens are architecture contracts. Use Primitive -> Semantic -> Component -> Platform mapping. DTCG-compatible representation SHOULD be used where practical. |
| UXD-010 | MUST | Significant components and screens must define applicable non-happy-path states; agents cannot ship default-state screenshots only. |
| UXD-011 | MUST | Accessibility requires automation plus human/interaction evaluation. Passing an automated scanner alone is not proof of accessibility. |
| UXD-012 | MUST | UX quality includes performance, resilience and real runtime behavior. Runtime evidence outranks demo appearance. |
| UXD-013 | MUST | Security/privacy interactions are part of UX, including authentication, permissions, consent, recovery, session expiry and destructive actions. |
| UXD-014 | MUST | AI/agentic UX explicitly handles uncertainty, tools, approvals, correction, undo, partial failure, transparency and human control. |
| UXD-015 | MUST | Final release decisions use evidence-based gates (PASS / FAIL / N/A / DEVIATION) rather than relying primarily on subjective numerical UX scores. |
| UXD-016 | MUST | Project deviations from Golden MUST be explicit and traceable; no silent override by an AI agent or implementation team. |
| UXD-017 | SHOULD | Trend adoption follows OBSERVE -> ASSESS -> TRIAL -> ADOPT -> HOLD/RETIRE, separate from normative production rules. |
| UXD-018 | MUST | The receiving Golden Template agent must reconnaissance the current repository and adapt the conceptual architecture to existing good structures rather than copy file paths mechanically. |

---

## 3. Normative Language and Conflict Resolution

### 3.1 Requirement levels

- **MUST:** Required. Failure is a release blocker unless an approved deviation exists.
- **SHOULD:** Expected default. Deviation requires a documented rationale and should be evidence-backed when material.
- **MAY:** Optional enhancement. Use when it improves the target experience without violating higher-level constraints.

### 3.2 Conflict priority

When recommendations conflict, use this priority order:

1. Safety, security and privacy.
2. Accessibility and inclusive access.
3. User task success and error prevention/recovery.
4. Applicable law/regulatory profile.
5. Platform conventions and native behavior.
6. Performance, reliability and resilience.
7. Product consistency and learned behavior.
8. Brand identity.
9. Delight and expressive treatment.
10. Trend/inspiration.

A lower level MUST NOT override a higher one merely because it looks more premium or current.

### 3.3 Regulatory profiles

WCAG and human-centred design are the Golden technical baseline, but legal/regulatory compliance is jurisdiction-specific. The Golden System SHOULD support optional market profiles such as EU accessibility requirements or US public-sector requirements when a product actually targets those markets. The receiving team MUST verify the currently applicable published edition before treating a regulatory document as mandatory.

---

## 4. Research Method and Three-Round Audit

The final decisions were produced from repeated evaluation rather than a single design-system comparison.

### 4.1 Evaluation dimensions

Sources and practices were assessed for:

- Authority and provenance.
- Stability/maturity.
- Platform scope.
- Accessibility relevance.
- Evidence quality.
- Production applicability.
- Cross-platform suitability.
- Design-to-code applicability.
- AI-agent usability.
- Runtime verifiability.
- Maintenance/freshness risk.
- Suitability for Vietnamese-first products and future bilingual/global expansion.

### 4.2 Audit Round 1 - Standards, accessibility and platform correctness

**Finding R1-F1:** WCAG is necessary but not sufficient for native/non-web product accessibility.  
**Implication:** Web uses WCAG 2.2 AA as baseline; native/non-web product work also references WCAG2ICT and platform-native accessibility APIs/conventions.

**Finding R1-F2:** Accessibility guidance, regulatory compliance and design-system accessibility are different layers.  
**Implication:** Do not claim legal compliance solely from WCAG conformance or from using an accessible component library. Apply market-specific profiles separately.

**Finding R1-F3:** The ISO 9241 family provides stronger process and interaction governance than using visual design systems alone.  
**Implication:** Human-centred design, usability concepts, information presentation, navigation/UI design, UI elements, software accessibility and self-assessment all belong in the reference foundation.

**Finding R1-F4:** Platform authority is essential.  
**Implication:** Apple HIG and Android/Material guidance are authoritative for platform-native behavior. Fluent/Carbon/Atlassian can inform product-system design but do not override native platform expectations when building native apps.

### 4.3 Audit Round 2 - Design system, multi-platform and design-to-code

**Finding R2-F1:** The primary risk is no longer lack of UX sources; it is the translation gap from source -> rule -> token/component -> code.  
**Implication:** Golden must operationalize research rather than link-dump it.

**Finding R2-F2:** Cross-platform consistency should share semantics, not force identical widgets.  
**Implication:** Share product vocabulary, information architecture, brand DNA, semantic tokens, accessibility goals and core behavior; adapt navigation, gestures, dialogs/sheets, density, keyboard/mouse/touch behavior and system integration.

**Finding R2-F3:** Android must be treated as adaptive-first for products intended to support larger screens/resizable contexts.  
**Implication:** Layout logic uses window/space/task/posture inputs rather than assumptions such as "tablet = X inches". As verified 2026-10-22, Compose Material 3 Adaptive stable is 1.3.0 (released 2026-08-12) and the 1.4.0 line is alpha; preview/alpha/RC guidance MUST NOT be silently promoted to production baseline.

**Finding R2-F4:** Design tokens should be a design/code contract.  
**Implication:** Adopt Primitive -> Semantic -> Component -> Platform mapping and use the DTCG 2025.10 stable interchange model where it adds practical value.

**Finding R2-F5:** Living component documentation can materially improve AI-assisted frontend work.  
**Implication:** Where the technology stack fits, Storybook or an equivalent living component environment SHOULD expose states, documentation and tests. Storybook 10.3 also demonstrates an agent-aware MCP direction, but tooling choices remain stack-dependent and not universally mandatory.

**Finding R2-F6:** Figma is valuable for design exploration/specification but should not be the sole Source of Truth.  
**Implication:** Design decisions/tokens and implemented component contracts must remain available outside a single design tool. Experimental Figma/agent features live in the trend/tooling radar until mature enough for production dependency.

### 4.4 Audit Round 3 - Runtime evidence, QA and AI-agent governance

**Finding R3-F1:** A conformant-looking screen can still fail the real user.  
**Implication:** Quality needs conformance evidence, behavioral evidence and runtime evidence.

**Finding R3-F2:** Automated accessibility tools cannot establish full accessibility by themselves.  
**Implication:** Combine automated checks with keyboard/focus, screen reader/native assistive technology, zoom/text scaling, contrast, representative workflows and human judgment.

**Finding R3-F3:** AI agents need explicit authority hierarchy and applicability.  
**Implication:** Agents read project profile + applicable Golden rules before browsing trends or inventing new patterns.

**Finding R3-F4:** AI products create failure states traditional UI checklists under-specify.  
**Implication:** Agentic profiles cover uncertainty, streaming, tool execution, approvals, citations/sources when needed, failed/partial tools, correction, undo and human takeover.

**Finding R3-F5:** Numerical quality scores are weak release evidence.  
**Implication:** Use gates with concrete evidence. Scores may summarize, but MUST NOT replace acceptance criteria.

---

## 5. Source Authority Hierarchy

### Tier A - Normative / foundational standards

Use as the strongest baseline for reusable Golden rules:

- ISO 9241-11: usability definitions and concepts.
- ISO 9241-210: human-centred design lifecycle.
- ISO 9241-115: conceptual design, interaction, UI and navigation design.
- ISO 9241-112: principles for presentation of information.
- ISO 9241-161: visual user-interface elements.
- ISO 9241-171: software accessibility.
- ISO 9241-222: self-assessment of the human-centred design approach.
- W3C WCAG 2.2.
- W3C WCAG2ICT for non-web ICT guidance.
- W3C WAI-ARIA / ARIA APG for applicable web patterns and semantics.
- W3C WCAG-EM 2.0 as an evaluation methodology.

### Tier B - Platform authorities

Use for platform-specific interaction and implementation expectations:

- Apple Human Interface Guidelines.
- Android Developers adaptive-app guidance.
- Material Design 3 / Material 3 Expressive / Material 3 Adaptive.
- Microsoft Fluent 2 when building Microsoft-style productivity/enterprise experiences or when its cross-platform design-to-code model is useful.

### Tier C - Evidence-based/product design guidance

Use to improve interaction decisions and domain patterns:

- Nielsen Norman Group usability heuristics and usability-testing guidance.
- GOV.UK Design System / Service Manual patterns and accessibility strategy.
- Baymard Institute when the product includes commerce/search/checkout/form-heavy contexts.
- Microsoft HAX Toolkit for human-AI interaction.
- Google People + AI Guidebook.
- IBM Carbon Design System / Carbon for AI.
- Atlassian Design System / Rovo UI for AI-product language and productivity patterns.

### Tier D - Real-product pattern discovery

Use to discover alternatives and implementation precedents, not to establish mandatory rules:

- Mobbin.
- Page Flows.
- Refero.
- Checklist Design.

### Tier E - Trend and tool radar

Use to observe emerging directions, then assess and trial before adoption:

- Figma product/design workflow developments.
- Google Design and Material trend/research publications.
- Webflow/Adobe and other credible trend reports.
- New agent/design-to-code tooling.

**Hard rule:** Tier D/E inspiration cannot override Tier A/B requirements or evidence-backed Tier C guidance without a documented, user-validated reason.

---

## 6. Verified Source Registry (2026-08-17)

The following registry records canonical references used in the research. URLs are external provenance; Golden implementation should derive rules rather than require agents to browse all sources on every task.

| ID | Authority | Reference | Role / status | Canonical URL |
|---|---|---|---|---|
| SRC-W3C-WCAG22 | W3C | WCAG 2.2 | Standard; web accessibility baseline | https://www.w3.org/TR/WCAG22/ |
| SRC-W3C-WCAG2ICT | W3C | Guidance on Applying WCAG 2 to Non-Web ICT | W3C Note; non-web software/doc guidance | https://www.w3.org/WAI/standards-guidelines/wcag/non-web-ict/ |
| SRC-W3C-WCAGEM2 | W3C | WCAG Evaluation Methodology (WCAG-EM) 2.0 | W3C Note dated 2026-07-23; evaluation methodology | https://www.w3.org/TR/wcag-em-2/ |
| SRC-W3C-APG | W3C WAI | ARIA Authoring Practices Guide | Web accessibility implementation patterns/examples | https://www.w3.org/WAI/ARIA/apg/ |
| SRC-ISO-9241-11 | ISO | ISO 9241-11:2018 | Current usability definitions/concepts | https://www.iso.org/standard/63500.html |
| SRC-ISO-9241-210 | ISO | ISO 9241-210:2019 | Current HCD lifecycle; confirmed 2025 | https://www.iso.org/standard/77520.html |
| SRC-ISO-9241-115 | ISO | ISO 9241-115:2024 | Interaction/UI/navigation design | https://www.iso.org/standard/80773.html |
| SRC-ISO-9241-112 | ISO | ISO 9241-112:2025 | Presentation of information | https://www.iso.org/standard/87518.html |
| SRC-ISO-9241-161 | ISO | ISO 9241-161:2025 | Visual user-interface elements | https://www.iso.org/standard/85790.html |
| SRC-ISO-9241-171 | ISO | ISO 9241-171:2025 | Software accessibility | https://www.iso.org/standard/86308.html |
| SRC-ISO-9241-222 | ISO | ISO 9241-222:2026 | HCD self-assessment; published 2026-06 | https://www.iso.org/standard/88373.html |
| SRC-APPLE-HIG | Apple | Human Interface Guidelines | Apple platform authority | https://developer.apple.com/design/human-interface-guidelines |
| SRC-APPLE-MATERIALS | Apple | HIG Materials / Liquid Glass | Current Apple visual-material guidance; do not use as decorative override | https://developer.apple.com/design/human-interface-guidelines/materials |
| SRC-ANDROID-ADAPTIVE | Google Android | Compose Material 3 Adaptive | Stable 1.3.0 (2026-08-12); 1.4.0 alpha line; verified 2026-10-22 | https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive |
| SRC-M3 | Google | Material Design 3 | Android/material design system | https://m3.material.io/ |
| SRC-M3-EXPRESSIVE | Google Design | Expressive Design research | 46 studies, 18,000+ participants; evidence for expressive-but-functional UI | https://design.google/library/expressive-material-design-google-research |
| SRC-FLUENT2 | Microsoft | Fluent 2 Design System | Cross-platform enterprise/product design reference | https://fluent2.microsoft.design/ |
| SRC-FLUENT-TOKENS | Microsoft | Fluent 2 Design Tokens | Global/alias token architecture reference | https://fluent2.microsoft.design/design-tokens |
| SRC-NNG-HEURISTICS | Nielsen Norman Group | 10 Usability Heuristics | Evidence-informed heuristic review baseline | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| SRC-NNG-TESTING | Nielsen Norman Group | Usability Testing 101 | Real-user iterative testing guidance | https://www.nngroup.com/articles/usability-testing-101/ |
| SRC-GOVUK-DS | UK Government Digital Service | GOV.UK Design System | Accessible service/form/content patterns | https://design-system.service.gov.uk/ |
| SRC-GOVUK-A11Y | UK Government Digital Service | Accessibility Strategy | Explicit warning that design-system use alone is insufficient | https://design-system.service.gov.uk/accessibility/accessibility-strategy/ |
| SRC-HAX | Microsoft | HAX Guidelines for Human-AI Interaction | 18 evidence-based AI UX guidelines | https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/ |
| SRC-PAIR | Google | People + AI Guidebook | Human-centred AI guidance | https://pair.withgoogle.com/guidebook/ |
| SRC-CARBON-AI | IBM | Carbon for AI | AI transparency/explainability components and guidance | https://carbondesignsystem.com/guidelines/carbon-for-ai/ |
| SRC-ROVO | Atlassian | Rovo UI | AI behavior/voice/product language reference | https://atlassian.design/rovo-ui |
| SRC-DTCG | Design Tokens Community Group | Design Tokens Format 2025.10 | First stable interchange specification; Community Group report | https://www.designtokens.org/TR/2025.10/format/ |
| SRC-WEBVITALS | Google web.dev | Core Web Vitals | LCP <=2.5s; INP <=200ms; CLS <=0.1 good thresholds | https://web.dev/articles/vitals |
| SRC-STORYBOOK-103 | Storybook | Storybook 10.3 | Component-driven and MCP/agent-aware tooling reference | https://storybook.js.org/blog/storybook-10-3/ |
| SRC-FIGMA-CONFIG26 | Figma | Config 2026 recap | Trend/tooling radar: Motion, code layers, MCP-connected workflows | https://www.figma.com/blog/config-2026-recap/ |

### 6.1 Source freshness rule

Every external source used to create or change a MUST rule SHOULD record at least:

- Authority.
- Canonical URL/reference.
- Version or publication date when relevant.
- Stable / draft / experimental / deprecated / superseded state.
- Last verified date.
- Scope.
- Derived Golden rule IDs.

Draft, beta, RC or experimental guidance MUST NOT be silently promoted into mandatory production requirements.

---

## 7. Golden UX/UI Operating Architecture

The conceptual architecture is:

```text
External authorities and evidence
            |
            v
      Source Registry
            |
            v
  Golden actionable UX rules
            |
       +----+----+
       |         |
       v         v
 Product      Design-system
 Profiles     contracts/tokens
       |         |
       +----+----+
            v
       Implementation
            |
            v
 Automated + Human + Runtime evidence
            |
            v
      Product improvement
```

### 7.1 Recommended logical location

Integrate the domain inside the Golden Project System, adapted to the existing repository conventions:

```text
standards/ux/
  STANDARD.md
  SOURCE_REGISTRY.*
  CHANGELOG.md

  rules/
    accessibility/
    interaction/
    navigation/
    forms/
    content/
    performance/
    security-ux/
    ai-ux/
    data-visualization/

  profiles/
    web
    pwa
    ios
    android-adaptive
    desktop-web
    ai-agentic
    data-viz
    bilingual-vn-en
    senior-friendly
    offline-resilient

  checklists/
    design-review
    implementation-review
    release-review

  schemas/
  radar/
```

**Important:** These are conceptual boundaries, not mandatory filenames. UXD-018 requires the receiving agent to audit the real Golden repository before deciding the physical layout.

### 7.2 Relationship to other Golden domains

UX SHOULD be treated as a peer domain to:

- Engineering architecture.
- Security.
- Testing/QA.
- Release/operations.

Cross-domain rules must not be duplicated unnecessarily. For example, a security standard may define authentication technical requirements while UX defines safe and understandable authentication/recovery interactions.

---

## 8. Project Consumption and Versioning

### 8.1 Profile composition

Projects MUST select relevant UX profiles rather than load every rule blindly.

Recommended reusable profiles include:

- `core`
- `web`
- `pwa`
- `ios`
- `android-adaptive`
- `desktop-web`
- `ai-agentic`
- `data-viz`
- `keyboard-power-user`
- `dense-information`
- `content-heavy`
- `bilingual-vn-en`
- `senior-friendly`
- `offline-resilient`
- `web-admin`

Profiles MUST remain capability/context based, not hardcoded to a named product.

### 8.2 Example compositions

**Sổ Trọ-like profile composition**

```text
core
+ mobile
+ android-adaptive
+ ios
+ web-admin
+ senior-friendly
+ bilingual-vn-en
+ offline-resilient
```

**Sổ Tâm-like profile composition**

```text
core
+ mobile
+ responsive-web
+ content-heavy
+ bilingual-vn-en
+ accessibility
+ calm-motion
```

**ApexAgent-like profile composition**

```text
core
+ desktop-web
+ responsive
+ ai-agentic
+ data-viz
+ keyboard-power-user
+ dense-information
```

These examples are portfolio illustrations only; Golden profiles themselves must remain generic.

### 8.3 Pinning and local availability

A generated product repository SHOULD be able to record exactly which Golden versions and profiles it consumes, conceptually:

```yaml
golden_project_system: 2.x
standards:
  ux: 1.0.0
ux_profiles:
  - core
  - web
  - ai-agentic
```

A project-local generated snapshot of applicable rules is preferred when it improves local/agent determinism. Generated reference material SHOULD be marked read-only/generated and project-specific deviations should live separately.

### 8.4 Upgrade discipline

Golden updates MUST NOT silently alter production projects. Upgrade tooling/process should surface impacts such as:

- New MUST rule.
- Changed MUST rule.
- New/changed SHOULD rule.
- Deprecated/superseded rule.
- Profile behavior change.

The product owner/agent then intentionally upgrades and verifies impact.

---

## 9. Cross-Platform and Adaptive Rules

### 9.1 Shared vs adapted

**Share across platforms:**

- Product semantics and terminology.
- Core information architecture where the mental model is shared.
- Brand DNA and content principles.
- Semantic design tokens.
- Accessibility goals.
- Core business behavior.
- Error meaning and critical safety semantics.

**Adapt per platform/context:**

- Primary navigation structure/presentation.
- Back behavior.
- Gestures.
- Sheets, dialogs and menus.
- Density and spacing.
- Touch vs mouse vs keyboard behavior.
- Windowing and multitasking.
- System permissions/integration.
- Native accessibility implementation.

### 9.2 Responsive vs adaptive

Responsive design primarily changes layout/reflow as available size changes. Adaptive design may change information structure, pane strategy, navigation model or interaction based on context.

Adaptive decisions SHOULD consider:

- Available window space.
- Task complexity.
- Input modality.
- Window/posture state.
- Content density.
- User capability/context.

Do not infer behavior only from device model or physical inches.

### 9.3 Input modality matrix

Relevant projects SHOULD test the input modalities users can realistically use:

- Touch.
- Mouse/trackpad.
- Keyboard.
- Stylus where relevant.
- Screen reader / assistive technology.
- Switch or alternative input where the platform/product requires it.

Desktop/web products with significant power-user workflows SHOULD treat keyboard UX as a first-class interaction path, not an accessibility afterthought.

---

## 10. Design System and Token Architecture

### 10.1 Token layers

Golden uses the conceptual token chain:

```text
Primitive
  -> Semantic
      -> Component
          -> Platform mapping
```

Example:

```text
blue.600
  -> action.primary.background
      -> button.primary.background
          -> Web CSS / Android Compose / iOS implementation
```

Primitive values MUST NOT leak widely into product code where semantic tokens are appropriate.

### 10.2 DTCG interoperability

The DTCG 2025.10 format is the preferred interoperability reference when a machine-readable cross-tool token format is valuable. It is a stable Community Group report, not a W3C Recommendation; therefore use it pragmatically rather than treating it as a legal/normative standard.

### 10.3 Figma and code roles

Recommended model:

```text
Design semantics/tokens
        |
        +--> Figma/design specification & prototype
        |
        +--> implemented component system
                    |
                    v
                 runtime
```

- Figma MAY be the primary visual design workspace.
- Figma MUST NOT be the only location where critical UX rules/tokens exist.
- Code MUST NOT be the only place where product design semantics are discoverable.
- The implemented component system is the truth for what users actually receive; runtime remains final product truth.

### 10.4 Living component documentation

For web stacks where practical, Storybook or an equivalent SHOULD expose:

- Component usage.
- Variants.
- Key states.
- Accessibility behavior.
- Interaction tests.
- Visual snapshots.

Agent-aware MCP/tooling is an optimization, not a mandatory architectural dependency.

---

## 11. Component and Screen State Contracts

### 11.1 Component states

Each significant interactive component MUST explicitly determine which of these states apply:

- Default.
- Hover.
- Focus / focus-visible.
- Pressed/active.
- Selected.
- Disabled.
- Read-only.
- Loading/progress.
- Success.
- Warning.
- Error.
- Empty/no value.
- Offline/degraded where applicable.
- Permission denied where applicable.
- Long text / localization expansion.
- Text scaling.
- Dark theme/high contrast where applicable.
- Reduced motion where motion exists.

Not every state must be implemented for every component. The requirement is to assess applicability rather than ignore states by default.

### 11.2 Screen/journey states

Critical screens/journeys SHOULD consider:

- First use.
- Empty.
- Populated.
- Loading.
- Refreshing/background refresh.
- Partial success.
- Partial failure.
- Full failure.
- Offline/reconnect.
- Stale data.
- Unauthorized/forbidden.
- Session expired.
- Maintenance.
- Rate-limited.
- Optimistic update and rollback where used.
- Sync conflict where data can diverge.

A feature is not complete simply because its happy path is visually polished.

---

## 12. Accessibility Operating Standard

### 12.1 Baseline

- Web/PWA: WCAG 2.2 AA is the default Golden target unless a stricter product/regulatory target is specified.
- Native/non-web: apply WCAG principles with WCAG2ICT guidance plus platform-native accessibility APIs and conventions.
- Complex custom web widgets: prefer semantic HTML first; use WAI-ARIA/APG patterns when native semantics are insufficient.

### 12.2 Evaluation model

Accessibility verification MUST combine appropriate layers:

**Automation**

- Lint/rules/scanner.
- Component-level accessibility tests where possible.
- Regression checks where practical.

**Interaction**

- Keyboard order and operability.
- Visible focus.
- Accessible names/relationships.
- Zoom/reflow/text scaling.
- Contrast and non-color cues.
- Reduced motion behavior where applicable.

**Assistive technology / human evaluation**

- Screen reader or native assistive technology on representative critical journeys.
- Manual review of meaningful flows.
- User research involving relevant access needs when risk/scale justifies it.

Automated PASS is not equivalent to accessible product PASS.

### 12.3 Evaluation methodology

WCAG-EM 2.0 MAY be used to structure representative conformance evaluation across digital products. Use it as methodology, not as a replacement for WCAG requirements or product-specific usability research.

---

## 13. Performance, PWA and Resilience UX

### 13.1 Performance is UX

For web experiences, target current Core Web Vitals good thresholds as a default engineering/product objective:

- LCP <= 2.5 seconds.
- INP <= 200 milliseconds.
- CLS <= 0.1.

Field/RUM evidence SHOULD be preferred for product truth once available; lab data remains valuable for diagnosis.

### 13.2 PWA/offline state design

Offline-capable or intermittently connected products MUST explicitly define relevant states such as:

- Online.
- Slow/unstable network.
- Offline.
- Reconnecting.
- Stale cached data.
- Background update.
- Update available.
- Failed sync.
- Conflict resolution where concurrent edits can occur.

Do not hide synchronization uncertainty from the user when it can affect data correctness.

### 13.3 Perceived performance

Skeletons, progress indicators, optimistic UI and streaming MAY improve perceived performance only when they accurately represent system state. They MUST NOT mislead users into thinking an operation completed when it has not.

---

## 14. Security and Privacy UX

Security controls that users cannot understand, recover from or safely operate are product failures.

Relevant products MUST define UX for:

- Sign-in/authentication.
- MFA/passkeys where used.
- Reauthentication for high-risk actions.
- Permissions and access requests.
- Consent and data use where required.
- Session expiry.
- Account/data recovery.
- Device or trust-state changes when material.
- Destructive operations.
- Account/data deletion.
- Suspicious activity/security alerts.
- Safe error disclosure.

### 14.1 Destructive action principles

Use confirmation friction proportionate to consequence. Avoid confirmation dialogs for trivial reversible actions; add stronger confirmation or reauthentication for high-impact irreversible operations.

### 14.2 Error disclosure

User-facing errors SHOULD explain what happened, what the user can do next and whether retry is safe. They MUST NOT expose stack traces, secrets or sensitive internal diagnostics.

### 14.3 Privacy by design

Collect/display only data required for the user task. Sensitive data exposure, copy-to-clipboard behavior, notifications, screenshots/previews and logs SHOULD be evaluated when relevant to the product threat model.

---

## 15. Content Design and Localization

### 15.1 Content is part of the UI system

Golden UX covers:

- Terminology.
- Navigation labels.
- CTA labels.
- Helper text.
- Validation/errors.
- Warnings.
- Confirmations.
- Empty states.
- Notifications.
- Onboarding.
- AI explanations and limitations.
- Security/privacy language.

Use the user's language and mental model rather than internal system jargon.

### 15.2 Vietnamese/English design-time testing

Bilingual projects SHOULD test at design/implementation time:

- Vietnamese diacritics and readable font rendering.
- English equivalents.
- Short and long strings.
- Text expansion/wrapping.
- Dates/times/timezones.
- Numbers/currency.
- Names and addresses.
- Truncation behavior.
- Dynamic type/text scaling.

Localization MUST NOT be treated as a final string-replacement phase if it changes layout or comprehension.

---

## 16. AI and Agentic UX Profile

AI products MUST be designed as systems with uncertainty and changing capability, not as ordinary deterministic forms with a chatbot attached.

Use Microsoft HAX, Google PAIR, Carbon for AI, Fluent/Copilot guidance where applicable, and Atlassian Rovo UI as major references.

### 16.1 Required state assessment

An AI/agentic feature MUST determine applicability of:

- AI available/unavailable.
- Thinking/planning.
- Streaming/generation.
- Tool execution.
- Tool approval required.
- Clarification required.
- Partial response.
- Interrupted response.
- Low confidence/uncertainty.
- Sources/citations/provenance when relevant.
- Tool failure.
- Partial tool failure.
- User correction.
- Retry/regenerate.
- Undo/revert.
- Human takeover/handoff.
- Capability/model changes that materially alter behavior.

### 16.2 Human control

AI actions with external side effects MUST expose an appropriate level of preview, confirmation, authorization or undo based on consequence. Do not optimize automation by removing meaningful user control.

### 16.3 Transparency

Users SHOULD be able to understand when AI is involved and, where the stakes warrant it, what inputs/sources/limitations matter. Do not imply certainty that the system does not have.

### 16.4 AI voice and behavior

Voice/tone is product behavior, not just copy. AI should be clear about limits, adapt tone to stakes, avoid false confidence and provide actionable recovery paths.

---

## 17. Data-Heavy and Visualization Profile

Chart choice starts with the user question and data relationship, not aesthetics.

Recommended decision chain:

```text
Question/task
  -> relationship (comparison / trend / distribution / composition / relationship / geography)
      -> visual encoding
          -> chart/table choice
              -> accessible alternative and interaction
```

Data-heavy products SHOULD:

- Preserve readable hierarchy at high density.
- Support keyboard navigation where power users benefit.
- Avoid relying only on color for status/series distinction.
- Provide tables/text alternatives where a chart cannot serve all users.
- Make loading/staleness/partial-data states explicit.
- Avoid decorative dashboards with metrics that do not support decisions.

---

## 18. UX Validation and Release Gates

### 18.1 Three evidence classes

**Conformance evidence** - Did implementation satisfy the applicable rules/standards?  
Examples: accessibility checks, design-system contract, platform behavior.

**Behavioral evidence** - Can target users complete the intended tasks efficiently and recover from mistakes?  
Examples: usability sessions, task success, observed confusion/errors.

**Runtime evidence** - Does the real product behave correctly under production conditions?  
Examples: field performance, errors, latency, failed flows, support feedback, real-device behavior.

### 18.2 Default 12 release gates

| Gate | Required question |
|---|---|
| Product | Is the screen/flow solving the intended user's actual job? |
| IA | Is hierarchy/navigation understandable and scalable? |
| Interaction | Are actions predictable, visible and recoverable where needed? |
| Accessibility | Are applicable WCAG/native requirements verified beyond automated scanning? |
| Platform | Does behavior respect the target platform rather than mimic another platform blindly? |
| Adaptive | Does it work across required spaces/window/input modes, not just a single screenshot size? |
| States | Are applicable loading/empty/error/offline/permission/partial states handled? |
| Content | Are labels, instructions, errors and feedback clear and task-oriented? |
| Localization | Does required VN/EN content remain usable without layout/content failure? |
| Performance | Does perceived and measured performance meet product targets? |
| Security/privacy | Are sensitive/high-impact interactions safe and understandable? |
| Validation | Is there concrete automated/manual/user/runtime evidence proportional to risk? |

### 18.3 Gate result vocabulary

Use:

- `PASS` - requirement verified.
- `FAIL` - requirement not met.
- `N/A` - not applicable, with reason when non-obvious.
- `DEVIATION` - approved exception with traceable rationale/evidence.

A numerical rating MAY summarize the result but MUST NOT replace these gates.

---

## 19. Agent Operating Instructions

### 19.1 Required context order

Before proposing or implementing a significant UX/UI feature, the agent SHOULD read in this order:

1. Product requirements and target users/tasks.
2. Golden manifest/version and UX profile(s).
3. Applicable Golden UX rules.
4. Existing project UX decisions/deviations.
5. Existing tokens/components/patterns.
6. Current implementation/runtime evidence.
7. External research only when current Golden guidance is insufficient, stale, or the task explicitly requires new research.

### 19.2 Default implementation workflow

```text
User/task
  -> applicable profile/rules
      -> existing pattern/component
          -> adapt if needed
              -> implement
                  -> verify states/a11y/platform/performance
                      -> runtime/user evidence
```

Do not default to:

```text
Feature request -> browse inspiration -> invent fashionable UI -> code -> declare success
```

### 19.3 External research behavior

When external research is necessary:

- Prefer official/primary sources for platform/technical requirements.
- Check publication/version/status.
- Separate stable guidance from beta/RC/experimental guidance.
- Record why a source changes a Golden/project decision.
- Do not copy product screenshots/patterns without evaluating target-user fit.

### 19.4 Completion claims

An agent MUST NOT declare UX/UI work complete solely because:

- The UI builds.
- A screenshot looks polished.
- A linter passes.
- An accessibility scanner passes.
- A design-system component was used.
- A subjective score is high.

Completion requires applicable release gates and evidence.

---

## 20. Deviations and UX Decision Records

Projects MUST NOT silently override Golden MUST rules.

A material deviation SHOULD record:

- Golden rule/decision ID.
- Context.
- Reason.
- User/product evidence.
- Alternatives considered.
- Risk introduced.
- Decision/owner.
- Revisit condition/date where appropriate.

Aesthetic preference alone is insufficient to violate accessibility, security, task success or critical platform conventions.

---

## 21. Trend Radar 2026

Trend and tooling research remains useful, but trends are governed separately.

### 21.1 Current radar themes

**ADOPT / strong production direction**

- Adaptive-first layouts where supported form factors require it.
- Semantic design tokens and design/code contracts.
- Accessibility integrated into component and release workflows.
- AI transparency/human-control patterns for agentic products.

**ASSESS / TRIAL depending on stack**

- Storybook MCP / agent-aware component tooling.
- Figma MCP/design-to-code workflows.
- Code layers and motion-as-design-system capabilities.
- Agent-friendly semantic interfaces.

**VISUAL DIRECTION, not normative rule**

- Material 3 Expressive.
- Apple Liquid Glass/material evolution.
- Expressive typography and functional motion.
- Distinctive/anti-AI-sameness product identity.

### 21.2 Expressive design rule

Google's Material 3 Expressive research is notable because it is supported by 46 studies and 18,000+ participants, showing that expressiveness can support usability when hierarchy, size, shape, color and motion are applied intentionally. Golden MAY adopt expressive tactics when they improve hierarchy/discoverability. Expressiveness MUST NOT reduce legibility, contrast, task clarity or target-user comfort.

### 21.3 Trend lifecycle

```text
OBSERVE -> ASSESS -> TRIAL -> ADOPT -> HOLD -> RETIRE
```

A trend does not become a Golden MUST rule merely because it is new, popular or supported by a major design tool.

---

## 22. Implementation Specification for the Golden Template Owner

The receiving Golden Template agent is authorized to implement this decision package end-to-end, but MUST begin with repository reconnaissance.

### Phase A - Reconnaissance

Audit current:

- Repository structure.
- Existing standards architecture.
- UX/design documentation.
- Templates.
- Manifest/versioning mechanisms.
- ADR/decision mechanisms.
- QA/release gates.
- Token/component system.
- Agent instructions.
- Bootstrap/sync tooling.

### Phase B - Gap analysis

Produce a mapping:

```text
Decision ID -> Current state -> Gap -> Planned implementation -> Verification
```

Do not create duplicate mechanisms when a current Golden mechanism already satisfies the intent.

### Phase C - Minimum clean implementation

Implement the smallest coherent system that makes these decisions operational:

- UX standard domain/module.
- Source hierarchy/registry or equivalent.
- Rule severity model.
- Profile composition.
- Version/pinning semantics.
- Project-local agent-readable context where appropriate.
- Deviation/ADR mechanism.
- Release gates.
- Token/component contract integration where applicable.
- Trend radar separation.

### Phase D - Template propagation

Update future-project generation/bootstrapping so a new product can select UX profiles and receive the correct standards context.

### Phase E - Validation

Validate with at least one generated/example project or fixture, where the Golden repository's test strategy allows it.

### Phase F - Compliance report

After implementation, return a Decision Compliance Matrix mapping every `UXD-*` decision to:

- PASS / FAIL / N/A / DEVIATION.
- Repository path(s).
- Test/command/runtime evidence.
- Any unresolved risk.

Do not report complete if a MUST decision is silently omitted.

---

## 23. Decision Traceability Matrix

This matrix demonstrates the required relationship from research authority to implementation. The Golden implementation may expand it.

| Research/source | Finding | Decision(s) | Expected Golden capability | Verification example |
|---|---|---|---|---|
| WCAG 2.2 / WCAG2ICT | Accessibility needs explicit platform scope | UXD-011 | Web/native accessibility profiles and gates | Automated + keyboard/AT/manual workflow evidence |
| ISO 9241-210 / 115 / 222 | HCD is a lifecycle/governance discipline | UXD-003, UXD-015 | Actionable rules + self-audit/release gates | Rule coverage and compliance matrix |
| Apple HIG / Android Adaptive | Native conventions and adaptive contexts differ | UXD-007, UXD-008 | Platform profiles/adapters | Multi-size/input/platform validation |
| DTCG / Fluent tokens | Design/code consistency needs semantic contracts | UXD-009 | Token architecture | Schema/build/component consumption tests |
| NN/g / GOV.UK | Pattern quality still needs real-user validation | UXD-012, UXD-015 | Behavioral evidence in review process | Usability evidence on critical journeys |
| HAX / PAIR / Carbon AI / Rovo | AI behavior has uncertainty and side effects | UXD-014 | AI-agentic profile and state contracts | Failure/approval/undo/correction test cases |
| Storybook / Figma tooling | Agents benefit from real design/component context | UXD-003, UXD-006 | Living local context; optional agent tooling | Agent can discover/reuse actual components |
| Core Web Vitals | Performance is user experience | UXD-012 | Performance gates | Lab + field/RUM when available |

---

## 24. Acceptance Checklist for Golden Integration

The receiving implementation is not considered fully compliant until each applicable item has evidence.

- [ ] UX exists as a first-class Golden standards domain without a new standalone UX repository.
- [ ] UX remains structurally extractable/versionable.
- [ ] Source authority hierarchy is encoded or clearly enforceable.
- [ ] Stable/draft/experimental source status can be represented.
- [ ] MUST / SHOULD / MAY semantics are operational.
- [ ] Product UX profiles are composable.
- [ ] Golden/project version pinning is supported.
- [ ] Projects can receive agent-readable applicable UX context locally where practical.
- [ ] Cross-platform shared-vs-adapted rules exist.
- [ ] Responsive/adaptive distinction is explicit.
- [ ] Accessibility gates combine automation and human/interaction verification.
- [ ] Component/screen state expectations are captured.
- [ ] Performance/resilience UX is integrated.
- [ ] Security/privacy UX is integrated.
- [ ] AI/agentic UX profile exists or can be composed.
- [ ] VN/EN/localization guidance is available to relevant profiles.
- [ ] Trend radar is separated from mandatory rules.
- [ ] Deviation/ADR process exists.
- [ ] Release outcomes use PASS / FAIL / N/A / DEVIATION with evidence.
- [ ] Golden updates do not silently alter pinned projects.
- [ ] At least one end-to-end consumption path is validated.

---

## 25. Compact Handover Prompt for the Receiving Session

Use this prompt together with this file; do not paste the entire research conversation.

```text
You are receiving an APPROVED Portfolio UX/UI Decision Package.

CANONICAL IMPLEMENTATION SOURCE:
GOLDEN_UX_UI_MASTER_STANDARD.md

HUMAN-READABLE COMPANION:
Golden_UX_UI_Master_Audit_and_Handover.docx

The Markdown file is authoritative if any discrepancy exists.

FIRST:
1. Read the Markdown document completely.
2. Reconnaissance the current Golden Project System repository.
3. Map every UXD-* Decision ID to Current State -> Gap -> Planned Implementation -> Verification.
4. Adapt the conceptual architecture to good structures already present; do not copy paths mechanically.
5. Implement full-cycle end-to-end.
6. Do not silently omit, weaken, or reinterpret an approved MUST decision.
7. Verify the implementation with repository/test/runtime evidence.
8. Return a Decision Compliance Matrix for every UXD-* item: PASS / FAIL / N/A / DEVIATION.

Do not declare completion merely because documentation was created or the UI looks polished.
Product Truth + Runtime Evidence remain the final quality criteria.
```

---

## 26. Maintenance Guidance

### 26.1 Review cadence

The Golden UX module SHOULD periodically review fast-moving sources such as:

- W3C accessibility updates.
- Apple HIG/platform changes.
- Android/Material/adaptive releases.
- DTCG specifications.
- AI UX guidance/tooling.
- Figma/Storybook design-to-code/agent tooling.

Stable foundational sources such as ISO human-centred design concepts and NN/g heuristics require less frequent review unless superseded.

### 26.2 Promote changes deliberately

External update -> assess impact -> update source status -> update/introduce Golden rule -> version Golden standard -> publish impact -> project adopts intentionally.

### 26.3 Product Truth rule

The governing principle for all future updates is:

```text
Sources describe what good can look like.
Golden rules define what this portfolio expects.
Design systems define reusable implementation contracts.
Tests verify implementation.
Users verify usability.
Runtime verifies reality.
```

---

## Appendix A - Quick Reference by Product Type

| Product type | Primary profile/reference emphasis |
|---|---|
| Web/SaaS | WCAG 2.2, semantic HTML/APG, NN/g, GOV.UK, Core Web Vitals, product design system |
| PWA | Web stack + offline/degraded/sync/update states |
| iOS/iPadOS | Apple HIG + WCAG2ICT/native accessibility + Golden product semantics/tokens |
| Android phone | Material 3 + native accessibility + Golden product semantics/tokens |
| Android tablet/foldable | Android adaptive + Material 3 Adaptive + multi-pane/window/input testing |
| Enterprise/productivity | Fluent/Carbon/Atlassian patterns + keyboard/density/data states |
| AI/agentic | HAX + PAIR + Carbon for AI + Rovo/Fluent AI patterns + approval/undo/uncertainty states |
| Data-heavy | Carbon/enterprise visualization guidance + accessible alternatives + loading/stale/partial-data states |
| Senior-friendly | Strong hierarchy, legibility, large targets, low cognitive load, error prevention/recovery, real-user testing |
| VN/EN | Localization as design-time constraint, text expansion, Vietnamese typography, locale formats |

---

## Appendix B - Quality Anti-Patterns

The following patterns should trigger review:

- Treating Mobbin/Dribbble-like inspiration as a requirement.
- Copying iOS interactions into Android or vice versa without platform rationale.
- Designing only one mobile width and calling the product responsive/adaptive.
- Using raw colors/spacing throughout product code instead of semantic tokens.
- Building a new component when an existing component can be adapted safely.
- Shipping only default/loading happy-path states.
- Claiming accessibility because an automated tool reports zero issues.
- Adding animation solely for "premium" appearance when it delays or obscures task feedback.
- Using glass/blur/expressive surfaces when they reduce contrast or readability.
- Hiding AI uncertainty or side effects.
- Performing meaningful external actions without appropriate user control.
- Treating Figma as the only record of a critical decision.
- Auto-upgrading project standards without impact review.
- Declaring a UX score above 9/10 without concrete evidence.

---

## Appendix C - Document Control

| Field | Value |
|---|---|
| Document ID | GUX-2026-08-17 |
| Revision | 1.0 |
| Status | Approved for Golden Template integration |
| Canonical artifact | `GOLDEN_UX_UI_MASTER_STANDARD.md` |
| Human companion | `Golden_UX_UI_Master_Audit_and_Handover.docx` |
| Freshness baseline | 2026-08-17 |
| Active platforms | Web/PWA, iOS/iPadOS, Android phone/tablet/foldable, desktop/productivity, AI/data-heavy |
| Deferred platforms | TV, watch/wearable, spatial/XR |
| Conflict rule | Markdown prevails over DOCX |
| Change policy | Versioned, impact-reviewed, no silent project upgrades |
