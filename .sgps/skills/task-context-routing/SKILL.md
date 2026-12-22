---
name: task-context-routing
description: Resolve the smallest applicable SGPS context for a task.
version: 0.1.0
---

# SGPS Task Context Routing

Use this skill after the current project's Effective SGPS Context has been resolved.

## Hard boundaries

- `ROUTE_SELECTED != AUTHORITY_GRANTED`
- `ROUTE_SELECTED != WORK_READY`
- `REFERENCE SGPS != SGPS UPGRADE`
- TCR never establishes execution authorization, release approval, Product Truth, or PASS.

## Procedure

1. Resolve Effective SGPS Context first; fail closed on `SGPS_CONTEXT_NOT_RESOLVED`.
2. Measure task intent and the real touched surfaces; do not trust prompt keywords alone.
3. Build normalized request JSON and run `python tools/sgps_task_context.py route <project-root> <request.json>`.
4. On `ROUTE_NOT_RESOLVED`, hold the affected work and repair context/input/catalog; do not fetch latest SGPS.
5. On `ROUTE_PARTIAL`, identify unresolved route boundaries and continue dependency-independent safe work.
6. Load Level 0 route metadata first.
7. Load Level 1 skill or compact contract only for selected routes.
8. Load Level 2 deep authority only when the current step needs it.
9. Do not load the full SGPS corpus by default.
10. Do not treat candidate source presence as adoption.
11. Hand engineering readiness to GECAS; TCR never establishes `WORK_READY`.
12. Re-resolve on source/context/scope/surface/work-contract drift.

## Progressive disclosure

- Level 0: route id, purpose, activation, authority/skill refs.
- Level 1: selected skill or compact contract.
- Level 2: only the relevant standard/decision/evidence sections needed for the current step.

## Candidate handling

Decision Architecture, Delivery, Cloud Runtime Governance, and GTM remain non-ambient until their own effective promotion/adoption state exists. Explicit source presence is insufficient.
