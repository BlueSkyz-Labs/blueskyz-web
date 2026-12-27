---
name: performance-budget
description: Gate performance, stability and friction budgets.
version: 0.1.0
---
# Experience Performance & Friction Budget

Use this skill when a project:

- adds or changes a user-facing route/screen, media, fonts, scripts, third-party code or native UI;
- adds or materially changes a critical user journey;
- changes main-thread/rendering work, service latency, loading/degraded states or blocking interaction steps;
- sees a performance, responsiveness, stability or friction gate go red;
- prepares an applicable Go-Live boundary;
- adopts SGPS-DEC-2026-025 / SGPS-DEC-2026-028.

## 1. Reconstruct current truth

- Record the exact revision and the Execution Environment (runner class, browser and Lighthouse version, throttling mode).
- Read the project's budget file and gate wiring. If there is none, the state is `NOT VERIFIED`, not green.
- Measure the base branch first. A budget that the base already fails, or passes with no margin, belongs to the base, not to your change.

## 2. Declare the budget

For each critical route/journey and representative form factor/device class, declare a platform-appropriate **Experience Performance & Friction Contract**.

For browser-facing routes (mobile is mandatory), declare:

- **Ceilings:**
  - LCP ≤ 2500 ms;
  - CLS ≤ 0.1;
  - TBT ≤ 200 ms (the lab proxy for INP).
- **Warning** at 85% of each ceiling.
- **Resource budgets** as bytes per type (document, script, stylesheet, font, image), plus the count of render-blocking requests.

Start from measured values plus headroom. Never start from the ceiling.

### Native and service adapters

Do not convert every platform into Lighthouse metrics.

- Apple native: measure interaction responsiveness, hangs/hitches and frame pacing with platform tooling; use <100 ms main-thread work as the default ceiling for discrete interaction unless Product Truth is stricter.
- Android native: measure slow/janky and frozen-frame behavior; at 60 Hz >16 ms is slow and >700 ms is frozen, adapting the frame interval for higher refresh rates.
- Backend/service: declare latency/SLO/error budgets at the user-visible boundary and retain an end-to-end critical-journey check.

### Friction budget

For each critical journey, record the material waits, blocking confirmations, reauthentication, repeated entry, navigation/reloads/context switching, error recovery/retry/undo/back and interruption/resume behavior. There is no universal click-count target; every blocking step needs a product, correctness, safety, security, compliance or irreversible-risk reason.

## 3. Measure honestly

- Take the median of at least 3 runs, on a production build served like production.
- Compare base and head in the same environment and session. Absolute numbers from different machines are not comparable.
- Keep the reports for every failing run.

## 4. Diagnose before fixing

Find what actually delays the metric:

- the LCP element and its phases;
- render-blocking resources;
- requests started before LCP and their priority;
- main-thread work (style, layout, paint, script).

Usual levers:

- Do not ship render-blocking CSS for below-the-fold sections. Inline small section styles where CSP allows inline styles.
- Use `content-visibility: auto` with measured `contain-intrinsic-size` for long below-the-fold sections.
- Use `fetchpriority="low"` for decorative above-the-fold images that are not the LCP element, and `loading="lazy"` for below-the-fold images.
- Size images to their display size.
- Preload the LCP resource only when the engine reuses the preload.

Prove each lever by measurement. Drop a lever that breaks the experience, even if it improves the number.

## 5. Gate and prove the gate

Go-Live for the affected journey is non-PASS when the applicable contract is missing, exact-head evidence is absent, a protected budget is exceeded, material jank/hang/freeze is reproducible, or avoidable blocking friction has been introduced without a justified exception.

- Resource budgets fail closed; lab metrics use the median and allow one re-run to confirm.
- **Negative proof:** introduce a safe non-production regression relevant to the protected experience property and show the gate fails. Then revert the fixture.
- Never raise a budget to pass a change. A budget increase is a protected, Owner-approved change with a written reason.

## 6. Record the cost of the change

In the pull request, record:

- the routes affected;
- base versus head medians;
- resource deltas;
- the verdict: `no regression` or `regression accepted within budget: <reason>`.

## 7. Production stability

For production services, declare:

- availability and error-rate SLOs over 28 days;
- a synthetic critical-journey check;
- an error-budget policy.

While the error budget is exhausted, ship only fixes, security and reliability work.

## 8. Optimize the right layer

Measure first. Diagnose whether the dominant user-visible delay is network, server, query/storage, serialization, main-thread/script, style/layout/paint, media/font, hydration/rendering, state coordination, or needless interaction flow.

Prefer the smallest reversible change that moves the measured user outcome. Do not rewrite architecture solely for benchmark aesthetics, and do not hide latency with misleading optimistic UI.

## 9. Report

Use `PASS / FAIL / NOT VERIFIED` per route and per SLO. Lab evidence never proves field experience.

In a handover, state:

- the environment class;
- the runs and their medians;
- the report locations.
