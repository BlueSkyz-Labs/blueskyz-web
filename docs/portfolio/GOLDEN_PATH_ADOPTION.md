# Golden Path adoption (SGPS-DEC-2026-069, GPP 1.0)

Project: `sgps-marketing` (repository `BlueSkyz-Labs/blueskyz-web`) · Kind: `app-web` (traits `app_ui`, `app_public_web`) · Updated: 2026-12-22 6:20 PM GMT+7 · Revision: `main@1d07ae6` plus the v1.15.0 repin branch

Checker, run from sgps-core `main@37c249f` (the registry of checks moves faster than releases):

```text
python3 <sgps-core>/tools/sgps_golden_path.py check --repo .
GOLDEN_PATH_CHECK ADOPTION_PENDING checked=89 present=29 missing_required=45 missing_recommended=15 (presence only, not proof of operation)
```

Before this branch the score was 26/89 (29%). This branch adds GP-01 (`sgps.lock.json`), GP-02 (`docs/portfolio/INHERITANCE.json`) and GP-03 (this file). A present file is not proof that the control works.

| Stage                 | Present | Missing (`*` = recommended)                                                                                             | Gap or note                                                                                                                                                                                                  |
| --------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P0 Bind and bootstrap | 12/14   | GP-36\*, GP-45                                                                                                          | GP-45: the SBD mapping exists at `docs/sgps/adoption/SGPS_DEC_2026_017_SECURITY_BY_DEFAULT.md`, not at the Golden Path path                                                                                  |
| P1 Work-ready         | 0/3     | GP-13, GP-58, GP-73\*                                                                                                   | Handover template is in the v1.15.0 review templates                                                                                                                                                         |
| P2 Build              | 9/18    | GP-20, GP-21, GP-23\*, GP-48, GP-50, GP-51, GP-52, GP-70\*, GP-76\*                                                     | GP-20/21: this repo uses `scripts/lane-dispatch.mjs`; the Golden Path wants `scripts/sgps-free-worker.mjs` or `scripts/lib/harness-pin.json` (protected path)                                                |
| P3 Verify             | 2/19    | GP-06, GP-07, GP-08, GP-24, GP-25, GP-26, GP-28\*, GP-46, GP-74, GP-77, GP-78, GP-83, GP-90, GP-91, GP-92, GP-93, GP-94 | GP-07/08/46/78 live under `docs/security/`, GP-24 under `scripts/`, GP-25 under `.github/`: protected paths. GP-90 (auth pages) has no sign-in to apply to                                                   |
| P4 Merge              | 0/3     | GP-04, GP-71\*, GP-96\*                                                                                                 | Merging is governed by ruleset `main-promotion-governance` and `scripts/check-merge-policy.mjs`; `.sgps/merge-gate.json` would be a second gate and needs the Owner's acceptance (v1.14.0 repin plan row P7) |
| P5 Ship               | 4/13    | GP-11, GP-12, GP-63, GP-64, GP-65\*, GP-68\*, GP-69, GP-75, GP-98\*                                                     | GP-98 (demo scenes) applies only to a try-it page                                                                                                                                                            |
| P6 Operate            | 1/8     | GP-10, GP-16, GP-29, GP-32, GP-33\*, GP-54, GP-55\*                                                                     | GP-16/29 are paid go-live records; the site is not payment authority (Owner D-0)                                                                                                                             |
| P7 Measure and learn  | 0/5     | GP-09, GP-53, GP-56, GP-57\*, GP-95                                                                                     | GP-09 is why `sgps_cx.py doctor` fails                                                                                                                                                                       |
| P8 Improve            | 1/4     | GP-18, GP-27, GP-49                                                                                                     |                                                                                                                                                                                                              |
| P9 Hygiene            | 0/2     | GP-15, GP-17\*                                                                                                          |                                                                                                                                                                                                              |

Automation level per stage: NOT_VERIFIED (not measured on this branch).

Schedules registered (daily, weekly, monthly): NOT_VERIFIED.
Last go-live review: `docs/evidence/2026-10-03-golive-paid-ready-gap.md` · Last orphan scan: none · Last journey and speed sweep: NOT_VERIFIED.

## Exceptions proposed (not in force)

An exception needs the Owner and an expiry of at most 90 days, so none is written into `INHERITANCE.json` yet. Candidates: GP-90 (no sign-in), GP-16 and GP-29 (no payment), GP-98 (no try-it page), GP-04 (the ruleset already gates merges).

## Owner-only steps still open

- Protected-path records (`scripts/`, `.github/`, `docs/security/`, `.claude/`) need the `owner-approved` label on their PR.
- Accept or decline a second merge gate (`.sgps/merge-gate.json`, GP-04).
