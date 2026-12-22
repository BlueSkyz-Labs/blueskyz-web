---
name: dependency-provider-review
description: Review runtime dependencies and external providers.
version: 1.0.1
---
# Dependency & Provider Review Skill

## When to Use
Use before adding or materially changing a runtime SDK, external provider or platform dependency.

## Procedure
1. State the concrete problem and why existing primitives are insufficient.
2. Record package/provider version, purpose, data classes and network destinations.
3. Review security advisories, maintenance health and licensing/terms relevant to use.
4. Review privacy/store/compliance impact and data retention/training policy where applicable.
5. Define failure behavior, cost/budget guardrails and exit/migration strategy.
6. Pin/lock dependencies appropriately and update provider/SDK inventory.
7. Verify the integration in the real boundary it affects.

## Verification
Do not approve a provider because the SDK compiles; verify data flow, failure behavior and replacement boundary.
