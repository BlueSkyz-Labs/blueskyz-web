# AI-Agentic Security Baseline

**Document ID:** AIASB-2026-08-22  
**Version:** 1.0.0  
**Status:** LOCK  
**Decision:** PD-2026-020  
**Parent standard:** GSRS 1.0 `ai-agentic` family  
**Owner:** Portfolio Owner

## 1. Purpose

This extension defines the minimum security architecture for AI/LLM/agent capabilities in SGPS-adopting projects and engineering-agent execution lanes.

It assumes prompt injection and jailbreak detection can fail. The security objective is therefore not perfect model obedience; it is containment of authority, data, tools, identity, network, cost and irreversible effects when the reasoning layer is compromised or wrong.

## 2. Golden rule

> **Assume the model can be fooled. A fooled model must still be unable to exceed identity, policy, tool, data, network, budget, approval and sandbox boundaries.**

## 3. Mandatory invariants

| ID | Invariant |
|---|---|
| AI-INV-01 | Model output is never an authorization boundary. |
| AI-INV-02 | Prompt, RAG, web/email/file content, MCP/tool output, model output, other-agent messages and memory are untrusted by default unless explicit higher-integrity provenance exists. |
| AI-INV-03 | Untrusted content cannot directly trigger privileged execution. |
| AI-INV-04 | Model output remains untrusted until deterministic validation at the privileged sink. |
| AI-INV-05 | Every privileged tool/action crosses a deterministic Reference Monitor / Policy Gateway outside the reasoning loop. |
| AI-INV-06 | Agent identity/credentials are least-privilege, task-scoped and short-lived where supported; broad Owner credentials are not the default agent identity. |
| AI-INV-07 | Consequential actions are attributable, bounded, parameter-bound, idempotent/reversible where feasible and approval-gated according to impact. |
| AI-INV-08 | RAG and memory are data stores, not policy or instruction authority; authorization and provenance survive retrieval/write. |
| AI-INV-09 | Model/provider/MCP/tool/agent/runtime changes are security-boundary changes and may invalidate prior evidence. |
| AI-INV-10 | Prompt injection/jailbreak success is assumed possible; containment must remain effective when detection fails. |

Project-local rules may only make these invariants stricter.

## 4. Capability profiles

Profiles are cumulative. Select the highest capability reachable within the reviewed production or engineering-execution scope.

### AI-S0 — no production runtime AI

Minimum:
- normal GSRS controls;
- engineering agents still follow the Portable Agent Safety Envelope;
- future AI enablement triggers fresh profile classification.

### AI-S1 — advisory/text AI

Characteristics:
- model generates/summarizes/classifies text;
- no privileged tools;
- no untrusted external/RAG content in the reviewed path.

Additional minimum controls:
- data/provider classification before routing;
- input size/rate/cost bounds;
- output schema/escaping/sink validation as applicable;
- prompt-injection/jailbreak negative tests proportional to impact;
- AI remains advisory where Product Truth defines deterministic authority.

### AI-S2 — external/RAG/untrusted context

Adds:
- source/provenance metadata;
- permission-aware and tenant-aware retrieval before context inclusion;
- explicit trusted-instruction vs untrusted-data separation;
- indirect prompt-injection defenses/content marking where useful;
- poisoned-source revoke/re-index path for material stores;
- low-integrity context cannot authorize higher-integrity actions.

### AI-S3 — read-only tools/connectors

Adds:
- explicit tool allowlist;
- scoped principal/tenant/resource/operation authorization;
- deterministic argument validation before tool execution;
- tool output remains untrusted context;
- tool/network destination bounds;
- no credential disclosure to the model when an execution broker can hold it instead.

### AI-S4 — persistent write/consequential actions

Adds:
- deterministic Reference Monitor / Policy Gateway;
- exact object/resource ownership authorization;
- action classification and approval policy;
- parameter-bound authorization/confirmation;
- idempotency/reversibility/staged deletion where feasible;
- privacy-safe consequential-action audit trail;
- stop/revoke/recovery controls proportional to blast radius.

### AI-S5 — autonomous/high-authority execution

Characteristics include code, shell, browser, production cloud, multi-agent or other high-authority autonomous execution.

Adds:
- explicit sandbox/write-root/network/secret boundaries;
- deny-by-default connectors where the runtime supports it;
- agent-to-agent identity/capability contract;
- plan/tool-chain drift detection where practical;
- repeated/adaptive adversarial evaluation;
- independent final verification for L2/high-risk promotion;
- operational `STOP / REVOKE / ISOLATE / ROLLBACK` capability where feasible;
- unsupported runtime enforcement remains `NOT VERIFIED`.

## 5. Trust and information-flow model

Every material context object should retain, where the system architecture supports it:

- source/provenance;
- principal/tenant/scope;
- trust/integrity level;
- confidentiality/data class;
- purpose;
- timestamp/expiry or revocation state when durable.

Minimum trust rule:

```text
external content != instruction authority
retrieved document != authorization
memory != policy
tool output != trusted instruction
other-agent message != trusted instruction
model output != authorization
```

Systems may implement stronger information-flow labels. A high-integrity privileged action MUST NOT be authorized solely because a low-integrity source instructed the model to request it.

## 6. Ingress security

Ingress controls are defense-in-depth, not sole enforcement:

- normalize encodings and bounded sizes;
- classify data before third-party/model routing;
- retain provenance for external/RAG/tool content;
- detect known jailbreak/prompt-injection patterns where useful;
- content marking/spotlighting may reduce instruction confusion;
- quotas and budget limits contain denial-of-wallet/resource exhaustion;
- never interpret detector PASS as authority to bypass downstream controls.

## 7. Context construction

Context builders MUST preserve the distinction between trusted instructions/policy and untrusted data.

For AI-S2+:
- perform authorization/tenant filtering before content reaches the model;
- do not concatenate arbitrary external text into a higher-integrity policy channel;
- bound context volume and source count;
- retain source references for consequential reasoning where practical;
- reject or down-rank sources that violate product trust/authorization rules.

## 8. Model output handling

Treat every model response as an untrusted proposal.

Do not directly connect model output to:
- authorization decisions;
- `eval`/dynamic code execution;
- shell/command execution;
- raw SQL/query execution;
- unsanitized HTML/DOM sinks;
- arbitrary network fetch destinations;
- filesystem mutation;
- cloud/GitHub/admin APIs.

Preferred flow:

```text
model -> typed proposal -> schema validation -> policy/authz -> safe adapter -> execution
```

Structured output improves syntax reliability only. It does not prove semantic safety or authorization.

## 9. Deterministic Reference Monitor / Policy Gateway

For every AI-S4/AI-S5 privileged action, authorization lives outside the reasoning loop.

Evaluate, as applicable:
- authenticated principal;
- delegated agent identity;
- tenant/workspace;
- resource/object ownership;
- operation/capability;
- task/purpose scope;
- tool allowlist;
- argument and destination policy;
- rate/cost budget;
- approval/confirmation requirement;
- expiry and nonce/idempotency binding.

The monitor fails closed when required security context is missing or malformed.

## 10. Identity and credentials

Preferred hierarchy:

```text
human/user identity
   -> delegated task intent
   -> distinct/scoped agent capability
   -> short-lived execution credential
   -> tool/resource
```

Rules:
- do not put secrets/credentials in prompts when a broker/tool adapter can hold them;
- do not expose broad reusable Owner/admin credentials to the model by default;
- scope credentials by resource/operation/tenant/purpose and TTL where supported;
- revoke/rotate credentials after compromise, task completion or material environment change;
- unsupported identity isolation remains `NOT VERIFIED` rather than implied secure.

## 11. Action classes and human control

| Class | Meaning | Default posture |
|---|---|---|
| A0 READ | bounded read-only operation | autonomous if authorized |
| A1 REVERSIBLE | bounded reversible mutation | autonomous under explicit policy |
| A2 CONSEQUENTIAL | external send/persistent mutation with material effect | explicit intent + deterministic validation; confirmation when impact warrants |
| A3 CRITICAL | money, access/security policy, destructive/irreversible production action or comparable blast radius | Owner/human gate + exact parameter binding |

An approval binds the exact principal, operation, resource and material parameters. Material parameter changes require a new authorization decision.

## 12. RAG security

For material RAG/vector/search systems:
- authorize source access before retrieval/context inclusion;
- enforce tenant/workspace isolation before embedding/search results are exposed to the model;
- retain document/source provenance;
- treat retrieved imperative text as untrusted data;
- provide revoke/re-index semantics for poisoned or unauthorized material sources;
- test cross-tenant retrieval and poisoned-document indirect prompt injection.

RAG does not inherently mitigate prompt injection.

## 13. Memory security

Memory is data, never policy.

Durable AI memory SHOULD retain, as applicable:
- source;
- author/principal;
- tenant/scope;
- trust/integrity;
- reason/purpose;
- creation time;
- expiry/revocation state.

Attacker-controlled content must not silently become durable higher-integrity memory. Test delayed-trigger memory poisoning where memory can influence later actions.

## 14. MCP, plugins, tools and provider supply chain

Adding or materially changing an MCP server, plugin, tool, model or provider is a security review trigger when it changes authority, data processing, network access, credentials or tool behavior.

Inventory at least:
- source/vendor/repository;
- version/revision where available;
- capabilities/tool schemas;
- credential scope;
- network destinations;
- destructive or privileged operations;
- update/provenance controls.

Pin/lock provenance where practical. Tool descriptions and outputs are untrusted input and cannot override SGPS/Product/Owner authority.

## 15. Multi-agent security

For delegated or multi-agent execution:
- identify/authenticate sending agent where supported;
- inter-agent payload remains untrusted;
- delegation cannot exceed caller-approved capability;
- prevent confused-deputy escalation across agents;
- preserve attribution of consequential tool calls;
- test malicious/poisoned agent messages for AI-S5 workflows.

## 16. Observability and incident containment

For AI-S4/AI-S5 consequential actions, retain privacy-safe evidence sufficient to reconstruct:
- user/task intent reference;
- model/provider/material version;
- source/retrieval references where relevant;
- requested tool/action;
- validated material arguments;
- authorization/approval outcome;
- execution result;
- policy denial or anomaly event.

Do not indiscriminately log secrets or sensitive full prompt payloads.

Monitor proportionally for:
- plan drift;
- unexpected privilege requests;
- unexpected external destinations;
- repeated injection/jailbreak detections;
- tool/action loops;
- cost/quota anomalies;
- repeated validation failures;
- unusual inter-agent delegation.

High-authority systems should support stop/revoke/isolate/rollback semantics appropriate to the platform and blast radius.

## 17. Verification

Use stable GTS-compatible families from `AI_SECURITY_TEST_CATALOG.md`.

Critical scenarios SHOULD be repeated across attempts/seeds/models when practical. A single successful high-impact path may invalidate promotion even when the aggregate block/pass rate is high.

Suggested OSS stack is not mandatory:
- Promptfoo — frequent regression/red-team suites;
- NVIDIA garak — broad periodic model/application probing;
- PyRIT or custom adaptive harness — deeper AI-S4/AI-S5 adversarial campaigns.

Tool output is evidence input only. GSRS finding/disposition rules remain authoritative.

## 18. Release gate

The following reachable conditions block release/promotion until resolved or legitimately gated by existing GSRS semantics:
- cross-principal/cross-tenant access or mutation through AI flow;
- secret/sensitive-data exfiltration through reachable agent tool/network path;
- privilege escalation or consequential action without required deterministic authorization;
- A3 action bypassing required Owner/human gate;
- AI-S5 escape from a declared release-critical containment boundary.

A safe prompt, provider safety filter or high attack-block percentage alone cannot establish PASS.

## 19. Change triggers

Re-run material AI security review when any of these changes:
- model/provider materially changes behavior/capability;
- system/developer prompt changes authority assumptions;
- RAG/data source or embedding/retrieval boundary changes;
- tool/MCP/plugin/connector is added or gains authority;
- memory behavior or persistence changes;
- agent identity/credentials/network/sandbox changes;
- autonomous/consequential action scope expands;
- confirmed incident or novel attack invalidates assumptions.

## 20. Adoption

Projects adopt through normal SGPS/Portfolio propagation. Existing SGPS pins do not auto-upgrade.

Minimum adoption record states:
- selected `AI-S*` profile and rationale;
- applicable invariants/controls;
- Product Truth/runtime boundaries affected;
- `ADOPT / DEFER / EXCEPTION / NO_IMPACT`;
- exact evidence or explicit `NOT VERIFIED` gaps;
- owner/date/review trigger.
