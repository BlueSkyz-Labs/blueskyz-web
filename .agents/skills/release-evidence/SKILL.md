---
name: release-evidence
description: Verify phase and production release evidence.
version: 1.1.0
---
# Release Evidence

- Record exact commit and dependency/build inputs.
- Audit the release Execution Environment and bootstrap the Minimum Sufficient Test Environment/toolchain required for applicable gates. A missing safely installable test/runtime tool is not a reason to skip verification.
- Record relevant environment/runtime/package-manager/platform tool versions and bootstrap actions.
- Run full applicable verification using the real services/runtime path or a simulation with fidelity sufficient for the release claim.
- Verify migrations/data compatibility and rollback/recovery path.
- Verify target runtime/deployment version.
- Record services started, commands/tests executed, runtime paths exercised and evidence artifacts.
- Record security/dependency residuals, accepted risks and platform-specific gates that remain `NOT VERIFIED`.
- Do not promote PREVIEW/STATIC evidence into RUNTIME/DEVICE/PRODUCTION.
- If bootstrap/test/deploy verification fails, diagnose and rerun when repairable; do not bypass or weaken the gate to obtain PASS.
- Produce a release manifest and explicit unresolved gates.
