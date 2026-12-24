---
name: ux-accessibility-review
description: Review UX states, platform fit and accessibility.
version: 1.2.0
---
# UX & Accessibility Review Skill

## When to Use
Use for meaningful user journeys, onboarding, errors, destructive/financial confirmation, mobile/web accessibility or usability gates.

## Procedure
1. Read selected pinned UX profiles under `.sgps/standards/ux/profiles/` when present, then name the target user, primary job and critical journey.
2. Assess applicable component/screen states: loading, empty, success, error, retry, partial, offline/stale, permission/session and recovery states.
3. Audit the Execution Environment and choose the Minimum Sufficient Test Environment for the UX claims. If browser/E2E/accessibility tooling needed by the task is missing and can be safely bootstrapped, install it rather than skipping the gate.
4. For browser-capable Web/PWA work, use a real browser engine when responsive layout, focus, navigation, text scaling, console/runtime behavior or accessibility is material. Playwright/Chromium, screenshots, traces, console checks, axe and Lighthouse are possible implementations when applicable, not mandatory vendor/tool choices.
5. Check platform adaptation plus keyboard/screen-reader/touch target/text scaling/contrast/non-color semantics appropriate to the selected profiles.
6. Verify localization does not break the critical journey.
7. Distinguish static accessibility checks from real browser/device/user evidence.
8. For Android/iOS/physical-device claims, run the gate only in a genuinely capable environment. Otherwise execute the environment-appropriate subset and record the platform gate `NOT VERIFIED` with the required capable runner/device.
9. Prefer clear behavior and recovery over engagement tricks or decorative complexity.
10. Record release evidence using the Golden UX gates plus environment/toolchain/bootstrap/runtime artifact details; unresolved target-user/device proof remains NOT VERIFIED.

## Verification
A component checklist, screenshot or static DOM test is not proof that the end-to-end journey is usable by target users.
