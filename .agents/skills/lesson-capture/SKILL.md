---
name: lesson-capture
description: Capture a lesson as one ID with the strongest guard.
version: 0.1.0
---
# Lesson Capture

Authority: `SGPS-DEC-2026-035` (proposed; applies only after Owner approval and project adoption). Procedure only. A lesson record is project evidence, never policy, and never grants authority. Schema: `schemas/lesson-record.schema.json`. Validator: `python tools/sgps_lessons.py validate <record.json>`. Example: `examples/lessons/LSN-sotro-001.example.json`.

## When to capture

Capture in the fix PR, at the point of fix, for any of:

- a production incident or user-visible defect;
- a red train, red gate or failed E2E that the lane's own checks did not catch;
- a review or bot finding that names a reusable fault class;
- a mutation that survived (the test suite missed a real break);
- a recurrence of a lesson that already has an ID.

Do not capture one-off typos, pure style, or facts already owned by a standard. A lesson is a failure class plus a rule, not a diary entry.

## 1. Pick the ID

1. Search the project's lesson records (and the control-plane index when readable) for the same failure class before writing anything.
2. Match found: do not write a new lesson. Add a `recurrences[]` entry on the original ID (date, evidence, `level_at_recurrence`) and go to step 3.
3. No match: new ID `LSN-<project>-<nnn>`, next free number in that project, one record file. Never re-word an existing lesson as a second record in another file; reference its ID.

## 2. Write the record

Fill every schema field. Keep `rule` to one sentence, `reuse_boundary` honest (where it does not apply), and `source` to the exact repo and commit. No secrets, tokens, personal data or production content (AGENTS rule 8). Validate before committing.

## 3. Choose the strongest feasible guard

| Level | Guard | Kind |
|---|---|---|
| G0 | prose only | prose |
| G1 | checklist item in a skill or lane brief | checklist |
| G2 | test or selfcheck in the project | test, selfcheck |
| G3 | preflight/ladder gate, lint or static rule (ESLint, Semgrep custom rule) | preflight, lint, semgrep, gate |
| G4 | portable guard shipped by SGPS for every applicable project | any G3 kind, test, selfcheck |

Pick the highest level you can build and prove in this PR. G2 and above need `guard.path` and `guard.negative_proof`: break the protected invariant, show the guard fails, restore (AGENTS rule 15). A guard whose negative proof was not run is `NOT VERIFIED`, say so in the record.

Stay at G1 only for judgment-only lessons, with `guard.judgment_only_reason`. State `GUARDED` needs G2 or above, or G1 with that reason.

## 4. Recurrence

A recurrence must either raise the guard by at least one level in the same fix PR (`escalated_to`, `escalation_status: DONE`, and `guard.level` updated), or carry an Owner-visible `reason_if_not`. A proposed but unbuilt escalation is `escalation_status: PROPOSED` and stays an open item in the handover.

A recurrence at G2 or above means the guard was wrong or too narrow. Fill `guard_root_cause` and fix the guard, not just the instance.

## 5. PR and handover

- The fix PR carries the record (or the recurrence entry) next to the fix and the guard.
- The lane or train handover lists new, recurred and still-open-escalation lesson IDs. Do not paste lesson text into the handover; reference the ID.
- Promotion to SGPS is not yours to do. When a lesson applies to two or more projects, or is portable by nature, flag the ID to the control plane; promotion follows the Owner path in `skills/portfolio-update/SKILL.md`.

## Do not

- Grow always-on context with the lesson text. The guard is how agents learn it; routing is by task skill checklist.
- Loosen, skip or delete a guard to get green. Retire a lesson (`state: RETIRED`, `retired_reason`) only when its guard is genuinely obsolete.
- Count missing recurrence data as zero. Unknown is `NOT VERIFIED`.
