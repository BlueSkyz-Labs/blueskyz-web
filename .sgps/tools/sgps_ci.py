#!/usr/bin/env python3
"""SGPS-DEC-2026-059 two-lane CI gate (GAFS FIN-03): GitHub Actions minutes + Cloudflare Workers Builds.

Usage:
  python tools/sgps_ci.py lint --project <dir> [--json]
      Checks <dir>/.github/workflows/*.yml against the FIN-03 `ci_lanes` block of
      <dir>/docs/finops/FINOPS_CONTRACT.json (app projects) or <dir>/.sgps/ci-lanes.json (any other
      repository). Read-only, offline.
  python tools/sgps_ci.py measure --repo OWNER/NAME [--repo ...] [--days 30]
                                  [--actions-included 3000] [--workers-builds-included 6000]
                                  [--workers-builds-used N] [--out projection.json]
      Reads run and job timings through `gh api` (repository-scoped, read-only) and estimates billed
      GitHub Actions minutes. Workers Builds minutes have no reader here: pass the Owner's dashboard
      reading with --workers-builds-used, otherwise the lane stays NOT_VERIFIED (never zero).
  python tools/sgps_ci.py env-names [--json]
      Prints the SGPS-DEC-2026-063 FinOps environment-name registry (names only, never values).
  python tools/sgps_ci.py self-test

Exit 0 = PASS, 1 = FAIL (rule id, cause and remedy printed), 2 = usage or reader error.

Rules (lint):
  CI-001 an automatically triggered workflow gates every job on vars.ACTIONS_ENABLED == 'true',
         unless FIN-03 ci_lanes.always_on lists it with a reason (>= 10 characters).
  CI-002 a pull_request / pull_request_target workflow cancels stale runs (cancel-in-progress: true)
         and skips draft PRs in every job (github.event.pull_request.draft == false).
  CI-003 an always-on scheduled workflow fires at most once a day, unless its always_on entry
         sets max_runs_per_day to at least the measured count.
  CI-004 every job sets timeout-minutes.
  CI-005 the FIN-03 ci_lanes block exists, uses the portfolio gate variable ACTIONS_ENABLED and
         names each always_on workflow that exists; a repository with a wrangler config declares
         its Workers Builds lane (IN_USE needs build cache on, non-production builds off and at
         least one watch-path exclude; NOT_USED needs a reason).
  CI-006 (SGPS-DEC-2026-063) every FinOps secret/variable name a workflow reads (secrets.X, vars.X, env keys) or a
         .env*.example declares uses the portfolio registry below: a name with a provider prefix (CLAUDE_, ANTHROPIC_,
         OPENCODE_, EXA_, CLOUDFLARE_) must be a registered name, and a legacy alias may only be read as a fallback
         beside its canonical name in the same file. Until the contract lists SGPS-DEC-2026-063 these are warnings
         (ADOPTION_PENDING), then failures.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

CONTRACT_REL = "docs/finops/FINOPS_CONTRACT.json"
LANES_REL = ".sgps/ci-lanes.json"  # repositories without an app FinOps contract (media, tooling) keep the same block here
GATE_VARIABLE = "ACTIONS_ENABLED"
MANUAL_TRIGGERS = {"workflow_dispatch", "workflow_call"}
PR_TRIGGERS = {"pull_request", "pull_request_target"}
GATE_RE = re.compile(r"vars\.ACTIONS_ENABLED\s*==\s*['\"]true['\"]")
DRAFT_RE = re.compile(r"pull_request\.draft\s*==\s*false")
CANCEL_RE = re.compile(r"^\s*cancel-in-progress:\s*true\s*(#.*)?$", re.M)
CRON_RE = re.compile(r"cron:\s*['\"]([^'\"]+)['\"]")
# Linux 2-core equivalents from the per-minute rates read 2026-11-09 (Linux $0.006, Windows $0.010, macOS $0.062);
# the plan allowance is a dollar amount (Free $12 ~ 2,000 min, Team $18 ~ 3,000 min). Re-read before relying on them.
RUNNER_MULTIPLIER = {"ubuntu": 1.0, "linux": 1.0, "windows": round(10 / 6, 2), "macos": round(62 / 6, 2)}
REMEDY = {
    "CI-001": "add `if: vars.ACTIONS_ENABLED == 'true'` to each job, or list the workflow in FIN-03 ci_lanes.always_on with a reason",
    "CI-002": "add `concurrency: {group: <name>-${{ github.ref }}, cancel-in-progress: true}` and `github.event.pull_request.draft == false` to each job `if:`",
    "CI-003": "run it at most daily, move it to the agent daily cycle, or set max_runs_per_day with the Owner's reason",
    "CI-004": "add `timeout-minutes:` to the job (5-20 for most jobs)",
    "CI-006": "use the registered name (`python tools/sgps_ci.py env-names`); read an alias only as `secrets.CANONICAL || secrets.ALIAS` until the Owner renames it",
    "CI-005": "fill FIN-03 ci_lanes from templates/project/docs/finops/FINOPS_CONTRACT.json (SGPS-DEC-2026-059)",
}


# ---------------------------------------------------------------- workflow parsing (stdlib only)

def _indent(line: str) -> int:
    return len(line) - len(line.lstrip(" "))


def _meaningful(lines):
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped and not stripped.startswith("#"):
            yield i, line


def _block(lines, start: int) -> list[str]:
    """Lines nested under lines[start] (deeper indent), comments kept."""
    base = _indent(lines[start])
    out = []
    for line in lines[start + 1:]:
        stripped = line.strip()
        if stripped and not stripped.startswith("#") and _indent(line) <= base:
            break
        out.append(line)
    return out


def _child_keys(block: list[str]) -> list[tuple[str, list[str]]]:
    rows = [(i, l) for i, l in _meaningful(block)]
    if not rows:
        return []
    child = min(_indent(l) for _, l in rows)
    keys = []
    for i, line in rows:
        if _indent(line) == child:
            m = re.match(r"\s*['\"]?([A-Za-z0-9_.-]+)['\"]?\s*:", line)
            if m:
                keys.append((m.group(1), _block(block, i)))
    return keys


def parse_workflow(text: str) -> dict:
    lines = text.splitlines()
    triggers: set[str] = set()
    jobs: dict[str, str] = {}
    for i, line in _meaningful(lines):
        if _indent(line) != 0:
            continue
        m = re.match(r"['\"]?(on|true)['\"]?\s*:\s*(.*)$", line)
        if m and m.group(1) in ("on", "true"):
            rest = m.group(2).split("#")[0].strip()
            if rest:
                triggers.update(t.strip(" '\"") for t in rest.strip("[]").split(",") if t.strip())
            else:
                triggers.update(k for k, _ in _child_keys(_block(lines, i)))
        elif re.match(r"jobs\s*:", line):
            for name, body in _child_keys(_block(lines, i)):
                jobs[name] = "\n".join(body)
    return {
        "triggers": sorted(triggers),
        "crons": CRON_RE.findall(text),
        "cancel_in_progress": bool(CANCEL_RE.search(text)),
        "jobs": jobs,
    }


def _job_if(body: str) -> str:
    lines = body.splitlines()
    rows = [l for _, l in _meaningful(lines)]
    if not rows:
        return ""
    base = min(_indent(l) for l in rows)
    for idx, line in enumerate(lines):
        if _indent(line) == base and re.match(r"\s*if\s*:", line):
            parts = [line.split(":", 1)[1]]
            for cont in lines[idx + 1:]:
                if cont.strip() and _indent(cont) <= base:
                    break
                parts.append(cont)
            return " ".join(p.strip() for p in parts)
    return ""


def _has_key(body: str, key: str) -> bool:
    lines = body.splitlines()
    rows = [l for _, l in _meaningful(lines)]
    if not rows:
        return False
    base = min(_indent(l) for l in rows)
    return any(_indent(l) == base and re.match(rf"\s*{re.escape(key)}\s*:", l) for l in rows)


def _field_count(field: str, span: int) -> int:
    total = 0
    for part in field.split(","):
        step = 1
        if "/" in part:
            part, step_s = part.split("/", 1)
            step = max(1, int(step_s))
        if part in ("*", "?"):
            lo, hi = 0, span - 1
        elif "-" in part:
            lo, hi = (int(x) for x in part.split("-", 1))
        else:
            lo = hi = int(part)
            if step > 1:
                hi = span - 1
        total += len(range(lo, hi + 1, step))
    return total


def cron_runs_per_day(expr: str) -> int:
    fields = expr.split()
    if len(fields) != 5:
        raise ValueError(f"cron needs 5 fields: {expr!r}")
    return _field_count(fields[0], 60) * _field_count(fields[1], 24)


# ---------------------------------------------------------------- FinOps environment names (SGPS-DEC-2026-063)

ENV_DECISION = "SGPS-DEC-2026-063"
ENV_PREFIXES = ("CLAUDE_", "ANTHROPIC_", "OPENCODE_", "EXA_", "CLOUDFLARE_")
# One registry for the portfolio. kind: secret (value is a credential) or config (value is not secret).
# Rotating pools are <PROVIDER>_<KIND>_<N>, N = 1..3. Aliases are read only as a fallback until the Owner renames them.
ENV_REGISTRY = (
    {"name": "CLAUDE_API_KEY", "kind": "secret", "provider": "anthropic", "pool": "claude-api",
     "aliases": ["ANTHROPIC_API_KEY", "RIURIT_CLAUDE_API_KEY"],
     "note": "Claude API key of the shared paid pool (DEC-062). Code passes it to the SDK explicitly. "
             "ANTHROPIC_API_KEY is not used as the stored name because Claude Code and the SDK pick it up by "
             "themselves and would bill the API instead of the subscription."},
    {"name": "CLAUDE_WORKSPACE_ID", "kind": "config", "provider": "anthropic", "pool": "claude-api",
     "aliases": ["ANTHROPIC_WORKSPACE_ID", "ANTHROPIC_DEFAULT_WORKSPACE_ID"], "note": "Claude workspace of the API allowance."},
    *({"name": f"OPENCODE_GO_API_KEY_{i}", "kind": "secret", "provider": "opencode", "pool": "opencode-go",
       "aliases": (["OPENCODE_GO_API_KEY", "OPENCODE_API_KEY", "OPENCODE_GO_API_KEYS"] if i == 1 else []),
       "note": f"OpenCode Go subscription {i}."} for i in (1, 2, 3)),
    *({"name": f"OPENCODE_GO_ALLOWANCE_SCOPE_{i}", "kind": "config", "provider": "opencode", "pool": "opencode-go",
       "aliases": [], "values": [f"go-sub-{i}"],
       "note": f"Label of the subscription behind OPENCODE_GO_API_KEY_{i}; one variable per line."} for i in (1, 2, 3)),
    {"name": "OPENCODE_GO_ROTATION_MODE", "kind": "config", "provider": "opencode", "pool": "opencode-go",
     "aliases": [], "values": ["on", "off"], "note": "on rotates the Go slots (default); off uses the first healthy slot."},
    {"name": "OPENCODE_GO_ENDPOINT", "kind": "config", "provider": "opencode", "pool": "opencode-go",
     "aliases": [], "note": "Optional override of the Go endpoint; must stay on opencode.ai."},
    *({"name": f"EXA_API_KEY_{i}", "kind": "secret", "provider": "exa", "pool": "exa-search",
       "aliases": (["EXA_API_KEY", "EXA_API_KEYS"] if i == 1 else []), "note": f"Exa search account {i}."} for i in (1, 2, 3)),
    # Free API lanes of the free pool (FPC 1.0; templates/project/scripts/sgps-free-api-lane.mjs). Free ids only.
    *({"name": n, "kind": "secret", "provider": prov, "pool": "free-pool", "aliases": [],
       "note": f"Free-tier key for {prov}; the worker calls only free model ids listed in the pool file."}
      for n, prov in (("OPENROUTER_API_KEY", "openrouter"), ("GROQ_API_KEY", "groq"), ("NVIDIA_API_KEY", "nvidia"),
                      ("ZAI_API_KEY", "zai"), ("NOUS_API_KEY", "nous"), ("MISTRAL_API_KEY", "mistral"))),
    {"name": "CLOUDFLARE_API_TOKEN", "kind": "secret", "provider": "cloudflare", "pool": None,
     "aliases": [], "note": "Scoped deploy token (the name wrangler reads). Never a global API key."},
    {"name": "CLOUDFLARE_ACCOUNT_ID", "kind": "config", "provider": "cloudflare", "pool": None,
     "aliases": [], "note": "Account id; may be stored as a secret or a variable."},
)
ENV_CANONICAL = {e["name"]: e for e in ENV_REGISTRY}
ENV_ALIAS_OF = {a: e["name"] for e in ENV_REGISTRY for a in e["aliases"]}
WF_ENV_RE = re.compile(r"\b(?:secrets|vars)\.([A-Za-z_][A-Za-z0-9_]*)")
WF_KEY_RE = re.compile(r"^\s+([A-Z][A-Z0-9_]*)\s*:\s*\S", re.M)
DOTENV_RE = re.compile(r"^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=", re.M)


def env_names_in(text: str, dotenv: bool) -> set[str]:
    if dotenv:
        return set(DOTENV_RE.findall(text))
    names = set(WF_ENV_RE.findall(text))
    names |= {n for n in WF_KEY_RE.findall(text) if n.startswith(ENV_PREFIXES)}
    return names


def check_env_names(names: set[str]) -> list[str]:
    """Causes for one file's names (pure). Unknown prefixed names, and aliases read without their canonical name."""
    causes = []
    for n in sorted(names):
        if n in ENV_CANONICAL:
            continue
        if n in ENV_ALIAS_OF:
            canon = ENV_ALIAS_OF[n]
            if canon not in names:
                causes.append(f"{n} is a legacy alias; read {canon} (fallback {n} allowed beside it)")
        elif n.startswith(ENV_PREFIXES):
            causes.append(f"{n} is not a registered FinOps name")
    return causes


def _adopted(project: Path) -> bool:
    for rel in (CONTRACT_REL, LANES_REL):
        try:
            doc = json.loads((project / rel).read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if isinstance(doc, dict) and ENV_DECISION in (doc.get("decisions") or []):
            return True
    return False


# ---------------------------------------------------------------- lint

def lint(project: Path) -> tuple[list[dict], list[str]]:
    findings: list[dict] = []
    warnings: list[str] = []

    def fail(rule: str, where: str, cause: str):
        findings.append({"rule": rule, "where": where, "cause": cause, "remedy": REMEDY[rule]})

    lanes = None
    contract_path, lanes_path = project / CONTRACT_REL, project / LANES_REL
    try:
        if contract_path.is_file():
            contract = json.loads(contract_path.read_text(encoding="utf-8"))
            lanes = contract.get("domains", {}).get("FIN-03", {}).get("ci_lanes")
        elif lanes_path.is_file():
            lanes = json.loads(lanes_path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, AttributeError) as exc:
        fail("CI-005", CONTRACT_REL, f"lanes unreadable: {exc}")
    if not isinstance(lanes, dict):
        fail("CI-005", CONTRACT_REL, f"FIN-03 ci_lanes block missing (or {LANES_REL} for a repository without an app FinOps contract)")
        lanes = {}
    elif lanes.get("gate_variable") != GATE_VARIABLE:
        fail("CI-005", CONTRACT_REL, f"ci_lanes.gate_variable must be {GATE_VARIABLE}")

    always_on: dict[str, dict] = {}
    for entry in lanes.get("always_on", []) or []:
        name = entry.get("workflow") if isinstance(entry, dict) else None
        reason = entry.get("reason", "") if isinstance(entry, dict) else ""
        if not isinstance(name, str) or not name:
            fail("CI-005", CONTRACT_REL, "always_on entry without workflow")
            continue
        if not isinstance(reason, str) or len(reason.strip()) < 10 or reason.startswith("replace"):
            fail("CI-005", CONTRACT_REL, f"always_on {name} needs a reason of at least 10 characters")
        always_on[name] = entry

    wf_dir = project / ".github" / "workflows"
    files = sorted(list(wf_dir.glob("*.yml")) + list(wf_dir.glob("*.yaml"))) if wf_dir.is_dir() else []
    names = {f.name for f in files}
    for name in always_on:
        if name not in names:
            fail("CI-005", CONTRACT_REL, f"always_on names {name}, which is not in .github/workflows")

    for path in files:
        where = f".github/workflows/{path.name}"
        wf = parse_workflow(path.read_text(encoding="utf-8"))
        automatic = set(wf["triggers"]) - MANUAL_TRIGGERS
        if not wf["jobs"]:
            warnings.append(f"{where}: no jobs parsed; check it by hand")
        for job, body in wf["jobs"].items():
            if not _has_key(body, "timeout-minutes") and not _has_key(body, "uses"):
                fail("CI-004", f"{where}:{job}", "job has no timeout-minutes (default 360)")
            runs_on = re.search(r"runs-on:\s*\[?\s*['\"]?([A-Za-z-]+)", body)
            if runs_on and automatic and RUNNER_MULTIPLIER.get(runs_on.group(1).split("-")[0], 1) > 1:
                warnings.append(f"{where}:{job}: {runs_on.group(1)} bills at "
                                f"{RUNNER_MULTIPLIER[runs_on.group(1).split('-')[0]]}x Linux minutes")
        if not automatic:
            continue
        gated = all(GATE_RE.search(_job_if(b)) for b in wf["jobs"].values()) if wf["jobs"] else False
        if not gated and path.name not in always_on:
            fail("CI-001", where, f"automatic trigger(s) {sorted(automatic)} without the {GATE_VARIABLE} gate on every job")
        if automatic & PR_TRIGGERS:
            if not wf["cancel_in_progress"]:
                fail("CI-002", where, "pull request workflow does not cancel stale runs")
            for job, body in wf["jobs"].items():
                if not DRAFT_RE.search(_job_if(body)):
                    fail("CI-002", f"{where}:{job}", "job runs on draft pull requests")
        if path.name in always_on and wf["crons"]:
            try:
                per_day = sum(cron_runs_per_day(c) for c in wf["crons"])
            except ValueError as exc:
                fail("CI-003", where, str(exc))
                continue
            allowed = always_on[path.name].get("max_runs_per_day", 1)
            if not isinstance(allowed, int) or per_day > allowed:
                fail("CI-003", where, f"schedule fires {per_day} times a day; allowed {allowed}")

    wrangler = any((project / n).is_file() for n in ("wrangler.jsonc", "wrangler.json", "wrangler.toml"))
    wb = lanes.get("workers_builds")
    if wrangler or wb is not None:
        if not isinstance(wb, dict) or wb.get("status") not in ("IN_USE", "NOT_USED", "NOT_APPLICABLE"):
            fail("CI-005", CONTRACT_REL, "ci_lanes.workers_builds.status must be IN_USE, NOT_USED or NOT_APPLICABLE")
        elif wb["status"] == "IN_USE":
            if wb.get("build_cache") is not True:
                fail("CI-005", CONTRACT_REL, "workers_builds IN_USE needs build_cache: true (DEC-050 F3)")
            if wb.get("non_production_builds") is not False:
                fail("CI-005", CONTRACT_REL, "workers_builds IN_USE needs non_production_builds: false (DEC-050 F4)")
            if not wb.get("watch_paths_exclude"):
                fail("CI-005", CONTRACT_REL, "workers_builds IN_USE needs watch_paths_exclude (DEC-050 F2)")
        elif len(str(wb.get("reason", "")).strip()) < 10:
            fail("CI-005", CONTRACT_REL, f"workers_builds {wb['status']} needs a reason of at least 10 characters")

    adopted = _adopted(project)
    env_files = [(f, False) for f in files] + [(f, True) for f in sorted(project.glob(".env*.example"))]
    for path, dotenv in env_files:
        where = path.relative_to(project).as_posix()
        for cause in check_env_names(env_names_in(path.read_text(encoding="utf-8"), dotenv)):
            if adopted:
                fail("CI-006", where, cause)
            else:
                warnings.append(f"{where}: CI-006 ADOPTION_PENDING {cause}")
    return findings, warnings


# ---------------------------------------------------------------- measure

def _ts(value: str | None):
    return dt.datetime.fromisoformat(value.replace("Z", "+00:00")) if value else None


def billed_minutes(job: dict) -> float:
    """GitHub rounds each job up to a whole minute; skipped jobs never started and bill nothing."""
    start, end = _ts(job.get("started_at")), _ts(job.get("completed_at"))
    if job.get("conclusion") == "skipped" or not start or not end or end <= start:
        return 0
    labels = " ".join(job.get("labels") or []).lower()
    if "self-hosted" in labels:
        return 0
    mult = max([m for k, m in RUNNER_MULTIPLIER.items() if k in labels] or [1.0])
    return round(math.ceil((end - start).total_seconds() / 60) * mult, 2)


def _gh(path: str) -> dict:
    proc = subprocess.run(["gh", "api", "-X", "GET", path], capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise RuntimeError(f"gh api {path.split('?')[0]}: {proc.stderr.strip()[:200]}")
    return json.loads(proc.stdout)


def measure_repo(repo: str, days: int, fetch=_gh) -> dict:
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)).date().isoformat()
    by_wf: dict[str, dict] = {}
    runs = 0
    page = 1
    while True:
        data = fetch(f"repos/{repo}/actions/runs?per_page=100&page={page}&created=%3E%3D{since}")
        batch = data.get("workflow_runs", [])
        for run in batch:
            path = run.get("path") or run.get("name") or "unknown"
            if path.startswith("dynamic/dependabot"):
                continue  # Dependabot on Actions does not count toward included minutes
            runs += 1
            row = by_wf.setdefault(path.split("/")[-1], {"runs": 0, "billed_minutes": 0})
            row["runs"] += 1
            if run.get("conclusion") == "skipped":
                continue
            jobs = fetch(f"repos/{repo}/actions/runs/{run['id']}/jobs?per_page=100").get("jobs", [])
            row["billed_minutes"] = round(row["billed_minutes"] + sum(billed_minutes(j) for j in jobs), 2)
        if len(batch) < 100 or page >= 20:
            break
        page += 1
    total = round(sum(r["billed_minutes"] for r in by_wf.values()), 2)
    return {"repo": repo, "runs": runs, "billed_minutes": total,
            "by_workflow": dict(sorted(by_wf.items(), key=lambda kv: -kv[1]["billed_minutes"]))}


def lane_status(used, included: int, today: dt.date) -> dict:
    if used is None:
        return {"included_minutes": included, "used_minutes": None, "status": "NOT_VERIFIED"}
    pct = round(100 * used / included) if included else None
    pace_limit = 70 if today.day < 20 else 100  # DEC-050 F6
    status = "OVER" if pct is not None and pct >= 100 else ("WATCH" if pct is not None and pct >= pace_limit else "OK")
    return {"included_minutes": included, "used_minutes": used, "pct": pct, "status": status}


def build_projection(repos: list[dict], days: int, actions_included: int, wb_included: int,
                     wb_used, today: dt.date, now: dt.datetime | None = None) -> dict:
    """DEC-052 projection envelope (contract v1), kind `ci_minutes`: minutes, percentages and states only."""
    read = [r for r in repos if r.get("status") != "NOT_VERIFIED"]
    window_total = sum(r["billed_minutes"] for r in read)
    projected = round(window_total * 30 / days) if days else round(window_total)
    now = now or dt.datetime.now(dt.timezone(dt.timedelta(hours=7)))  # Owner time, GMT+7
    rows = []
    for r in sorted(repos, key=lambda r: -(r.get("billed_minutes") or 0)):
        if r.get("status") == "NOT_VERIFIED":
            rows.append({"repo": r["repo"], "status": "NOT_VERIFIED", "runs": None, "billed_minutes": None})
            continue
        rows.append({"repo": r["repo"], "status": "MEASURED", "runs": r["runs"],
                     "billed_minutes": round(r["billed_minutes"]),
                     "top_workflows": [{"workflow": k, "runs": v["runs"], "billed_minutes": round(v["billed_minutes"])}
                                       for k, v in list(r["by_workflow"].items())[:3]]})
    actions = lane_status(projected if read else None, actions_included, today)
    return {
        "schema_version": "1.0.0",
        "kind": "ci_minutes",
        "source": {"repository": "BlueSkyz-Labs/sgps-core", "decision": "SGPS-DEC-2026-059",
                   "tool": "tools/sgps_ci.py measure", "method": "job timings rounded up per job, Linux-equivalent minutes; the billing page stays the authority"},
        "as_of": now.isoformat(timespec="seconds"),
        "stale_after": (now + dt.timedelta(hours=36)).isoformat(timespec="seconds"),
        "window_days": days,
        "github_actions": {**actions, "window_billed_minutes": round(window_total), "projected_30d_minutes": projected,
                           "complete": len(read) == len(repos),
                           "unread_repos": [r["repo"] for r in repos if r.get("status") == "NOT_VERIFIED"]},
        "workers_builds": lane_status(wb_used, wb_included, today),
        "repos": rows,
    }


# ---------------------------------------------------------------- self-test

GOOD_PR = """name: ci
on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
  push:
    branches: [main]
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  test:
    if: vars.ACTIONS_ENABLED == 'true' && (github.event_name != 'pull_request' || github.event.pull_request.draft == false)
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - run: echo ok
"""
DEPLOY = """name: deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - run: echo deploy
"""
DAILY = """name: brief
on:
  schedule:
    - cron: "30 0 * * *"
  workflow_dispatch:
jobs:
  brief:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - run: echo brief
"""
MANUAL = """name: manual
on:
  workflow_dispatch:
jobs:
  x:
    runs-on: ubuntu-latest
    steps:
      - run: echo manual
"""


ENV_STEP = """      - run: echo ok
        env:
          CLAUDE_API_KEY: ${{ secrets.CLAUDE_API_KEY }}
          OPENCODE_GO_API_KEY_1: ${{ secrets.OPENCODE_GO_API_KEY_1 }}
          OPENCODE_GO_API_KEY_2: ${{ secrets.OPENCODE_GO_API_KEY_2 }}
          OPENCODE_GO_ROTATION_MODE: ${{ vars.OPENCODE_GO_ROTATION_MODE }}
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}"""


def _contract(always_on=None, wb=None, gate=GATE_VARIABLE, adopt=False):
    lanes = {"gate_variable": gate, "always_on": always_on or []}
    if wb is not None:
        lanes["workers_builds"] = wb
    doc = {"domains": {"FIN-03": {"name": "build_ci", "status": "NOT_VERIFIED", "ci_lanes": lanes}}}
    if adopt:
        doc["decisions"] = [ENV_DECISION]
    return doc


def _run_case(workflows: dict, contract, extra=None) -> set[str]:
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / ".github/workflows").mkdir(parents=True)
        for name, text in workflows.items():
            (root / ".github/workflows" / name).write_text(text, encoding="utf-8")
        if contract is not None:
            (root / "docs/finops").mkdir(parents=True)
            (root / CONTRACT_REL).write_text(json.dumps(contract), encoding="utf-8")
        for name, text in (extra or {}).items():
            (root / name).parent.mkdir(parents=True, exist_ok=True)
            (root / name).write_text(text, encoding="utf-8")
        findings, _ = lint(root)
        return {f["rule"] for f in findings}


def registry_repos(data: dict) -> list:
    """Active repositories of a control-plane `portfolio-repositories.json` (DEC-059 L6).

    The measured set follows the registry so a newly onboarded repository is measured on the
    next run instead of being silently missing. A row without a lifecycle counts as active;
    `archived`/`decommissioned` rows are left out. A malformed registry is an error (fail closed).
    """
    rows = data.get("repositories") if isinstance(data, dict) else None
    if not isinstance(rows, list) or not rows:
        raise ValueError("registry has no repositories list")
    out = []
    for row in rows:
        name = row.get("repository") if isinstance(row, dict) else None
        if not isinstance(name, str) or not re.fullmatch(r"[\w.-]+/[\w.-]+", name):
            raise ValueError(f"registry row without a valid OWNER/NAME repository: {row!r}"[:200])
        if row.get("lifecycle", "active") in ("archived", "decommissioned"):
            continue
        if name not in out:
            out.append(name)
    return out


def self_test() -> int:
    deploy_ok = [{"workflow": "deploy.yml", "reason": "deploy with read-back and rollback"}]
    wb_ok = {"status": "IN_USE", "build_cache": True, "non_production_builds": False, "watch_paths_exclude": ["docs/**"]}
    cases = [
        ("gated PR workflow passes", {"ci.yml": GOOD_PR}, _contract(), None, set()),
        ("manual-only workflow passes (CI-004 still applies)", {"m.yml": MANUAL}, _contract(), None, {"CI-004"}),
        ("ungated PR workflow fails CI-001", {"ci.yml": GOOD_PR.replace("vars.ACTIONS_ENABLED == 'true' && ", "")}, _contract(), None, {"CI-001"}),
        ("PR without cancel fails CI-002", {"ci.yml": GOOD_PR.replace("cancel-in-progress: true", "cancel-in-progress: false")}, _contract(), None, {"CI-002"}),
        ("PR job on drafts fails CI-002", {"ci.yml": GOOD_PR.replace(" && (github.event_name != 'pull_request' || github.event.pull_request.draft == false)", "")}, _contract(), None, {"CI-002"}),
        ("push deploy without always_on fails CI-001", {"deploy.yml": DEPLOY}, _contract(), None, {"CI-001"}),
        ("push deploy in always_on passes", {"deploy.yml": DEPLOY}, _contract(deploy_ok), None, set()),
        ("always_on without reason fails CI-005", {"deploy.yml": DEPLOY}, _contract([{"workflow": "deploy.yml", "reason": "x"}]), None, {"CI-005"}),
        ("always_on naming a missing workflow fails CI-005", {"ci.yml": GOOD_PR}, _contract(deploy_ok), None, {"CI-005"}),
        ("daily always_on schedule passes", {"b.yml": DAILY}, _contract([{"workflow": "b.yml", "reason": "daily ops brief by PR"}]), None, set()),
        ("hourly always_on schedule fails CI-003", {"b.yml": DAILY.replace("30 0 * * *", "20 * * * *")}, _contract([{"workflow": "b.yml", "reason": "daily ops brief by PR"}]), None, {"CI-003"}),
        ("hourly schedule with Owner allowance passes", {"b.yml": DAILY.replace("30 0 * * *", "20 * * * *")}, _contract([{"workflow": "b.yml", "reason": "Owner allowed hourly", "max_runs_per_day": 24}]), None, set()),
        ("job without timeout fails CI-004", {"ci.yml": GOOD_PR.replace("    timeout-minutes: 10\n", "")}, _contract(), None, {"CI-004"}),
        ("missing contract fails CI-005", {"ci.yml": GOOD_PR}, None, None, {"CI-005"}),
        ("non-app repo with .sgps/ci-lanes.json passes", {"ci.yml": GOOD_PR}, None, {".sgps/ci-lanes.json": json.dumps({"gate_variable": GATE_VARIABLE, "always_on": []})}, set()),
        ("wrong gate variable fails CI-005", {"ci.yml": GOOD_PR}, _contract(gate="RUN_CI"), None, {"CI-005"}),
        ("wrangler repo without Workers Builds lane fails CI-005", {"ci.yml": GOOD_PR}, _contract(), {"wrangler.jsonc": "{}"}, {"CI-005"}),
        ("Workers Builds IN_USE with settings passes", {"ci.yml": GOOD_PR}, _contract(wb=wb_ok), {"wrangler.jsonc": "{}"}, set()),
        ("Workers Builds IN_USE without cache fails CI-005", {"ci.yml": GOOD_PR}, _contract(wb={**wb_ok, "build_cache": False}), {"wrangler.jsonc": "{}"}, {"CI-005"}),
        ("Workers Builds NOT_USED with reason passes", {"ci.yml": GOOD_PR}, _contract(wb={"status": "NOT_USED", "reason": "deploys need read-back"}), {"wrangler.jsonc": "{}"}, set()),
        ("registered FinOps names pass CI-006", {"ci.yml": GOOD_PR.replace("      - run: echo ok", ENV_STEP)}, _contract(adopt=True), None, set()),
        ("alias beside canonical passes CI-006", {"ci.yml": GOOD_PR.replace("      - run: echo ok", ENV_STEP.replace("secrets.CLAUDE_API_KEY }}", "secrets.CLAUDE_API_KEY || secrets.ANTHROPIC_API_KEY }}"))}, _contract(adopt=True), None, set()),
        ("alias alone fails CI-006 once adopted", {"ci.yml": GOOD_PR.replace("      - run: echo ok", ENV_STEP.replace("CLAUDE_API_KEY", "ANTHROPIC_API_KEY"))}, _contract(adopt=True), None, {"CI-006"}),
        ("alias alone only warns before adoption", {"ci.yml": GOOD_PR.replace("      - run: echo ok", ENV_STEP.replace("CLAUDE_API_KEY", "ANTHROPIC_API_KEY"))}, _contract(), None, set()),
        ("unregistered pool name fails CI-006", {"ci.yml": GOOD_PR.replace("      - run: echo ok", ENV_STEP.replace("OPENCODE_GO_API_KEY_2", "OPENCODE_GO_KEY_2"))}, _contract(adopt=True), None, {"CI-006"}),
        ("unregistered name in .env.example fails CI-006", {"ci.yml": GOOD_PR}, _contract(adopt=True), {".env.sgps.example": "EXA_KEY_1=\nOPENCODE_GO_ROTATION_MODE=on\n"}, {"CI-006"}),
        ("inline on: [push] ungated fails CI-001", {"x.yml": DEPLOY.replace("on:\n  push:\n    branches: [main]\n", "on: [push]\n")}, _contract(), None, {"CI-001"}),
    ]
    failed = 0
    for label, wfs, contract, extra, expected in cases:
        got = _run_case(wfs, contract, extra)
        ok = got == expected
        failed += not ok
        print(f"{'PASS' if ok else 'FAIL'} lint: {label}" + ("" if ok else f" (expected {sorted(expected)}, got {sorted(got)})"))

    cron_cases = [("30 0 * * *", 1), ("20 * * * *", 24), ("0 */6 * * *", 4), ("0 1,13 * * 1", 2), ("*/15 * * * *", 96), ("0 9-17 * * *", 9)]
    for expr, want in cron_cases:
        got = cron_runs_per_day(expr)
        ok = got == want
        failed += not ok
        print(f"{'PASS' if ok else 'FAIL'} cron {expr!r} = {got}/day")

    job = lambda s, e, c="success", labels=("ubuntu-latest",): {"started_at": s, "completed_at": e, "conclusion": c, "labels": list(labels)}
    bill_cases = [
        ("1 s job bills 1 minute", job("2026-11-08T00:00:00Z", "2026-11-08T00:00:01Z"), 1),
        ("61 s job bills 2 minutes", job("2026-11-08T00:00:00Z", "2026-11-08T00:01:01Z"), 2),
        ("skipped job bills 0", job(None, None, "skipped"), 0),
        ("macOS bills about 10.3x Linux", job("2026-11-08T00:00:00Z", "2026-11-08T00:00:30Z", labels=("macos-14",)), 10.33),
        ("self-hosted bills 0", job("2026-11-08T00:00:00Z", "2026-11-08T00:05:00Z", labels=("self-hosted", "linux")), 0),
    ]
    for label, j, want in bill_cases:
        got = billed_minutes(j)
        ok = got == want
        failed += not ok
        print(f"{'PASS' if ok else 'FAIL'} billing: {label} ({got})")

    def fake(path):
        if "/jobs" in path:
            return {"jobs": [job("2026-11-08T00:00:00Z", "2026-11-08T00:00:40Z"), job(None, None, "skipped")]}
        return {"workflow_runs": [
            {"id": 1, "path": ".github/workflows/ci.yml", "conclusion": "success"},
            {"id": 2, "path": ".github/workflows/ci.yml", "conclusion": "skipped"},
            {"id": 3, "path": "dynamic/dependabot/dependabot-updates", "conclusion": "success"}]}
    m = measure_repo("o/r", 30, fetch=fake)
    ok = m["billed_minutes"] == 1 and m["runs"] == 2
    failed += not ok
    print(f"{'PASS' if ok else 'FAIL'} measure: skipped runs and Dependabot bill nothing ({m['billed_minutes']} min, {m['runs']} runs)")
    proj = build_projection([m], 30, 3000, 6000, None, dt.date(2026, 11, 9))
    ok = proj["workers_builds"]["status"] == "NOT_VERIFIED" and proj["workers_builds"]["used_minutes"] is None
    failed += not ok
    print(f"{'PASS' if ok else 'FAIL'} projection: missing Workers Builds reading stays NOT_VERIFIED, not zero")
    ok = lane_status(2200, 3000, dt.date(2026, 11, 9))["status"] == "WATCH" and lane_status(2200, 3000, dt.date(2026, 11, 25))["status"] == "OK"
    failed += not ok
    print(f"{'PASS' if ok else 'FAIL'} projection: 70% before the 20th is WATCH (DEC-050 F6)")
    unread = {"repo": "o/x", "status": "NOT_VERIFIED", "billed_minutes": None}
    proj = build_projection([m, unread], 30, 3000, 6000, None, dt.date(2026, 11, 9))
    ok = proj["github_actions"]["complete"] is False and proj["github_actions"]["unread_repos"] == ["o/x"]
    failed += not ok
    print(f"{'PASS' if ok else 'FAIL'} projection: an unread repository is listed, not counted as zero")

    reg = {"repositories": [{"repository": "o/a", "lifecycle": "active"}, {"repository": "o/b"},
                            {"repository": "o/c", "lifecycle": "archived"}, {"repository": "o/a"}]}
    ok = registry_repos(reg) == ["o/a", "o/b"]
    failed += not ok
    print(f"{'PASS' if ok else 'FAIL'} registry: active rows measured once, archived rows left out")
    for label, bad in (("empty registry", {"repositories": []}), ("row without OWNER/NAME", {"repositories": [{"repository": "nope"}]})):
        try:
            registry_repos(bad)
            ok = False
        except ValueError:
            ok = True
        failed += not ok
        print(f"{'PASS' if ok else 'FAIL'} registry: {label} is an error, not an empty measurement")

    print(f"self-test: {'PASS' if not failed else 'FAIL'} ({failed} failed)")
    return 1 if failed else 0


# ---------------------------------------------------------------- CLI

def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = p.add_subparsers(dest="cmd", required=True)
    pl = sub.add_parser("lint")
    pl.add_argument("--project", default=".")
    pl.add_argument("--json", action="store_true")
    pm = sub.add_parser("measure")
    pm.add_argument("--repo", action="append", default=[])
    pm.add_argument("--registry", help="control-plane portfolio-repositories.json; measures every active row")
    pm.add_argument("--days", type=int, default=30)
    pm.add_argument("--actions-included", type=int, default=3000)
    pm.add_argument("--workers-builds-included", type=int, default=6000)
    pm.add_argument("--workers-builds-used", type=int)
    pm.add_argument("--out")
    sub.add_parser("self-test")
    pe = sub.add_parser("env-names")
    pe.add_argument("--json", action="store_true")
    a = p.parse_args(argv)

    if a.cmd == "self-test":
        return self_test()
    if a.cmd == "env-names":
        if a.json:
            print(json.dumps({"schema": "sgps.finops-env-names.v1", "decision": ENV_DECISION,
                              "prefixes": list(ENV_PREFIXES), "names": list(ENV_REGISTRY)}, indent=2))
        else:
            for e in ENV_REGISTRY:
                extra = f"  values: {', '.join(e['values'])}" if e.get("values") else ""
                alias = f"  (alias: {', '.join(e['aliases'])})" if e["aliases"] else ""
                print(f"{e['name']:<32} {e['kind']:<7}{alias}{extra}")
        return 0
    if a.cmd == "lint":
        root = Path(a.project)
        if not root.is_dir():
            print(f"FAIL: {root} is not a directory", file=sys.stderr)
            return 2
        findings, warnings = lint(root)
        if a.json:
            print(json.dumps({"pass": not findings, "findings": findings, "warnings": warnings}, indent=2))
        else:
            for w in warnings:
                print(f"WARN {w}")
            for f in findings:
                print(f"FAIL {f['rule']} {f['where']}: {f['cause']}\n     remedy: {f['remedy']}")
            print(f"ci lanes lint (SGPS-DEC-2026-059): {'PASS' if not findings else 'FAIL'} ({len(findings)} finding(s))")
        return 1 if findings else 0
    names = list(a.repo)
    if a.registry:
        try:
            names += [n for n in registry_repos(json.loads(Path(a.registry).read_text(encoding="utf-8"))) if n not in names]
        except (OSError, ValueError) as exc:
            print(f"measure: registry {a.registry} unreadable: {exc}", file=sys.stderr)
            return 2
    if not names:
        print("measure: give --repo or --registry", file=sys.stderr)
        return 2
    repos = []
    for name in names:
        try:
            repos.append(measure_repo(name, a.days))
        except (RuntimeError, subprocess.TimeoutExpired, json.JSONDecodeError) as exc:
            print(f"measure: {name} unread, recorded NOT_VERIFIED: {exc}", file=sys.stderr)
            repos.append({"repo": name, "status": "NOT_VERIFIED", "billed_minutes": None, "error": str(exc)[:200]})
    if all(r.get("status") == "NOT_VERIFIED" for r in repos):
        print("measure: no repository could be read; nothing written", file=sys.stderr)
        return 2
    proj = build_projection(repos, a.days, a.actions_included, a.workers_builds_included,
                            a.workers_builds_used, dt.date.today())
    text = json.dumps(proj, indent=2, ensure_ascii=False) + "\n"
    if a.out:
        Path(a.out).write_text(text, encoding="utf-8")
    print(text, end="")
    return 1 if proj["github_actions"]["status"] == "OVER" else 0


if __name__ == "__main__":
    sys.exit(main())
