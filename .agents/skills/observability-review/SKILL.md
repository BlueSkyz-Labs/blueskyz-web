---
name: observability-review
description: Review useful, privacy-safe runtime observability.
version: 1.0.1
---
# Observability Review Skill

## When to Use
Use when adding logs, telemetry, traces, metrics, release correlation, alerting or cost/usage observability.

## Procedure
1. Name the operational question each signal answers.
2. Prefer bounded structured metadata over raw payload logging.
3. Explicitly deny secrets, private free text, tokens and sensitive provider payloads.
4. Correlate request/operation with deploy/version where useful without exposing identity unnecessarily.
5. Bound cardinality, retention, sampling and cost.
6. Verify the real runtime emits the intended fields and privacy sentinel checks remain clean.
7. Record dashboards/queries/runbooks only when they support an actual response need.

## Verification
Static logging code is not runtime observability proof; verify emitted production-like signals and absence of forbidden data.
