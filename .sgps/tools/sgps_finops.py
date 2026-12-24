#!/usr/bin/env python3
"""SGPS-DEC-2026-054 `SGPS:FinOps FULL` doctor: validates a project's FinOps contract.

Usage:
  python tools/sgps_finops.py doctor --project <dir> [--json]   # reads <dir>/docs/finops/FINOPS_CONTRACT.json
  python tools/sgps_finops.py self-test

Exit 0 = PASS, 1 = FAIL (cause and remedy printed), 2 = usage error. Read-only; no provider call.
The contract validator was drafted on OpenCode Go (ledger 20261105T074956-b8d7a93e4410) and lead-reviewed.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import sys
from pathlib import Path

CONTRACT_REL = "docs/finops/FINOPS_CONTRACT.json"
TEMPLATE = Path(__file__).resolve().parent.parent / "templates/project/docs/finops/FINOPS_CONTRACT.json"
REMEDY = ("copy templates/project/docs/finops/FINOPS_CONTRACT.json from the pinned SGPS release, fill every "
          "'replace...' value and give each FIN-01..FIN-07 domain a status (SGPS-DEC-2026-054)")


DEC_061 = "SGPS-DEC-2026-061"
GAP_REPORT = "OWNER_IMMEDIATELY"
GAP_CHANNELS = ("thread", "console", "telegram", "email")
MODEL_POOLS = ("free-pool", "opencode-go", "mistral-credit", "mistral-vibe", "claude-api", "claude-subscription")


def adoption_warnings(contract: dict) -> list[str]:
    """DEC-061 is a warning until the contract lists it, a failure after (DEC-058 pattern)."""
    if not isinstance(contract, dict) or DEC_061 in (contract.get("decisions") or []):
        return []
    return [f"ADOPTION_PENDING {DEC_061}: add capability_gaps and model_pools, then list {DEC_061} in decisions"]


def _capability_errors(contract: dict) -> list[str]:
    errors = []
    gaps = contract.get("capability_gaps")
    if not isinstance(gaps, dict):
        return ["capability_gaps must be a dict (SGPS-DEC-2026-061)"] + _pool_errors(contract)
    if gaps.get("report") != GAP_REPORT:
        errors.append(f"capability_gaps.report must equal {GAP_REPORT}: a missing environment, key, permission or pool reaches the Owner at once")
    channels = gaps.get("channels")
    if not isinstance(channels, list) or not channels or any(c not in GAP_CHANNELS for c in channels):
        errors.append(f"capability_gaps.channels must be a non-empty list from {', '.join(GAP_CHANNELS)}")
    return errors + _pool_errors(contract)


def _pool_errors(contract: dict) -> list[str]:
    pools = contract.get("model_pools")
    if not isinstance(pools, list) or not pools:
        return [f"model_pools must list the cascade, e.g. {', '.join(MODEL_POOLS)}"]
    errors = []
    if pools[0] != "free-pool":
        errors.append("model_pools must start with free-pool (DEC-051 cascade)")
    if len(set(pools)) != len(pools) or any(x not in MODEL_POOLS for x in pools):
        errors.append(f"model_pools entries must be unique and from {', '.join(MODEL_POOLS)}")
    return errors


def doctor(contract: dict) -> list[str]:
    errors = []
    if not isinstance(contract, dict):
        return ["contract must be a dict"]

    if contract.get("schema") != "sgps.finops-contract.v1":
        errors.append("schema must equal sgps.finops-contract.v1")

    if contract.get("harness") != "SGPS:FinOps FULL":
        errors.append("harness must equal SGPS:FinOps FULL")

    project = contract.get("project")
    if not isinstance(project, str) or re.fullmatch(r"[a-z0-9][a-z0-9-]{0,40}", project) is None:
        errors.append("project must match ^[a-z0-9][a-z0-9-]{0,40}$")

    def walk(obj, path_parts):
        if isinstance(obj, dict):
            for key, value in obj.items():
                walk(value, path_parts + [str(key)])
        elif isinstance(obj, list):
            for index, value in enumerate(obj):
                walk(value, path_parts + [str(index)])
        elif isinstance(obj, str):
            if obj.startswith("replace"):
                errors.append("placeholder at " + ".".join(path_parts))

    walk(contract, [])

    ledger_dir = contract.get("ledger_dir")
    if not isinstance(ledger_dir, str) or ledger_dir == "":
        errors.append("ledger_dir must be a non-empty string")

    required_switches = [
        "SGPS_MODEL_ROUTER_LEARNING",
        "SGPS_MODEL_ROUTER_FREE",
        "SGPS_MODEL_ROUTER_EXPLORE",
    ]
    kill_switches = contract.get("kill_switches")
    if not isinstance(kill_switches, list):
        errors.append("kill_switches must be a list")
    else:
        for switch in required_switches:
            if switch not in kill_switches:
                errors.append(f"kill_switches missing {switch}")

    gates = contract.get("gates")
    if not isinstance(gates, dict):
        errors.append("gates must be a dict")
    else:
        for key in ("trailer_check", "doctor"):
            value = gates.get(key)
            if not isinstance(value, str) or value == "":
                errors.append(f"gates.{key} must be a non-empty string")

    expected_domains = [f"FIN-{i:02d}" for i in range(1, 8)]
    domains = contract.get("domains")
    if not isinstance(domains, dict):
        errors.append("domains must be a dict")
    else:
        for domain_id in expected_domains:
            if domain_id not in domains:
                errors.append(f"domains missing {domain_id}")

        for key in sorted(domains.keys(), key=lambda item: str(item)):
            if key not in expected_domains:
                errors.append(f"domains unknown {key}")

        for domain_id in expected_domains:
            if domain_id not in domains:
                continue

            domain = domains[domain_id]
            if not isinstance(domain, dict):
                errors.append(f"{domain_id} must be a dict")
                continue

            status = domain.get("status")
            if status not in ("MEASURED", "NOT_VERIFIED", "NOT_APPLICABLE"):
                errors.append(
                    f"{domain_id}.status must be one of MEASURED, NOT_VERIFIED, NOT_APPLICABLE"
                )
                continue

            if status == "MEASURED":
                source = domain.get("source")
                if not isinstance(source, str) or source == "":
                    errors.append(f"{domain_id}.source must be a non-empty string")

                budget = domain.get("budget")
                if not isinstance(budget, dict):
                    errors.append(f"{domain_id}.budget must be a dict")
                else:
                    cap_monthly = budget.get("cap_monthly")
                    if (
                        isinstance(cap_monthly, bool)
                        or not isinstance(cap_monthly, (int, float))
                        or not (cap_monthly >= 0)
                    ):
                        errors.append(
                            f"{domain_id}.budget.cap_monthly must be a number >= 0"
                        )

                    alert_pct = budget.get("alert_pct")
                    if (
                        isinstance(alert_pct, bool)
                        or not isinstance(alert_pct, (int, float))
                        or not (1 <= alert_pct <= 100)
                    ):
                        errors.append(
                            f"{domain_id}.budget.alert_pct must be a number between 1 and 100"
                        )

            elif status == "NOT_VERIFIED":
                next_source = domain.get("next_source")
                if not isinstance(next_source, str) or next_source == "":
                    errors.append(f"{domain_id}.next_source must be a non-empty string")

            elif status == "NOT_APPLICABLE":
                reason = domain.get("reason")
                if not isinstance(reason, str) or len(reason) < 10:
                    errors.append(
                        f"{domain_id}.reason must be a string of at least 10 characters"
                    )
                if domain_id in ("FIN-01", "FIN-06"):
                    errors.append(f"{domain_id} must not be NOT_APPLICABLE")

    if DEC_061 in (contract.get("decisions") or []):
        errors.extend(_capability_errors(contract))
    return errors


def doctor_project(project: Path) -> dict:
    path = project / CONTRACT_REL
    if not path.is_file():
        return {"state": "FAIL", "contract": CONTRACT_REL, "errors": [f"contract missing: {CONTRACT_REL}"], "remedy": REMEDY}
    try:
        contract = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as e:
        return {"state": "FAIL", "contract": CONTRACT_REL, "errors": [f"contract is not valid JSON: {e}"], "remedy": REMEDY}
    errors = doctor(contract)
    out = {"state": "FAIL" if errors else "PASS", "contract": CONTRACT_REL, "errors": errors, "warnings": adoption_warnings(contract)}
    if errors:
        out["remedy"] = REMEDY
    else:
        d = contract["domains"]
        out["measured"] = sorted(k for k, v in d.items() if v["status"] == "MEASURED")
        out["not_verified"] = sorted(k for k, v in d.items() if v["status"] == "NOT_VERIFIED")
    return out


def _valid() -> dict:
    c = json.loads(TEMPLATE.read_text(encoding="utf-8"))
    c.update(project="demo", ledger_dir="/ledgers/demo")
    c["gates"]["trailer_check"] = "python .sgps/tools/sgps_go_trailer.py check"
    c["domains"]["FIN-05"]["reason"] = "no paid customers in this project yet"
    c["domains"]["FIN-03"]["ci_lanes"]["workers_builds"]["reason"] = "no wrangler config in this project"  # DEC-059
    return c


def self_test() -> int:
    cases = 0
    def expect(c, needle):
        nonlocal cases
        cases += 1
        errs = doctor(c)
        if needle is None:
            assert errs == [], errs
        else:
            assert any(needle in e for e in errs), (needle, errs)
    tpl = json.loads(TEMPLATE.read_text(encoding="utf-8"))
    expect(tpl, "placeholder at project")          # the raw template never passes
    expect(_valid(), None)
    m = _valid(); m["schema"] = "v0"; expect(m, "schema")
    m = _valid(); m["harness"] = "FinOps"; expect(m, "harness")
    m = _valid(); m["project"] = "Bad Id"; expect(m, "project")
    m = _valid(); m["kill_switches"].remove("SGPS_MODEL_ROUTER_FREE"); expect(m, "SGPS_MODEL_ROUTER_FREE")
    m = _valid(); m["gates"]["doctor"] = ""; expect(m, "gates.doctor")
    m = _valid(); del m["domains"]["FIN-07"]; expect(m, "missing FIN-07")
    m = _valid(); m["domains"]["FIN-08"] = {"status": "MEASURED"}; expect(m, "unknown FIN-08")
    m = _valid(); m["domains"]["FIN-02"]["status"] = "GREEN"; expect(m, "FIN-02.status")
    m = _valid(); m["domains"]["FIN-01"]["budget"]["alert_pct"] = 0; expect(m, "alert_pct")
    m = _valid(); m["domains"]["FIN-01"]["budget"]["cap_monthly"] = True; expect(m, "cap_monthly")
    m = _valid(); del m["domains"]["FIN-01"]["source"]; expect(m, "FIN-01.source")
    m = _valid(); m["domains"]["FIN-02"]["next_source"] = ""; expect(m, "FIN-02.next_source")
    m = _valid(); m["domains"]["FIN-05"]["reason"] = "n/a"; expect(m, "FIN-05.reason")
    m = _valid(); m["domains"]["FIN-06"] = {"status": "NOT_APPLICABLE", "reason": "we do not budget here"}; expect(m, "FIN-06 must not")
    # SGPS-DEC-2026-061: capability gaps reach the Owner at once; model pools start with the free pool.
    m = _valid(); del m["capability_gaps"]; expect(m, "capability_gaps")
    m = _valid(); m["capability_gaps"]["report"] = "WEEKLY"; expect(m, "capability_gaps.report")
    m = _valid(); m["capability_gaps"]["channels"] = []; expect(m, "capability_gaps.channels")
    m = _valid(); m["capability_gaps"]["channels"] = ["fax"]; expect(m, "capability_gaps.channels")
    m = _valid(); del m["model_pools"]; expect(m, "model_pools")
    m = _valid(); m["model_pools"] = ["claude-api", "free-pool"]; expect(m, "model_pools must start with free-pool")
    m = _valid(); m["model_pools"] = ["free-pool", "free-pool"]; expect(m, "model_pools")
    m = _valid(); m["model_pools"] = ["free-pool", "mystery"]; expect(m, "model_pools")
    legacy = _valid(); legacy["decisions"] = [d for d in legacy["decisions"] if d != DEC_061]
    del legacy["capability_gaps"]; del legacy["model_pools"]
    expect(legacy, None)                                   # not adopted yet: warning, not failure
    cases += 1
    assert any("ADOPTION_PENDING" in w for w in adoption_warnings(legacy))
    cases += 1
    assert doctor_project(Path("/nonexistent-sgps-finops"))["state"] == "FAIL"
    print(f"SGPS_FINOPS_SELF_TEST_PASS cases={cases}")
    return 0


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("doctor"); s.add_argument("--project", type=Path, required=True); s.add_argument("--json", action="store_true")
    sub.add_parser("self-test")
    a = p.parse_args(argv)
    if a.cmd == "self-test":
        return self_test()
    r = doctor_project(a.project)
    if a.json:
        print(json.dumps(r, indent=2))
    else:
        print(f"SGPS_FINOPS_DOCTOR_{r['state']} {r['contract']}")
        for e in r["errors"]:
            print(f"  - {e}")
        if r.get("remedy"):
            print(f"  remedy: {r['remedy']}")
        for w in r.get("warnings", []):
            print(f"  warning: {w}")
        if r["state"] == "PASS":
            print(f"  measured={','.join(r['measured'])} not_verified={','.join(r['not_verified']) or '-'}")
    return 0 if r["state"] == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
