---
name: migration-recovery
description: Plan safe migrations, rollback, and recovery drills.
version: 1.0.1
---
# Migration & Recovery Skill

## When to Use
Use for production schema/data migrations, destructive changes, backup/restore or recovery gates.

## Procedure
1. Measure exact source schema/runtime revision and authoritative data owner.
2. Prefer `EXPAND → MIGRATE → CONTRACT` where compatibility matters.
3. Separate code rollback from data rollback/recovery.
4. Define backup/snapshot prerequisites and restoration target.
5. Identify irreversible steps and require the applicable Owner gate.
6. Test duplicate/retry/partial-failure paths when writes are involved.
7. Execute a restore/recovery drill in the strongest safe environment available.
8. Record what is PASS versus NOT VERIFIED by environment.

## Verification
A migration is not release-ready from migration scripts alone; evidence must cover the target data/runtime path and recovery story.
