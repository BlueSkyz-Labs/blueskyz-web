# SGPS Golden Testing Standard

**Document ID:** GTS-2026-08-18  
**Version:** 1.1.0  
**Status:** LOCK / integrated in SGPS

`GOLDEN_TESTING_STANDARD.md` is canonical. GTS 1.1 adds the PD-2026-014 vendor-neutral Execution Environment contract: environment reconnaissance/bootstrap, Minimum Sufficient Test Environment, simulation fidelity, platform/mobile gate disposition and environment-bound completion evidence.

`SOURCE_REGISTRY.json` records primary/current references; they inform freshness but are not live project dependencies. `profiles.json` maps capability profiles, while project-owned `docs/testing/` files define the Quality Contract, atomic Test Registry and Test Evidence.

Named tools and coding-agent/cloud-runner vendors are implementations, not Golden dependencies. The pinned project snapshot lives under `.sgps/standards/testing/`. Projects must not consume live SGPS `main`.
