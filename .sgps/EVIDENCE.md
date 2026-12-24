# Evidence Doctrine

## Gate statuses

`PASS` · `FAIL` · `NOT VERIFIED` · `NOT APPLICABLE`

No other euphemistic status may be used for a release/phase/security gate.

## Levels

- E0 — researched/strategic.
- E1 — implemented/static.
- E2 — executable evidence from a named runtime/environment.
- E3 — production/user evidence.

## Scopes

Use one or more: `STATIC`, `PORTABLE`, `BUILD`, `INTEGRATION`, `RUNTIME`, `PHYSICAL`, `SECURITY`, `RELEASE`, `USER`, `PRODUCTION`.

## Environment-bound evidence

A material E2/E3 completion record names:
- execution environment and exact source revision;
- relevant runtime/package-manager/tool versions;
- environment detection and bootstrap/install actions actually performed;
- services/containers/dependencies actually started;
- commands and tests actually executed, including passed/failed/skipped disposition;
- runtime paths exercised and evidence artifacts such as logs/traces/screenshots where relevant;
- known limitations, platform-specific areas not executed and the next capable environment when deferred;
- remaining blockers.

A bootstrap attempt that fails is evidence of an environment limitation, not permission to omit the gate. If an applicable dependency/tool can be safely installed within the allowed execution boundary, bootstrap is part of delivery.

## Rules

- A unit test does not prove device keychain/keystore behavior.
- A mock of D1/R2/provider does not prove a live integration.
- A preview runtime does not prove production configuration.
- A browserless/static renderer does not prove responsive/browser interaction behavior.
- A platform gate not executable on the current runner remains non-PASS until a capable runner/device provides evidence.
- A successful source guard must be negatively proven when the guard is blocking.
- Completion reports name tested paths and explicitly list untested paths.
- Audit reports record measured commit/revision and environment.
- “Should work”, static plausibility and self-reported completion are never substitutes for executable evidence.
