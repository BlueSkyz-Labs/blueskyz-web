# SGPS Golden UX/UI Standard

**Document ID:** GUX-2026-08-17  
**UX Standard version:** 1.0.0  
**Status:** LOCK / integrated in SGPS  

## Authority

`GOLDEN_UX_UI_MASTER_STANDARD.md` is the canonical implementation Source of Truth. The reviewed DOCX is the human-readable companion. Its source filename/hash are recorded under `handover/README.md`; the binary is intentionally not tracked. If any discrepancy exists, Markdown wins.

This domain implements UXD-001..018 inside SGPS. External sources in `SOURCE_REGISTRY.json` are provenance and freshness inputs; they are not direct project policy dependencies.

## Consumption

Projects explicitly select UX profiles during SGPS bootstrap. If any UX profile is selected, `core` is automatically included. The selected standard/profile snapshot is copied under `.sgps/standards/ux/` and pinned in `sgps.lock.json`. Projects never consume live `main`.

## Profile boundary

Canonical v1 profiles are under `profiles/`. Example-only labels in the original handover such as `mobile`, `responsive-web`, `accessibility`, and `calm-motion` are intentionally not separate v1 profiles: mobile is composed from iOS/Android profiles, responsive web is covered by `web`, accessibility is a core release concern, and motion policy remains product/profile specific until repeated reuse proves a distinct reusable profile. This is an implementation normalization, not a weakening of UXD requirements.

## Advisory implementation references

Practical third-party checklists, Agent Skills and MCP servers may be registered as low-authority **advisory implementation-review references** when they add useful coverage without becoming a policy dependency. They never outrank the Golden UX/UI standard, Product Truth, project invariants, GTS or GSRS, and their output is not release/compliance evidence by itself.

`SRC-FRONTEND-CHECKLIST` is the first explicit example: use Front-End Checklist selectively for browser-facing frontend review where its categories are applicable. Scope to the changed surface/risk rather than running the entire corpus by default. Reconcile material findings against Product Truth and applicable SGPS rules, then prove accepted fixes with normal deterministic/runtime evidence.

For private source, prefer local/portable skills or a local corpus. Sending private repository content to a hosted MCP/service is a separate data-egress decision and is not an SGPS default. Public-URL audit may be used when the URL/data is already public and the task authority allows it.

## Release evidence

Use `checklists/` and the project verification matrix. UX release outcomes use `PASS / FAIL / N/A / DEVIATION`; subjective scores may summarize but cannot replace evidence.
