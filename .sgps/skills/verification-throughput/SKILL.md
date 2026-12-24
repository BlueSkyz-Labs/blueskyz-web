---
name: verification-throughput
description: Shift verification left and keep trains fast and honest.
version: 0.1.0
---

# Verification Throughput

Canonical authority: `decisions/SGPS-DEC-2026-034-verification-throughput-shift-left.md` (R1-R9), beneath the pinned GTS, GECAS, `SGPS-DEC-2026-005` and the Agent Safety Envelope. The decision is `PROPOSED` until the Owner approves it; before then this skill is guidance, not an obligation. It grants no authority: a preflight PASS, a reused stage or a first-pass rate never replaces the exact-head ladder.

Use it when you add or change a verification gate, prepare a commit, handoff or merge train, touch a lockfile, change test parallelism, read a perf/E2E result, promote to production, or judge another lane's work.

## 1. Preflight template contract (R1)

Expose one command (name is project-chosen, for example `npm run preflight`). Declare in the project, not here:

| Item | Contract |
|---|---|
| Gates | The cheap deterministic ladder gates plus tests related to the diff. List each by name |
| Run mode | Run all gates; never stop at the first failure; print every failure |
| Exit | `0` only when every gate passed. A gate that cannot run is `NOT VERIFIED` and non-zero |
| Shared code | Patterns and rules come from one module the ladder also imports. No copied regex |
| Related tests | Unmapped file means the broader set, never fewer |
| Output | Location and rule only. Never print a matched secret |
| Selfcheck | A mutant for each of: gate removed, gate always passes, exit swallowed, stop at first failure, forked pattern. Each must fail the selfcheck |

Procedure: run it before every commit, lane handoff and train inclusion; paste its exit code and failing gate names into the handoff.

## 2. Train runbook (R2)

1. Merge a pull request into the train branch, then re-run preflight on the new head.
2. Start the ladder on that exact SHA. Record `SHA | stage | start | status` in the durable log (append-only, not on a volatile disk, no secrets).
3. If an earlier stage fails, the head is superseded or the base moved, abort at once. Log `ABORTED | SHA | stage reached | reason`. Skipped stages are `NOT VERIFIED`.
4. Reuse a green stage only when the SHA is identical (for example E2E-only after a green ladder). Any new commit, merge or rebase resets every stage.
5. Train size starts at 6 pull requests or fewer; a larger one needs a written reason.
6. Check-in loop: compare the current boot identity and worker liveness to the log. On a reboot, write `ABORTED | host-restart` and requeue. Never mark it PASS.

## 3. Intent-test review (R3)

For each new or changed test or guard ask: what harmless change would fail it, and what broken invariant would still pass it? Fix both. Before merging a pattern change (secret scan, lint, ban list), run it over the whole repository and over other open lanes' fixtures. For a copy guard, assert the exact approved claim and the absence of the overclaim.

## 4. Stale-base dependency check (R4)

1. Confirm the branch base equals the current base tip (`git merge-base --is-ancestor <base-tip> HEAD`); if not, rebase and regenerate the lockfile.
2. Re-run the audit on that head.
3. Compare resolved versions with the base lockfile (direct and transitive). Any decrease fails unless a recorded decision names it.
4. A major-version change needs the lifecycle review, not only an audit.

## 5. Parallelism and load (R5, R6)

- Parallelism: measure on the target host (cores, workers, wall time, failures), fix shared-state tests, enable only after 2 consecutive green runs. Report a speed-up only if measured.
- Load: record host load and core count with every perf/E2E run. Load much greater than cores means `NOT_VERIFIED`. Triage each failure as real, environmental or perf-under-load, then re-run on a quiet host or cloud session before a verdict.

## 6. Progressive delivery (R7)

Merge is not promote. Promote in steps with health checks, automatic rollback, the exact commit bound, an evidence journal and a resumable state. Migrations are expand-only; contract steps ship later and separately. Read the platform's current rollback page before relying on its behaviour.

## 7. Judge-mutation protocol (R8)

1. The judge is a different lane from the maker.
2. List the mutations the lane says it ran.
3. Choose at least one mutation not on that list that breaks a protected invariant.
4. Apply it, run the lane's tests, record the failing test (or the gap if none fails), restore, and show the restore is clean.
5. Report `mutation | expected | observed | restored`. No independent mutation means the review is incomplete.
6. If a tool or classifier blocks an edit to a gate or to your own permissions, stop and report to the Owner. Do not route around it.

## 8. Flow metrics (R9)

Per train record first-pass by stage at an exact SHA (a retry is not first-pass), wall time, failure-class counts and serial versus parallel test time. Do not loosen a gate to improve a number.

## 9. Billed build minutes (`SGPS-DEC-2026-050`)

Never remove the only run of a check to save cost (F0). The deploy build builds the artifact and does not re-run the ladder (F1, guarded by a selfcheck). Exclude non-shipping paths from deploy triggers (F2), cache dependencies (F3), keep branch builds off unless previews are used (F4), batch merges into trains, because each push costs connected Workers × build time (F5), and read the bill back weekly (F6).

## Handover

State what ran, on which SHA, with exit codes, what is `NOT VERIFIED` or `PENDING`, and the project-local negative proofs from section 7 of the decision.
