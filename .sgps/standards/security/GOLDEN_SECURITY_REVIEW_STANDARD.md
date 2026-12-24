# Golden Security Review Standard (GSRS)

**Document ID:** GSRS-2026-08-18  
**Version:** 1.0.0  
**Status:** LOCK  
**Owner:** Portfolio Owner  
**Last verified:** 2026-08-18

## 1. Purpose

GSRS defines how SGPS projects reason about security scope, threats, controls, vulnerability disposition, residual risk, runtime evidence and incident learning. It is a verification standard, not a scanner catalog or compliance certificate.

Security is blocking quality when a real boundary is unresolved. Missing evidence is `NOT VERIFIED`, never implied PASS.

## 2. Truth model

```text
Product SoT / data classes / risk
              ↓
        Security Contract
              ↓
 threat model / abuse paths / invariants
              ↓
      Security Control Registry
              ↓
 source/config/manual/runtime methods
              ↓
 executable verification → GTS TST-* evidence
              ↓
      Security Review Evidence
      ↙                     ↘
 findings/disposition      runtime/incident evidence
      ↓                     ↓
 residual risk / release decision / recovery
```

GSRS owns security **scope, threat, control, finding and disposition**. GTS owns executable test identity and run evidence. Do not duplicate test-run truth inside GSRS.

## 3. Security Contract

Every adopting project maintains `docs/security/SECURITY_CONTRACT.json`.

It must define:
- risk tier and selected GSRS profiles;
- non-empty assets and trust boundaries;
- attacker-controlled inputs known at review time;
- material security review triggers;
- falsifiable critical security invariants;
- mandatory release semantics.

`core` is always selected. Project-specific law, privacy, contractual or safety requirements may only make the contract stricter.

Mandatory release policy:
- unresolved critical findings block release;
- unavailable proof remains `NOT VERIFIED`;
- scanner output alone cannot create security PASS;
- critical accepted risk is forbidden.

## 4. Threat and attack-surface review

Maintain the project threat model under `docs/security/THREAT_MODEL.md`.

Review at least:
- actors and attacker capabilities;
- assets and authority;
- attacker-controlled inputs;
- trust boundaries and external interfaces;
- abuse cases / attack paths into privileged sinks;
- preventive control owner;
- detection/evidence;
- recovery/rollback;
- residual risk.

Re-review when a selected `review_trigger` changes. A stale threat model is not evidence that a new boundary is safe.

## 5. Atomic Security Control Registry

Every control in `SECURITY_CONTROL_REGISTRY.json` has stable `SEC-<DOMAIN>-NNN` identity and records:
- applicability and reason;
- profile and control family;
- security invariant and threat/abuse references;
- verification methods;
- GTS `TST-*` references when executable proof is required;
- owner, review date and source references.

Control families:
`architecture`, `identity-access`, `data-secrets-crypto`, `input-output`, `dependency-supply-chain`, `configuration-least-privilege`, `observability-incident`, `resilience-recovery`, `vulnerability-management`, `ai-agentic`.

Verification methods:
`threat-model`, `source-review`, `negative-test`, `config`, `dependency-analysis`, `manual`, `runtime`.

Declared verification methods are required proof dimensions for PASS, not labels. Each method requires matching typed evidence: `threat-model → threat-model`, `source-review → review`, `negative-test → test`, `config → config`, `dependency-analysis → dependency-analysis`, `manual → manual`, `runtime → runtime`. Scanner evidence may supplement a review but does not satisfy another method by itself.

A `negative-test` method requires at least one GTS test reference. A runtime control cannot PASS without runtime evidence.

## 6. Core review invariants

### Secure by design
Prefer safer defaults and product-owned controls over shifting routine hardening burden to end users.

### Identity and access
Authenticate and authorize at authoritative boundaries. Check final object/resource identity and ownership before mutation. Protect privileged functions, properties, sessions and sensitive business flows. Fail closed.

### Data, secrets and cryptography
Classify data before storage, logging, sync, third-party or AI routing. Never place secrets into generic logs or untrusted context. Use maintained standard cryptography and explicit key ownership/lifecycle; preserve crypto agility instead of bespoke algorithms or frozen assumptions.

### Input/output boundaries
Treat external, stored, model, tool and connector content as untrusted. Normalize/validate before privileged sinks. Validate generated/tool output before command, query, file, network or authorization-sensitive use.

### Dependencies and supply chain
Inventory runtime/build providers and dependencies; record purpose and authority; pin/lock where practical; verify provenance/signing/ref protections only when they are actually enforced. Do not infer SLSA/OpenSSF maturity from prose.

### Least privilege and configuration
Minimize ambient authority, exposed interfaces, default permissions and destructive capabilities. Privileged operations require explicit scope and, where appropriate, approval.

### Detection and incident response
Critical boundaries need privacy-safe but actionable detection/evidence plus recovery. Incidents and confirmed vulnerabilities feed regression/control/test updates when applicable.

## 7. Vulnerability finding and disposition

A scanner/CVE/CVSS value is a **finding lead**, not complete risk truth.

Disposition considers:
- exploitation evidence;
- reachability;
- exposure;
- asset/business impact;
- compensating controls;
- evidence quality.

CISA KEV and EPSS may inform prioritization. EPSS is probability input, not an environment-aware risk score.

Mandatory rules:
- `critical + OPEN` → `IMMEDIATE` and release-blocking;
- `critical + ACCEPTED_RISK` → invalid;
- `known-active + reachable|conditional + OPEN` → `IMMEDIATE` and release-blocking;
- any `ACCEPTED_RISK` → owner + rationale + expiry; `high` additionally requires compensating controls;
- `NOT_AFFECTED` → current reachability must be `unreachable`, with concrete evidence + rationale;
- `FALSE_POSITIVE` → concrete evidence + rationale that the finding itself is erroneous;
- `FIXED` / `MITIGATED` → remediation evidence.

Do not suppress a scanner finding merely to make a gate green.

## 8. Security Review Evidence

Reviews are bound to exact revision/environment and use:
`BASELINE`, `DELTA`, `DEEP`, or `INCIDENT`.

Control states:
`PASS`, `FAIL`, `NOT VERIFIED`, `NOT APPLICABLE`.

PASS/FAIL requires typed evidence. PASS must contain the evidence kind required by every declared verification method. `scanner` alone cannot create PASS. For BASELINE/DEEP reviews every applicable registered control must be represented. `NOT APPLICABLE` must agree with durable registry applicability.

Security findings and residual risks are recorded independently from control PASS state. A finding can invalidate a release even when unrelated controls pass.

## 9. AI and agentic security

When `ai-agentic` applies:
- prompt/retrieved/tool/connector/model output is untrusted data;
- minimize tool functionality, permissions and autonomy;
- protect identities, credentials and cross-tenant/context boundaries;
- validate tool arguments/outputs before privileged execution;
- require confirmation/approval for destructive or high-impact operations where supported;
- treat MCP/plugin/model/provider additions as supply-chain and authority changes;
- bind runtime agent security evidence to exact runtime/version/environment;
- unsupported enforcement stays `NOT VERIFIED`.

The Agent Safety Envelope remains the execution-boundary contract; GSRS supplies the project security review/disposition layer.

## 10. Profiles and applicability

Profiles select families to review; they do not install tools.

A required family cannot disappear silently. If genuinely inapplicable, represent it with an explicit `NOT_APPLICABLE` control and rationale.

Named scanners, pentest suites, SAST/SCA/DAST products, WAFs, SIEMs and AI red-team platforms remain project choices.

## 11. External frameworks

NIST SSDF, NIST Digital Identity, NIST incident-response guidance, CISA Secure by Design/KEV, OWASP ASVS/API/MASVS/LLMSVS/Agentic guidance, OpenSSF OSPS, SLSA, FIRST EPSS and SEI SSVC are reference inputs.

GSRS does not claim certification or conformance merely because controls are mapped to these references. Draft standards are WATCH inputs unless explicitly adopted later with fresh evidence.

## 12. Verification

```bash
python tools/sgps_security.py self-test
python tools/sgps_security.py source-gate
python tools/sgps_gate.py source
```

Static source PASS is not production security proof. Clean-release, runtime, agent, environment and real-project evidence remain separate gates.
