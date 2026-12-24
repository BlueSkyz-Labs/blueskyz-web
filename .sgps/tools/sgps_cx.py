#!/usr/bin/env python3
"""SGPS:Experience FULL customer-journey and speed gate (SGPS-DEC-2026-055, Experience 1.5). Read-only."""
from __future__ import annotations

import argparse
import copy
import json
import statistics
import sys
import tempfile
from pathlib import Path

import re
from datetime import date, timedelta

GOLDEN_WEB = {"lcp_ms": 2500, "inp_ms": 200, "cls": 0.1, "tbt_ms": 200}
GOLDEN_NATIVE = {
    "cold_start_ms": 2000,
    "crash_rate_pct": 1.09,
    "anr_rate_pct": 0.47,
    "hang_ms": 250,
}
GOLDEN_LAB = {
    "rtt_ms_min": 150,
    "throughput_kbps_max": 1600,
    "cpu_slowdown_min": 4,
    "runs_min": 3,
}
RULES = [
    "CX-01",
    "CX-02",
    "CX-03",
    "CX-04",
    "CX-05",
    "CX-06",
    "CX-07",
    "CX-08",
    "CX-09",
    "CX-10",
    "CX-11",
    "CX-12",
]
ADAPTIVE_RULE = "CX-13"
ADAPTIVE_DECISION = "SGPS-DEC-2026-058"
ELITE_RULE = "CX-14"
ELITE_DECISION = "SGPS-DEC-2026-060"
LAUNCH_RULE = "CX-15"
LAUNCH_DECISION = "SGPS-DEC-2026-068"
LAUNCH_STAGES = {"L0", "L1", "L2", "L3", "L4"}
ADAPTIVE_CELLS = {f"M{i}" for i in range(1, 12)}
NEVER_NA = {"CX-04", "CX-05", "CX-06", "CX-07", "CX-11", "CX-12", ADAPTIVE_RULE, ELITE_RULE, LAUNCH_RULE}
STATUSES = {"MEASURED", "NOT_VERIFIED", "NOT_APPLICABLE"}
JOURNEY_STATUSES = {"MEASURED", "NOT_VERIFIED", "NOT_APPLICABLE"}


def _is_number(value: object) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _is_int(value: object) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def _is_nonempty_str(value: object) -> bool:
    return isinstance(value, str) and value.strip() != ""


def _walk_strings(value: object, path: str = "$"):
    if isinstance(value, dict):
        for key, child in value.items():
            yield from _walk_strings(child, f"{path}.{key}")
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from _walk_strings(child, f"{path}[{index}]")
    elif isinstance(value, str):
        yield path, value


def doctor(contract: dict, today: date) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    if not isinstance(contract, dict):
        return ["contract: must be a JSON object"], warnings

    if contract.get("schema") != "sgps.cx-contract.v1":
        errors.append("schema: must be 'sgps.cx-contract.v1'")

    if not _is_nonempty_str(contract.get("project")):
        errors.append("project: must be a non-empty string")

    if contract.get("harness") != "SGPS:Experience FULL":
        errors.append("harness: must be 'SGPS:Experience FULL'")

    decisions = contract.get("decisions")
    if not isinstance(decisions, list):
        errors.append("decisions: must be a list")
    else:
        for decision in ("SGPS-DEC-2026-028", "SGPS-DEC-2026-055"):
            if decision not in decisions:
                errors.append(f"decisions: missing {decision!r}")

    for path, text in _walk_strings(contract):
        if text.lower().startswith("replace"):
            errors.append(f"{path}: placeholder left (starts with 'replace')")

    surfaces = contract.get("surfaces")
    web_in_scope = False
    native_in_scope = False
    if not isinstance(surfaces, dict):
        errors.append("surfaces: must be an object")
    else:
        for key in ("web", "native"):
            if key not in surfaces:
                errors.append(f"surfaces.{key}: missing")
                continue
            if surfaces[key] not in {"IN_SCOPE", "NOT_APPLICABLE"}:
                errors.append(f"surfaces.{key}: must be 'IN_SCOPE' or 'NOT_APPLICABLE'")
        web_in_scope = surfaces.get("web") == "IN_SCOPE"
        native_in_scope = surfaces.get("native") == "IN_SCOPE"
        if not (web_in_scope or native_in_scope):
            errors.append("surfaces: at least one of web/native must be IN_SCOPE")

    budgets = contract.get("budgets")
    budgets_ok = isinstance(budgets, dict)
    if (web_in_scope or native_in_scope) and not budgets_ok:
        errors.append("budgets: must be an object")

    if web_in_scope and budgets_ok:
        web_budget = budgets.get("web")
        if not isinstance(web_budget, dict):
            errors.append("budgets.web: must be an object")
        else:
            for key, ceiling in GOLDEN_WEB.items():
                if key not in web_budget:
                    errors.append(f"budgets.web.{key}: missing")
                    continue
                value = web_budget[key]
                if not _is_number(value):
                    errors.append(f"budgets.web.{key}: must be a number")
                elif not (value <= ceiling):
                    errors.append(
                        f"budgets.web.{key}: looser than golden ({value!r} > {ceiling!r})"
                    )

            percentile = web_budget.get("percentile")
            if not _is_number(percentile):
                errors.append("budgets.web.percentile: must be a number")
            elif not (percentile >= 75):
                errors.append("budgets.web.percentile: must be >= 75")

            warn_pct = web_budget.get("warn_pct")
            if not _is_number(warn_pct):
                errors.append("budgets.web.warn_pct: must be a number")
            elif not (50 <= warn_pct <= 95):
                errors.append("budgets.web.warn_pct: must be in [50, 95]")

            form_factors = web_budget.get("form_factors")
            if not isinstance(form_factors, list):
                errors.append("budgets.web.form_factors: must be a list")
            elif "mobile" not in form_factors:
                errors.append("budgets.web.form_factors: must contain 'mobile'")

    if native_in_scope and budgets_ok:
        native_budget = budgets.get("native")
        if not isinstance(native_budget, dict):
            errors.append("budgets.native: must be an object")
        else:
            for key, ceiling in GOLDEN_NATIVE.items():
                if key not in native_budget:
                    errors.append(f"budgets.native.{key}: missing")
                    continue
                value = native_budget[key]
                if not _is_number(value):
                    errors.append(f"budgets.native.{key}: must be a number")
                elif not (value <= ceiling):
                    errors.append(
                        f"budgets.native.{key}: looser than golden ({value!r} > {ceiling!r})"
                    )

            percentile = native_budget.get("percentile")
            if not _is_number(percentile) or percentile < 75:
                errors.append("budgets.native.percentile: must be a number >= 75")

    _doctor_rest(contract, today, web_in_scope, errors, warnings)
    _check_rules_gates(contract, today, errors, warnings)
    return errors, warnings


def _doctor_rest(contract: dict, today: date, web_in_scope: bool, errors: list[str], warnings: list[str]) -> None:
    if not isinstance(contract, dict):
        errors.append("contract must be an object")
        return

    if "lab_profile" not in contract:
        if web_in_scope:
            errors.append("lab_profile is required when web is IN_SCOPE")
    else:
        lp = contract["lab_profile"]
        if not isinstance(lp, dict):
            errors.append("lab_profile must be an object")
        else:
            v = lp.get("rtt_ms")
            if not _is_number(v) or isinstance(v, bool) or v < 150:
                errors.append("lab_profile.rtt_ms must be a number >= 150")
            v = lp.get("throughput_kbps")
            if not _is_number(v) or isinstance(v, bool) or v > 1600:
                errors.append("lab_profile.throughput_kbps must be a number <= 1600")
            v = lp.get("cpu_slowdown")
            if not _is_number(v) or isinstance(v, bool) or v < 4:
                errors.append("lab_profile.cpu_slowdown must be a number >= 4")
            v = lp.get("runs")
            if not _is_int(v) or v < 3:
                errors.append("lab_profile.runs must be an int >= 3")

    journeys = contract.get("journeys")
    if not isinstance(journeys, list) or not journeys:
        errors.append("journeys must be a non-empty list")
        return
    seen: set[str] = set()
    has_critical = False
    for i, j in enumerate(journeys):
        if not isinstance(j, dict):
            errors.append(f"journeys[{i}] must be an object")
            continue
        jid = j.get("id")
        if not _is_nonempty_str(jid):
            errors.append(f"journeys[{i}].id must be a non-empty string")
        elif jid in seen:
            errors.append(f"journeys[{i}].id must be unique")
        else:
            seen.add(jid)
        has_critical = _check_journey(i, j, errors) or has_critical
    if not has_critical:
        errors.append("journeys: at least one journey must be critical")


def _check_journey(i: int, j: dict, errors: list[str]) -> bool:
    p = f'journeys[{i}]'
    if not _is_nonempty_str(j.get('name')):
        errors.append(f'{p}.name')
    crit = j.get('critical')
    if not isinstance(crit, bool):
        errors.append(f'{p}.critical')
        critical = False
    else:
        critical = crit
    ms = j.get('max_steps')
    if not (_is_int(ms) and ms >= 1):
        errors.append(f'{p}.max_steps')
    ttv = j.get('time_to_value_ms')
    if not (_is_int(ttv) and ttv >= 1):
        errors.append(f'{p}.time_to_value_ms')
    status = j.get('status')
    if not (isinstance(status, str) and status in JOURNEY_STATUSES):
        errors.append(f'{p}.status')
    if critical:
        if not _is_nonempty_str(j.get('test')):
            errors.append(f'{p}.test')
        if not _is_nonempty_str(j.get('recovery')):
            errors.append(f'{p}.recovery')
        if status == 'NOT_APPLICABLE':
            errors.append(f'{p}.status_not_applicable')
    if status == 'MEASURED':
        if not _is_nonempty_str(j.get('evidence')):
            errors.append(f'{p}.evidence')
        er = j.get('exact_revision')
        if not (isinstance(er, str) and re.fullmatch(r'[0-9a-f]{7,40}', er)):
            errors.append(f'{p}.exact_revision')
    if status == 'NOT_VERIFIED':
        if not _is_nonempty_str(j.get('next_source')):
            errors.append(f'{p}.next_source')
    return critical


def _check_rules_gates(contract: dict, today: date, errors: list[str], warnings: list[str]) -> None:
    rules = contract.get('rules')
    if not isinstance(rules, dict):
        errors.append('rules must be a dict')
    else:
        for rid in RULES:
            if rid not in rules:
                errors.append(f'missing rule {rid}')
        decisions = contract.get('decisions')
        adaptive_listed = isinstance(decisions, list) and ADAPTIVE_DECISION in decisions
        if ADAPTIVE_RULE not in rules:
            if adaptive_listed:
                errors.append(f'missing rule {ADAPTIVE_RULE}')
            else:
                warnings.append(f'ADOPTION_PENDING: {ADAPTIVE_RULE} ({ADAPTIVE_DECISION}) not adopted')
        elif not adaptive_listed:
            errors.append(f'decisions: missing {ADAPTIVE_DECISION!r} for rule {ADAPTIVE_RULE}')
        elite_listed = isinstance(decisions, list) and ELITE_DECISION in decisions
        if ELITE_RULE not in rules:
            if elite_listed:
                errors.append(f'missing rule {ELITE_RULE}')
            else:
                warnings.append(f'ADOPTION_PENDING: {ELITE_RULE} ({ELITE_DECISION}) not adopted')
        elif not elite_listed:
            errors.append(f'decisions: missing {ELITE_DECISION!r} for rule {ELITE_RULE}')
        launch_listed = isinstance(decisions, list) and LAUNCH_DECISION in decisions
        if LAUNCH_RULE not in rules:
            if launch_listed:
                errors.append(f'missing rule {LAUNCH_RULE}')
            else:
                warnings.append(f'ADOPTION_PENDING: {LAUNCH_RULE} ({LAUNCH_DECISION}) not adopted')
        elif not launch_listed:
            errors.append(f'decisions: missing {LAUNCH_DECISION!r} for rule {LAUNCH_RULE}')
        if LAUNCH_RULE in rules and launch_listed:
            lr = contract.get('launch_readiness')
            if not isinstance(lr, dict):
                errors.append('launch_readiness block required when CX-15 is adopted')
            else:
                if lr.get('stage') not in LAUNCH_STAGES:
                    errors.append('launch_readiness.stage must be one of L0..L4')
                ck = lr.get('checklist')
                if not (isinstance(ck, str) and ck.strip()):
                    errors.append('launch_readiness.checklist must be a path')
                rv15 = rules.get(LAUNCH_RULE)
                if isinstance(rv15, dict) and rv15.get('status') == 'MEASURED':
                    try:
                        date.fromisoformat(str(lr.get('evidence_date')))
                    except ValueError:
                        errors.append('launch_readiness.evidence_date must be an ISO date when CX-15 is MEASURED')
        for rid in rules:
            if rid not in RULES and rid not in (ADAPTIVE_RULE, ELITE_RULE, LAUNCH_RULE):
                errors.append(f'unknown rule {rid}')
        adaptive = contract.get('adaptive')
        if adaptive is not None:
            cells = adaptive.get('cells') if isinstance(adaptive, dict) else None
            if not isinstance(cells, list) or any(c not in ADAPTIVE_CELLS for c in cells):
                errors.append('adaptive.cells must list known cells M1-M11')
        for rid, rv in rules.items():
            if not isinstance(rv, dict):
                errors.append(f'rule {rid} must be a dict')
                continue
            st = rv.get('status')
            if st not in STATUSES:
                errors.append(f'rule {rid} bad status')
                continue
            if st == 'NOT_APPLICABLE':
                if rid in NEVER_NA:
                    errors.append(f'rule {rid} cannot be NOT_APPLICABLE')
                reason = rv.get('reason')
                if not (isinstance(reason, str) and len(reason) >= 10):
                    errors.append(f'rule {rid} bad reason')
            elif st == 'NOT_VERIFIED':
                if not _is_nonempty_str(rv.get('next_source')):
                    errors.append(f'rule {rid} bad next_source')
            elif st == 'MEASURED':
                if not _is_nonempty_str(rv.get('source')):
                    errors.append(f'rule {rid} bad source')

    max_age = contract.get('evidence_max_age_days', 90)
    if not _is_int(max_age):
        errors.append('evidence_max_age_days must be int')
        max_age = 90

    journeys = contract.get('journeys', [])
    if not isinstance(journeys, list):
        journeys = []
    for j in journeys:
        if not isinstance(j, dict):
            continue
        if j.get('status') != 'MEASURED' or 'evidence_date' not in j:
            continue
        s = j.get('evidence_date')
        jid = j.get('id')
        try:
            d = date.fromisoformat(s)
        except (ValueError, TypeError):
            errors.append(f'bad evidence_date for journey {jid}')
            continue
        if (today - d).days > max_age:
            warnings.append(f'stale evidence for journey {jid}')

    gates = contract.get('gates')
    if not isinstance(gates, dict):
        errors.append('gates must be a dict')
    else:
        for k in ('doctor', 'budget'):
            if not _is_nonempty_str(gates.get(k)):
                errors.append(f'gate {k} must be non-empty string')


def budget(contract: dict, results: dict) -> tuple[list[str], list[str], list[str]]:
    errors = []
    warnings = []
    lines = []
    lab = contract.get('lab_profile', {})
    web = contract.get('budgets', {}).get('web', {})
    warn_pct = web.get('warn_pct', 100)
    required = lab.get('runs', 0)
    if not results.get('revision'):
        errors.append('revision missing')
    rp = results.get('profile', {})
    for k, op in (('rtt_ms', '<'), ('throughput_kbps', '>'), ('cpu_slowdown', '<')):
        c = lab.get(k)
        r = rp.get(k)
        if not _is_number(r):
            errors.append(f'profile {k} missing: lab results must state the throttling profile')
        elif _is_number(c):
            if (op == '<' and r < c) or (op == '>' and r > c):
                errors.append(f'profile weaker {k} {r} {op} {c}')
    for route in results.get('routes', []):
        name = route.get('route', '')
        ff = route.get('form_factor', '')
        runs = route.get('runs', [])
        if len(runs) < required:
            errors.append(f'{name} {ff} runs {len(runs)}/{required}')
        for metric in ('lcp_ms', 'inp_ms', 'cls', 'tbt_ms'):
            vals = [run[metric] for run in runs if metric in run and run[metric] is not None]
            if not vals:
                continue
            med = statistics.median(vals)
            b = web.get(metric)
            if b is None:
                continue
            lines.append(f'{name} {ff} {metric}={med}/{b}')
            if med > b:
                errors.append(f'{name} {ff} {metric} median {med} > budget {b}')
            elif med > b * warn_pct / 100:
                warnings.append(f'{name} {ff} {metric} median {med} > warn threshold {b * warn_pct / 100}')
    return errors, warnings, lines

def sources_check(registry: dict, today: date) -> list[str]:
    out = []
    for s in registry.get('sources', []):
        sid = s.get('id')
        ds = s.get('last_reviewed', '')
        try:
            y, m, d = map(int, ds.split('-'))
            last = date(y, m, d)
            age = (today - last).days
        except Exception:
            out.append(f'STALE: {sid} (bad date)')
            continue
        interval = s.get('review_interval_days')
        if not _is_int(interval):
            out.append(f'STALE: {sid} (no review_interval_days)')
        elif age > interval:
            out.append(f'STALE: {sid} (age {age} > {interval})')
    return out


def valid_contract() -> dict:
    today_str = date.today().isoformat()
    rules = {}
    for rid in RULES + [ADAPTIVE_RULE, ELITE_RULE, LAUNCH_RULE]:
        if rid == "CX-03":
            rules[rid] = {"status": "NOT_VERIFIED", "next_source": "backlog"}
        else:
            rules[rid] = {"status": "MEASURED", "source": "https://example.test/source"}

    web_budget = dict(GOLDEN_WEB)
    web_budget.update({"percentile": 75, "warn_pct": 85, "form_factors": ["mobile", "desktop"]})
    native_budget = dict(GOLDEN_NATIVE)
    native_budget["percentile"] = 75

    return {
        "schema": "sgps.cx-contract.v1",
        "project": "SGPS:Experience",
        "harness": "SGPS:Experience FULL",
        "decisions": ["SGPS-DEC-2026-028", "SGPS-DEC-2026-055", ADAPTIVE_DECISION, ELITE_DECISION, LAUNCH_DECISION],
        "launch_readiness": {"stage": "L1", "checklist": "docs/product/LAUNCH_READINESS_CHECKLIST.md", "evidence_date": today_str},
        "surfaces": {"web": "IN_SCOPE", "native": "IN_SCOPE"},
        "budgets": {"web": web_budget, "native": native_budget},
        "lab_profile": {
            "rtt_ms": 150,
            "throughput_kbps": 1600,
            "cpu_slowdown": 4,
            "runs": 3,
        },
        "journeys": [
            {
                "id": "J1",
                "name": "Critical journey",
                "critical": True,
                "max_steps": 5,
                "time_to_value_ms": 2000,
                "status": "MEASURED",
                "test": "tests/test_critical.py",
                "recovery": "recover-critical",
                "evidence": "evidence/critical.json",
                "exact_revision": "abc1234",
                "evidence_date": today_str,
            },
            {
                "id": "J2",
                "name": "Secondary journey",
                "critical": False,
                "max_steps": 3,
                "time_to_value_ms": 5000,
                "status": "NOT_VERIFIED",
                "next_source": "backlog",
            },
        ],
        "rules": rules,
        "gates": {
            "doctor": "python sgps_cx.py doctor --project .",
            "budget": "python sgps_cx.py check-budget --contract docs/experience/CX_CONTRACT.json --results docs/experience/CX_RESULTS.json",
        },
    }


def valid_results() -> dict:
    return {
        "revision": "abc1234",
        "profile": {"rtt_ms": 150, "throughput_kbps": 1600, "cpu_slowdown": 4},
        "routes": [
            {
                "route": "/home",
                "form_factor": "mobile",
                "runs": [
                    {"lcp_ms": 1800, "cls": 0.02, "tbt_ms": 100},
                    {"lcp_ms": 1900, "cls": 0.02, "tbt_ms": 100},
                    {"lcp_ms": 2000, "cls": 0.02, "tbt_ms": 100},
                ],
            }
        ],
    }


def run_self_test() -> int:
    cases = 0
    current = "init"
    try:
        today = date.today()
        with tempfile.TemporaryDirectory() as td:
            td_path = Path(td)
            contract = valid_contract()
            results = valid_results()
            (td_path / "contract.json").write_text(json.dumps(contract), encoding="utf-8")
            (td_path / "results.json").write_text(json.dumps(results), encoding="utf-8")
            contract = json.loads((td_path / "contract.json").read_text(encoding="utf-8"))
            results = json.loads((td_path / "results.json").read_text(encoding="utf-8"))

            current = "valid_contract_passes"
            errors, _warnings = doctor(contract, today)
            if errors:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            mutations = [
                ("wrong_schema", lambda c: c.__setitem__("schema", "bad")),
                ("missing_dec_055", lambda c: c["decisions"].remove("SGPS-DEC-2026-055")),
                ("placeholder_string", lambda c: c.__setitem__("project", "replace me")),
                ("web_lcp_3000", lambda c: c["budgets"]["web"].update({"lcp_ms": 3000})),
                ("web_inp_250", lambda c: c["budgets"]["web"].update({"inp_ms": 250})),
                ("web_cls_0_2", lambda c: c["budgets"]["web"].update({"cls": 0.2})),
                ("warn_pct_99", lambda c: c["budgets"]["web"].update({"warn_pct": 99})),
                ("no_mobile_form_factor", lambda c: c["budgets"]["web"].update({"form_factors": ["desktop"]})),
                ("lab_rtt_40", lambda c: c["lab_profile"].update({"rtt_ms": 40})),
                ("lab_runs_1", lambda c: c["lab_profile"].update({"runs": 1})),
                ("no_critical_journey", lambda c: [j.__setitem__("critical", False) for j in c["journeys"]]),
                ("critical_without_test", lambda c: c["journeys"][0].pop("test", None)),
                ("measured_without_exact_revision", lambda c: c["journeys"][0].pop("exact_revision", None)),
                ("missing_rule_cx12", lambda c: c["rules"].pop("CX-12", None)),
                ("missing_cx13_when_adopted", lambda c: c["rules"].pop("CX-13", None)),
                ("cx13_not_applicable", lambda c: c["rules"].__setitem__("CX-13", {"status": "NOT_APPLICABLE", "reason": "no screens at all here"})),
                ("cx13_without_decision", lambda c: c["decisions"].remove("SGPS-DEC-2026-058")),
                ("missing_cx14_when_adopted", lambda c: c["rules"].pop("CX-14", None)),
                ("cx14_not_applicable", lambda c: c["rules"].__setitem__("CX-14", {"status": "NOT_APPLICABLE", "reason": "no screens at all here"})),
                ("cx14_without_decision", lambda c: c["decisions"].remove("SGPS-DEC-2026-060")),
                ("missing_cx15_when_adopted", lambda c: c["rules"].pop("CX-15", None)),
                ("cx15_not_applicable", lambda c: c["rules"].__setitem__("CX-15", {"status": "NOT_APPLICABLE", "reason": "no customers at all here"})),
                ("cx15_without_decision", lambda c: c["decisions"].remove("SGPS-DEC-2026-068")),
                ("cx15_missing_launch_block", lambda c: c.pop("launch_readiness", None)),
                ("cx15_bad_stage", lambda c: c["launch_readiness"].__setitem__("stage", "L9")),
                ("cx15_measured_without_date", lambda c: c["launch_readiness"].pop("evidence_date", None)),
                ("adaptive_unknown_cell", lambda c: c.__setitem__("adaptive", {"cells": ["M1", "M99"]})),
                ("cx05_not_applicable", lambda c: c["rules"].__setitem__("CX-05", {"status": "NOT_APPLICABLE"})),
                ("not_applicable_short_reason", lambda c: c["rules"].__setitem__("CX-06", {"status": "NOT_APPLICABLE", "reason": "short"})),
                ("native_crash_rate_2", lambda c: c["budgets"]["native"].__setitem__("crash_rate_pct", 2.0)),
                ("both_surfaces_not_applicable", lambda c: c["surfaces"].update({"web": "NOT_APPLICABLE", "native": "NOT_APPLICABLE"})),
            ]
            for name, mutate in mutations:
                current = name
                c = copy.deepcopy(contract)
                mutate(c)
                errs, _warns = doctor(c, today)
                if not errs:
                    print(f"CX_SELF_TEST_FAIL {current}")
                    return 1
                cases += 1

            current = "valid_results_passes"
            errs, _warns, _lines = budget(contract, results)
            if errs:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            web = contract["budgets"]["web"]

            current = "budget_lcp_over_budget_fails"
            r = copy.deepcopy(results)
            over = web["lcp_ms"] + 100
            for run in r["routes"][0]["runs"]:
                run["lcp_ms"] = over
            errs, _warns, _lines = budget(contract, r)
            if not errs:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            current = "budget_too_few_runs_fails"
            r = copy.deepcopy(results)
            r["routes"][0]["runs"] = r["routes"][0]["runs"][:2]
            errs, _warns, _lines = budget(contract, r)
            if not errs:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            current = "budget_weaker_profile_fails"
            r = copy.deepcopy(results)
            r["profile"]["rtt_ms"] = contract["lab_profile"]["rtt_ms"] - 1
            errs, _warns, _lines = budget(contract, r)
            if not errs:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            current = "budget_missing_profile_fails"
            r = copy.deepcopy(results)
            r.pop("profile")
            errs, _warns, _lines = budget(contract, r)
            if not errs:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            current = "budget_warn_does_not_fail"
            r = copy.deepcopy(results)
            for run in r["routes"][0]["runs"]:
                run["lcp_ms"] = 2300
            errs, warns, _lines = budget(contract, r)
            if errs or not warns:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            current = "sources_stale_reported"
            today = date.today()
            reg = {"sources": [{
                "id": "src",
                "last_reviewed": (today - timedelta(days=400)).isoformat(),
                "review_interval_days": 30,
            }]}
            lines = sources_check(reg, today)
            if len(lines) != 1:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            current = "sources_fresh"
            reg = {"sources": [{
                "id": "src",
                "last_reviewed": today.isoformat(),
                "review_interval_days": 30,
            }]}
            lines = sources_check(reg, today)
            if len(lines) != 0:
                print(f"CX_SELF_TEST_FAIL {current}")
                return 1
            cases += 1

            print(f'CX_SELF_TEST_PASS {cases} cases')
            return 0
    except Exception as exc:
        print(f"CX_SELF_TEST_FAIL {current}: {exc!r}")
        return 1


def _load(path: Path) -> tuple[dict | None, str | None]:
    try:
        return json.loads(path.read_text(encoding="utf-8")), None
    except FileNotFoundError:
        return None, f"missing file: {path}"
    except json.JSONDecodeError as e:
        return None, f"invalid JSON in {path}: {e}"
    except Exception as e:
        return None, f"cannot read {path}: {e}"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="cmd", required=True)

    d = sub.add_parser("doctor")
    d.add_argument("--project", required=True)
    d.add_argument("--contract", default="docs/experience/CX_CONTRACT.json")
    d.add_argument("--today", default=None)

    b = sub.add_parser("check-budget")
    b.add_argument("--contract", required=True)
    b.add_argument("--results", required=True)

    s = sub.add_parser("sources")
    s.add_argument("--registry", required=True)
    s.add_argument("--today", default=None)
    s.add_argument("--strict", action="store_true")

    sub.add_parser("self-test")

    args = parser.parse_args(argv)

    if args.cmd == "doctor":
        data, err = _load(Path(args.project) / args.contract)
        if err:
            print(f"FAIL: {err}")
            print("CX_DOCTOR_FAIL 1 errors")
            return 1
        today = date.fromisoformat(args.today) if args.today else date.today()
        errors, warnings = doctor(data, today)
        for e in errors:
            print(f"FAIL: {e}")
        for w in warnings:
            print(f"WARN: {w}")
        if errors:
            print(f"CX_DOCTOR_FAIL {len(errors)} errors")
            return 1
        print("CX_DOCTOR_PASS")
        return 0

    if args.cmd == "check-budget":
        contract, err = _load(Path(args.contract))
        if err:
            print(f"FAIL: {err}")
            print("CX_BUDGET_FAIL 1")
            return 1
        results, err = _load(Path(args.results))
        if err:
            print(f"FAIL: {err}")
            print("CX_BUDGET_FAIL 1")
            return 1
        errors, warnings, lines = budget(contract, results)
        for line in lines:
            print(line)
        for e in errors:
            print(f"FAIL: {e}")
        for w in warnings:
            print(f"WARN: {w}")
        if errors:
            print(f"CX_BUDGET_FAIL {len(errors)}")
            return 1
        print("CX_BUDGET_PASS")
        return 0

    if args.cmd == "sources":
        registry, err = _load(Path(args.registry))
        if err:
            print(f"FAIL: {err}")
            return 1
        today = date.fromisoformat(args.today) if args.today else date.today()
        stale = sources_check(registry, today)
        for line in stale:
            print(line)
        if stale:
            print(f"CX_SOURCES_STALE {len(stale)}")
            return 1 if args.strict else 0
        print("CX_SOURCES_FRESH")
        return 0

    if args.cmd == "self-test":
        return run_self_test()

    return 2



if __name__ == '__main__':
    sys.exit(main())
