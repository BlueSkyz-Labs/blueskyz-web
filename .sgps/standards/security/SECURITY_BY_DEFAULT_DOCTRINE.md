# SGPS Security-by-Default Standing Doctrine

**Status:** LOCK — portable normative standard, portfolio-mandatory once its source-overlay decision is merged.
**Composes, does not replace:** GSRS (`standards/security/GOLDEN_SECURITY_REVIEW_STANDARD.md`), RCR (`standards/risk/GOLDEN_RISK_CONTROL_RESILIENCE_STANDARD.md`), the AI-Agentic Security Baseline, the Portable Agent Safety Envelope, and GECAS/GTS/GRES.

## 1. Standing doctrine

> **SECURITY BY DEFAULT. FAIL CLOSED. LEAST PRIVILEGE. MINIMIZE BLAST RADIUS. ASSUME PARTIAL COMPROMISE. RED-TEAM THE ATTACK CHAIN. EVIDENCE OVER CLAIMS. RECOVERY BY DESIGN. NO AUTONOMOUS ROOT.**

The secure path is the default/easiest path. Missing required identity, authorization context, evidence, recovery proof or authority provenance never becomes implicit PASS. The doctrine applies to humans, agents, services, CI/CD, cloud resources, data stores, connectors, plugins, MCP/tool surfaces and external providers according to actual authority and risk.

## 2. No-exemption semantics

There is no project-local waiver, bypass, exception or "temporary disable" mechanism for this doctrine. A project, agent, provider integration or implementation plan may only make it stricter — never weaker for schedule, convenience, cost, single-owner operation, tool limitations or missing evidence. Changing the doctrine itself requires a new higher-authority SGPS governance/security decision with migration and security impact; that is a standards change, not an exception. Unsupported runtime enforcement remains `NOT VERIFIED`, never an exemption.

## 3. Mandatory attacker-mindset protocol

For every material design/architecture/security/release/agent decision, reason from realistic partial compromise, at minimum: initial foothold, privilege escalation, lateral movement, persistence, exfiltration, integrity attack (can the attacker make malicious state look legitimate by editing policy/tests/gates/evidence/logs/canonical truth), availability/cost abuse, recovery sabotage, control independence (is the next control genuinely independent or the same failure domain), and compromise ceiling. The objective is not preventing every foothold; it is preventing a foothold from becoming uncontrolled portfolio authority.

## 4. Mandatory security invariants

- `SBD-INV-01` Security-sensitive decisions default to deny/fail-closed when required context or evidence is absent.
- `SBD-INV-02` Authentication, principal identity and authorization remain distinct authority concerns.
- `SBD-INV-03` Every human, agent and service receives the minimum resource/operation/environment/purpose authority required.
- `SBD-INV-04` One console, network location, SSO session, repository, Worker or provider account never implies universal authorization.
- `SBD-INV-05` Compromise of one bounded module must not automatically grant another module's ambient credentials, same-origin authority or privileged bindings.
- `SBD-INV-06` Deployment authority to an executable component is evaluated as the union of capabilities/secrets/data bindings that component can exercise.
- `SBD-INV-07` Security gates, policy, authorization logic, audit/evidence and release controls cannot be silently modified by the same low-integrity lane they are evaluating.
- `SBD-INV-08` Scanner/configuration/documentation green alone cannot establish security PASS; applicable negative/runtime/provider evidence is required.
- `SBD-INV-09` Backup/recovery is not VERIFIED until restore/revoke/recovery is observed with evidence; correlated recovery factors do not count as independent recovery.
- `SBD-INV-10` Root/R4 authority is excluded from autonomous agents and from convenience aggregation inside product/admin control planes.
- `SBD-INV-11` Agent/model output is proposal data, never authorization; privileged action crosses deterministic policy outside the reasoning loop.
- `SBD-INV-12` Agents cannot increase their own identity scope, capability, budget, policy, model allowlist, kill-switch state or recovery authority.
- `SBD-INV-13` Kill/revoke/isolate controls for material autonomous agents live outside the agent's own failure domain when the platform can support it.
- `SBD-INV-14` New dependency/provider/plugin/MCP/tool/runtime authority is a security and supply-chain review trigger proportional to changed blast radius.
- `SBD-INV-15` Public/product/release/security truth remains bound to explicit canonical authority and exact revision; projection/orchestration cannot silently become authority.
- `SBD-INV-16` No project-local waiver or exception may weaken `SBD-INV-*`.

## 5. Mandatory Security Decision Note

Every material SGPS decision, project ADR/design, implementation plan and privileged-control design carries a `Security Decision Note` recording: assets/crown jewels; authority change; attacker foothold assumption; attack chain/blast radius; fail-closed defaults; control independence/correlated-failure analysis; agentic (`AI-S*`/`A0-A3`) impact where applicable; RCR (`R2+`/root `R4`) impact where applicable; evidence required for PASS; residual risk and accountable Owner; external standards referenced as informative input only. Routine reversible low-risk edits that do not change attack surface, authority, data class, external interface, dependency/provider, deployment configuration or recovery semantics may inherit the most recent applicable note, or record a machine-checkable `NO_SECURITY_IMPACT` reason instead of forcing duplicate prose.

## 6. External standards / global best-practice input

Informed by, never certified against: CISA/NSA/FBI Secure by Design/Default guidance; NIST SP 800-218 SSDF; OWASP ASVS; OWASP GenAI Agent Control Standard and the SGPS AI-Agentic Security Baseline; applicable NIST Zero Trust/supply-chain guidance. External sources never outrank SGPS/Product Truth and never self-grant a compliance claim.

## 7. Red-team abuse cases the implementation must reject

Agent self-granting broader policy authority; a project-local waiver/exception/skip-redteam key; a privileged-authority decision omitting security impact; scanner-only PASS; recovery claimed VERIFIED without restore evidence; one credential reused by a human and an autonomous runtime; a role labeled low-privilege while its bound component can exercise broader secrets/data; agent/model output directly authorizing a privileged operation; an agent changing its own budget/policy/capability/kill-switch state; missing runtime enforcement treated as an exception instead of `NOT VERIFIED`; a projection/dashboard/orchestrator writing canonical truth without explicit authority; an external-standard citation implying certification without independent evidence.

## 8. Non-goals

Does not create a new security organization or duplicate GSRS/RCR; does not require a new policy database or runtime authorization service for every project; does not force heavyweight threat-model documents for trivial non-material edits; does not claim Markdown/templates/JSON alone enforce runtime security; allows no project-local exception; does not promise perfect prevention of compromise; does not treat red-team/scanner output as sufficient proof by itself; does not silently repin existing project SGPS releases; does not claim compliance/certification with any external standard.

See `docs/superpowers/specs/2026-09-16-security-by-default-standing-doctrine-design.md` for full design rationale and `decisions/SGPS-DEC-2026-017-security-by-default-standing-doctrine.md` for the source-overlay decision.
