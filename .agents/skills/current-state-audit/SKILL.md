---
name: current-state-audit
description: Audit current repo truth before decisions.
version: 1.0.1
---
# Current-State Audit

1. Identify authoritative branch/revision and fetch/measure it.
2. Record commit SHA.
3. Read root AGENTS + product Source of Truth + active state/task only.
4. Inspect code/contracts relevant to the requested scope.
5. Build Intent / Implementation / Runtime matrix.
6. Record drift and gaps; never paper over conflicts.
7. If audit is long or repo may move, re-measure before final conclusion.
8. Output `PASS/FAIL/NOT VERIFIED/NOT APPLICABLE` for evidence claims.
