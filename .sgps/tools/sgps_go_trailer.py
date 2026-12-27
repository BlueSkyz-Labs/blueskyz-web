#!/usr/bin/env python3
"""Grunt-on-Go commit trailer check (SGPS-DEC-2026-053). Portable, stdlib only, read-only.

Every Claude-authored commit after the cutoff that changes more than SMALL_LINES code lines must carry
  Drafted-by: opencode-go|free-pool <ledger-id>   or   No-Go: <category> <reason (>=10 chars)>
A commit with `Agent: claude/<model>` is checked like any Claude commit. `Agent:` of any other tool is only measured
(sgps_agent_metrics.py, measure-only period); it is never blocked here.
A later commit can cover an earlier one with `Drafted-for: <sha> opencode-go|free-pool <id>` or
`No-Go-for: <sha> <category> <reason>`. Non-Claude commits, docs-only commits and small fixes pass.

  python3 tools/sgps_go_trailer.py check [--repo DIR] [--range BASE..HEAD] [--ledger go-calls.jsonl]
        [--cutoff ISO] [--code-paths src,tests,...] [--strict]   exit 0 ok, 1 violations
        (--strict also exits 1 when a Drafted-by id could not be checked because the ledger is unreachable)
  python3 tools/sgps_go_trailer.py audit --repo DIR... [--ref origin/main] --since ISO [--json]
  python3 tools/sgps_go_trailer.py self-test

Projects with their own guard (Sổ Trọ `tests/guards/go-drafted-trailer.selfcheck.js`) keep the same rule.
"""
from __future__ import annotations

import argparse, datetime as dt, json, re, subprocess, sys
from pathlib import Path

CUTOFF = "2026-11-05T08:00:00+07:00"
SMALL_LINES = 30
NO_GO_CATEGORIES = ("auth", "money", "security", "privacy", "ux-aesthetic", "architecture", "guard", "go-down", "incident")
DEFAULT_CODE_PATHS = ("src", "tests", "scripts", "functions", "worker", "workers", "packages", "app", "apps",
                      "ios", "android", "lib", "migrations", "tools", "framework", "studio")
SKIP_RE = re.compile(r"(package-lock\.json|\.snap|\.d\.mts|\.lock|files\.sha256)$")
ID = r"\d{8}T\d{6}-[0-9a-f]{12}"
DRAFTED_RE = re.compile(rf"^Drafted-by:\s*(opencode-go|free-pool|antigravity-flash)\s+({ID})\s*$", re.M)
NO_GO_RE = re.compile(rf"^No-Go:\s*({'|'.join(NO_GO_CATEGORIES)})\s+(.{{10,}})$", re.M)
COVER_DRAFT_RE = re.compile(r"^Drafted-for:\s*([0-9a-f]{7,40})\s+(opencode-go|free-pool|antigravity-flash)\s+(\S+)\s*$", re.M)
COVER_NOGO_RE = re.compile(r"^No-Go-for:\s*([0-9a-f]{7,40})\s+(.+)$", re.M)
LOG_FORMAT = "--format=%x1e%H%x1f%cI%x1f%B%x1d"


AGENT_RE = re.compile(r"^Agent:\s*([A-Za-z0-9_.-]+)/([A-Za-z0-9_.:+-]+)\s*$", re.M)


def is_claude(body: str) -> bool:
    """True for a Claude-authored commit: Claude-Session/Co-Authored-By trailer, or `Agent: claude/<model>`."""
    m = AGENT_RE.search(body)
    return bool(m and m.group(1).lower() == "claude") or bool(re.search(r"^Claude-Session:\s", body, re.M) or re.search(r"^Co-Authored-By:\s*Claude\b", body, re.M))


def session_of(body: str) -> str | None:
    m = re.search(r"^Claude-Session:\s*\S*?(session_[A-Za-z0-9]+)", body, re.M)
    return m.group(1) if m else None


def code_lines(files, code_paths=DEFAULT_CODE_PATHS) -> int:
    pre = tuple(p.rstrip("/") + "/" for p in code_paths)
    return sum(a + d for path, a, d in files if path.startswith(pre) and not SKIP_RE.search(path))


def classify(c: dict, ledger_ids: set | None, cutoff: str = CUTOFF, code_paths=DEFAULT_CODE_PATHS) -> tuple[str, str]:
    if dt.datetime.fromisoformat(c["date"]) < dt.datetime.fromisoformat(cutoff):
        return "skip", "before cutoff"
    if not is_claude(c["body"]):
        return "skip", "not a Claude commit"
    n = code_lines(c["files"], code_paths)
    if n <= SMALL_LINES:
        return "ok", f"{n} code lines (small)"
    drafted = DRAFTED_RE.findall(c["body"])
    if drafted:
        if ledger_ids is None:
            return "unverified", f"drafted by {drafted[0][0]} {drafted[0][1]} (ledger not reachable: id not checked)"
        known = [d for d in drafted if d[1] in ledger_ids]
        if known:
            return "ok", f"drafted by {known[0][0]} {known[0][1]}"
        return "violation", f"Drafted-by id {drafted[0][1]} is not a settled call in the ledger"
    m = NO_GO_RE.search(c["body"])
    if m:
        return "ok", f"No-Go {m.group(1)}"
    return "violation", f"{n} code lines with no Drafted-by or No-Go trailer"


def apply_covers(commits: list[dict]) -> list[dict]:
    covers = []
    for c in commits:
        covers += [(s, f"Drafted-by: {lane} {i}") for s, lane, i in COVER_DRAFT_RE.findall(c["body"])]
        covers += [(s, f"No-Go: {rest}") for s, rest in COVER_NOGO_RE.findall(c["body"])]
    out = []
    for c in commits:
        extra = [line for s, line in covers if c["sha"].startswith(s)]
        out.append({**c, "body": c["body"] + "\n" + "\n".join(extra)} if extra else c)
    return out


def settled_ids(path: Path) -> set | None:
    shards = sorted(path.parent.glob(path.name[:-6] + ".*.jsonl")) if path.parent.is_dir() and path.suffix == ".jsonl" else []
    files = [f for f in [path] + shards if f.is_file()]
    if not files:
        return None
    ids = set()
    for f in files:
        for line in f.read_text(encoding="utf-8").splitlines():
            try:
                r = json.loads(line)
            except ValueError:
                continue
            if isinstance(r, dict) and r.get("state") == "settled" and isinstance(r.get("id"), str):
                ids.add(r["id"])
    return ids


def parse_log(out: str) -> list[dict]:
    commits = []
    for rec in out.split("\x1e"):
        if not rec.strip():
            continue
        head, _, stat = rec.partition("\x1d")
        sha, date, body = (head.split("\x1f") + ["", "", ""])[:3]
        files = []
        for line in stat.strip().splitlines():
            parts = line.split("\t")
            if len(parts) == 3:
                a, d, p = parts
                files.append((p, int(a) if a.isdigit() else 0, int(d) if d.isdigit() else 0))
        commits.append({"sha": sha.strip(), "date": date.strip(), "body": body, "files": files})
    return commits


def git_log(repo: str, *args: str) -> list[dict]:
    out = subprocess.run(["git", "-C", repo, "log", "--no-merges", "--numstat", LOG_FORMAT, *args],
                         capture_output=True, text=True, check=True).stdout
    return apply_covers(parse_log(out))


DEFAULT_LEDGER = "/mnt/project-files/SOTRO_FINOPS/go-calls.jsonl"


def tally_route(totals: dict, reason: str) -> None:
    """Count how a large Claude commit was routed. ux-aesthetic No-Go is the Owner's standing Opus exception and is not counted."""
    if reason.startswith("drafted by") and "ledger not reachable" not in reason:
        totals["drafted"] += 1
    elif reason.startswith("No-Go ux-aesthetic"):
        totals["no_go_exempt"] += 1
    elif reason.startswith("No-Go"):
        totals["no_go"] += 1


def nogo_ratio(totals: dict, max_ratio: float, min_sample: int):
    """Share of large commits kept on the lead (No-Go, excluding ux-aesthetic) over all routed large commits. RED above max_ratio (SGPS-DEC-2026-053 amendment 2026-11-09)."""
    n = totals["drafted"] + totals["no_go"]
    if n < min_sample:
        return None, False
    ratio = round(totals["no_go"] / n, 3)
    return ratio, ratio > max_ratio


def cmd_check(a) -> int:
    rng = a.range
    if not rng:
        base = subprocess.run(["git", "-C", a.repo, "merge-base", "origin/main", "HEAD"], capture_output=True, text=True)
        if base.returncode != 0:
            print("SGPS_GO_TRAILER_NOT_VERIFIED no origin/main")
            return 0
        rng = f"{base.stdout.strip()}..HEAD"
    ledger = settled_ids(Path(a.ledger))
    paths = tuple(a.code_paths.split(",")) if a.code_paths else DEFAULT_CODE_PATHS
    results = [(c, s, r) for c in git_log(a.repo, rng) for s, r in [classify(c, ledger, a.cutoff, paths)]]
    bad = [(c, r) for c, s, r in results if s == "violation"]
    unverified = [(c, r) for c, s, r in results if s == "unverified"]
    for c, r in unverified:
        print(f"? {c['sha'][:9]} {r}", file=sys.stderr)
    for c, r in bad:
        print(f"✗ {c['sha'][:9]} {r}", file=sys.stderr)
    if bad:
        print("Grunt work goes to OpenCode Go or the free pool first (SGPS-DEC-2026-053). Add the worker's "
              "`Drafted-by:` line or `No-Go: <category> <reason>`, or cover it with `Drafted-for: <sha> ...`.", file=sys.stderr)
        return 1
    if unverified:
        print(f"SGPS_GO_TRAILER_UNVERIFIED range {rng}: {len(unverified)} Drafted-by id(s) not checked, ledger not reachable"
              f"{' (strict: failing)' if a.strict else ''}")
        return 1 if a.strict else 0
    print(f"SGPS_GO_TRAILER_PASS range {rng} ledger {'verified' if ledger is not None else 'not reachable'}")
    return 0


def cmd_audit(a) -> int:
    ledger = settled_ids(Path(a.ledger))
    sessions: dict = {}
    totals = {"checked": 0, "ok": 0, "violation": 0, "code_lines_violation": 0, "drafted": 0, "no_go": 0, "no_go_exempt": 0, "unverified": 0}
    for repo in a.repo_list:
        try:
            commits = git_log(repo, f"--since={a.since}", a.ref)
        except subprocess.CalledProcessError:
            print(f"skip {repo}: git log failed", file=sys.stderr)
            continue
        for c in commits:
            s, r = classify(c, ledger, a.cutoff)
            if s == "skip":
                continue
            totals["checked"] += 1
            totals[s] += 1
            tally_route(totals, r)
            row = sessions.setdefault(session_of(c["body"]) or "unknown-session", {"ok": 0, "violation": 0, "commits": []})
            row[s] += 1
            if s == "violation":
                totals["code_lines_violation"] += code_lines(c["files"])
                row["commits"].append({"repo": Path(repo).name, "sha": c["sha"][:9], "subject": c["body"].split("\n")[0][:90]})
    ratio, red = nogo_ratio(totals, a.max_nogo_ratio, a.min_sample)
    report = {"since": a.since, "cutoff": a.cutoff, "totals": totals, "nogo_ratio": ratio,
              "max_nogo_ratio": a.max_nogo_ratio, "ratio_red": red, "sessions": sessions}
    print(json.dumps(report, ensure_ascii=False, indent=2) if a.json else
          f"grunt-on-Go audit: {totals['checked']} Claude commits, {totals['violation']} violations, "
          f"No-Go ratio {ratio if ratio is not None else 'n/a'} (max {a.max_nogo_ratio}){' RED' if red else ''}")
    return 1 if totals["violation"] or red else 0


def self_test() -> int:
    claude = "x\n\nClaude-Session: https://claude.ai/code/session_01ABC"
    big = [("src/a.ts", 120, 5)]
    at = "2026-11-06T10:00:00+07:00"
    ids = {"20261106T100000-abcdefabcdef"}

    def v(body, files=big, ledger=ids, date=at):
        return classify({"sha": "abc1234ff", "date": date, "body": body, "files": files}, ledger)[0]

    cases = [
        (v(claude), "violation"),
        (v(claude + "\nDrafted-by: opencode-go 20261106T100000-abcdefabcdef"), "ok"),
        (v(claude + "\nDrafted-by: opencode-go 20261106T100000-000000000000"), "violation"),
        (v(claude + "\nDrafted-by: free-pool 20261106T100000-000000000000", big, None), "unverified"),
        (v("plain\n\nAgent: codex/gpt-5.5\nTask: D2"), "skip"),
        (v("plain\n\nAgent: claude/sonnet-5-5\nTask: D2"), "violation"),
        (v("plain\n\nAgent: claude/sonnet-5-5\nTask: D2\nNo-Go: money finalized invoice needs the lead"), "ok"),
        (v(claude + "\nNo-Go: money finalized invoice needs the lead"), "ok"),
        (v(claude + "\nNo-Go: laziness because reasons"), "violation"),
        (v(claude + "\nNo-Go: incident production checkout is returning 500"), "ok"),
        (v(claude + "\nNo-Go: incident short"), "violation"),
        (v(claude + "\nNo-Go: money short"), "violation"),
        (v(claude, [("src/a.ts", SMALL_LINES, 0)]), "ok"),
        (v(claude, [("docs/a.md", 400, 0)]), "ok"),
        (v("codex lane commit"), "skip"),
        (v(claude, big, ids, "2026-11-04T10:00:00+07:00"), "skip"),
        (v(claude, [("tools/x.py", 80, 0)]), "violation"),
    ]
    covered = apply_covers([
        {"sha": "abc1234ff", "date": at, "body": claude, "files": big},
        {"sha": "fff0000aa", "date": at, "body": claude + "\nDrafted-for: abc1234 opencode-go 20261106T100000-abcdefabcdef", "files": []},
    ])[0]
    cases.append((classify(covered, ids)[0], "ok"))
    log = "\x1eabc\x1f2026-11-06T10:00:00+07:00\x1fsubj\n\nClaude-Session: s\x1d\n5\t3\tsrc/a.ts\n-\t-\tbin.png\n"
    parsed = parse_log(log)
    cases.append((parsed[0]["files"], [("src/a.ts", 5, 3), ("bin.png", 0, 0)]))
    cases.append((nogo_ratio({"drafted": 7, "no_go": 3}, 0.30, 8), (0.3, False)))
    cases.append((nogo_ratio({"drafted": 6, "no_go": 4}, 0.30, 8), (0.4, True)))
    cases.append((nogo_ratio({"drafted": 2, "no_go": 3}, 0.30, 8), (None, False)))
    t = {"drafted": 0, "no_go": 0, "no_go_exempt": 0}
    for r in ("drafted by opencode-go x", "No-Go money y", "No-Go ux-aesthetic z"):
        tally_route(t, r)
    cases.append((t, {"drafted": 1, "no_go": 1, "no_go_exempt": 1}))
    import tempfile
    with tempfile.TemporaryDirectory() as td:
        base = Path(td) / "go-calls.jsonl"
        cases.append((settled_ids(base), None))
        (Path(td) / "go-calls.t1.jsonl").write_text('{"id": "s1", "state": "settled"}\n', encoding="utf-8")
        cases.append((settled_ids(base), {"s1"}))
    failed = [i for i, (got, want) in enumerate(cases) if got != want]
    if failed:
        print(f"SGPS_GO_TRAILER_SELF_TEST_FAIL cases {failed}")
        return 1
    print(f"SGPS_GO_TRAILER_SELF_TEST_PASS cases={len(cases)}")
    return 0


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check")
    c.add_argument("--repo", default=".")
    c.add_argument("--range")
    c.add_argument("--ledger", default=DEFAULT_LEDGER)
    c.add_argument("--cutoff", default=CUTOFF)
    c.add_argument("--code-paths")
    c.add_argument("--strict", action="store_true")
    au = sub.add_parser("audit")
    au.add_argument("--repo", dest="repo_list", action="append", required=True)
    au.add_argument("--ref", default="origin/main")
    au.add_argument("--since", required=True)
    au.add_argument("--cutoff", default=CUTOFF)
    au.add_argument("--ledger", default=DEFAULT_LEDGER)
    au.add_argument("--json", action="store_true")
    au.add_argument("--max-nogo-ratio", type=float, default=0.30)
    au.add_argument("--min-sample", type=int, default=8)
    sub.add_parser("self-test")
    a = p.parse_args(argv)
    return {"check": cmd_check, "audit": cmd_audit, "self-test": lambda _a: self_test()}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
