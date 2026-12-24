---
name: runtime-verification
description: Verify claims in the real or sufficiently faithful runtime.
version: 1.1.1
---
# Runtime Verification

1. Name the target claim, required environment class and evidence scope.
2. Audit the current Execution Environment: stack, runtime versions, package manager, required services, existing test tooling, missing tooling and safety/platform constraints.
3. Define the Minimum Sufficient Test Environment needed to prove the claim. Do not bulk-install unrelated tools.
4. Within the Agent Safety Envelope and task authority, bootstrap missing runtime/test/browser/platform dependencies that can be installed safely; verify versions.
5. Start the real application and required dependencies/services. Apply test migrations and deterministic seed when needed for reproducible behavior.
6. Execute the real build/runtime/provider/browser path when available. Do not substitute mocks, static tests or lower-fidelity simulators for target-runtime proof when they hide the material risk.
7. Capture exact revision/config/version metadata without secrets plus services started, commands executed, runtime paths and logs/traces/screenshots when relevant.
8. Record result as `PASS / FAIL / NOT VERIFIED / NOT APPLICABLE`.
9. If Android/iOS/device evidence is required but the current environment is incapable, run the checks it can prove and hand the platform gate to a genuinely capable environment. Do not call the platform gate PASS.
10. If bootstrap or runtime execution fails, preserve the failure, diagnose root cause, repair/re-run when in scope, otherwise report the exact blocker. Never weaken the gate merely to obtain green output.
11. Separate source implementation success from runtime, device and production readiness.
