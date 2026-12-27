# Golden UX Release Review — 12 Evidence Gates

Use `PASS / FAIL / N/A / DEVIATION`. A numeric UX score may summarize but cannot replace these gates. For user-facing releases, the Performance gate is non-compensatory: missing applicable exact-head evidence is not PASS.

| Gate | Required question | Status | Evidence |
|---|---|---|---|
| Product | Does the flow solve the intended user's actual job? | | |
| IA | Is hierarchy/navigation understandable and scalable? | | |
| Interaction | Are actions predictable, visible and recoverable where needed? | | |
| Accessibility | Are applicable web/native requirements verified beyond automated scanning? | | |
| Platform | Does behavior respect target-platform conventions? | | |
| Adaptive | Does it work across required spaces/window/input modes? | | |
| States | Are loading/empty/error/offline/permission/partial states handled where applicable? | | |
| Content | Are labels, instructions, errors and feedback task-oriented? | | |
| Localization | Does required VN/EN content remain usable? | | |
| Performance | Do measured/perceived responsiveness, load/interaction latency, frame stability, critical-journey budgets, truthful waiting/degraded behavior and avoidable friction meet the declared Experience Performance & Friction contract on representative environments/devices? | | |
| Security/privacy | Are sensitive/high-impact interactions safe and understandable? | | |
| Validation | Is there concrete conformance/behavioral/runtime evidence proportional to risk, bound to the exact release head, including required negative proof for blocking experience gates? | | |
