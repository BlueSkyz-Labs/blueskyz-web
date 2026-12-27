#!/usr/bin/env python3
"""Direct model-CLI guard (SGPS-DEC-2026-051 amendment, 2026-11-09). Portable, stdlib only, read-only.

Free-pool and Go models are called only through a project worker (key pool or isolated CLI config, per-attempt
timeout, ledger row, `Drafted-by` id). A bare `opencode run ...` has no account config and no timeout: measured
2026-11-09 it is treated as an anonymous client and hangs silently (45-100 s, no output), while the same call with
the worker's isolated opencode.json answers in 3-9 s.

  python3 tools/sgps_direct_cli_guard.py check [--project DIR]    exit 0 clean, 1 violations
  python3 tools/sgps_direct_cli_guard.py self-test

Scans executable files (scripts, tools, workflows, shell, JS, Python) for a direct model-CLI invocation. Markdown and
JSON are documentation. Workers carry the marker `sgps-direct-cli-allowed` on the line of the call (or the line above).
"""
from __future__ import annotations

import argparse, re, sys, tempfile
from pathlib import Path

CODE_SUFFIXES = {".py", ".js", ".mjs", ".cjs", ".ts", ".sh", ".bash", ".yml", ".yaml"}
SKIP_DIRS = {".git", "node_modules", ".sgps", "dist", "build", "coverage", ".venv", "__pycache__"}
MARKER = "sgps-direct-cli-allowed"
# `opencode run`, an `opencode` binary spawned with a "run" argument, or npx/bunx opencode-ai run.
PATTERNS = (
    re.compile(r"\bopencode(?:-ai)?(?:\.exe)?\s+run\b"),
    re.compile(r"""\b(?:spawn|spawnSync|execFile|execFileSync|exec|execSync|subprocess\.(?:run|Popen|call|check_output))\b[^\n]{0,80}\bopencode\b[^\n]{0,80}['"]run['"]"""),
    re.compile(r"""\b(?:npx|bunx|pnpm dlx)\s+(?:-y\s+)?opencode(?:-ai)?(?:@\S+)?\s+run\b"""),
)


def scan(project: Path) -> list[str]:
    hits: list[str] = []
    self_path = Path(__file__).resolve()
    for path in sorted(project.rglob("*")):
        if not path.is_file() or path.suffix not in CODE_SUFFIXES:
            continue
        if SKIP_DIRS.intersection(path.relative_to(project).parts) or path.resolve() == self_path:
            continue
        try:
            lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        except OSError:
            continue
        for i, line in enumerate(lines):
            if not any(p.search(line) for p in PATTERNS):
                continue
            if MARKER in line or (i > 0 and MARKER in lines[i - 1]):
                continue
            hits.append(f"{path.relative_to(project)}:{i + 1}: {line.strip()[:120]}")
    return hits


def cmd_check(args) -> int:
    hits = scan(Path(args.project).resolve())
    if hits:
        print("SGPS_DIRECT_CLI_FAIL: call free/Go models through the project worker, never `opencode run` directly")
        for h in hits:
            print(f"  {h}")
        return 1
    print("SGPS_DIRECT_CLI_PASS")
    return 0


def self_test() -> int:
    cases = [
        ("shell call", "run.sh", "opencode run -m opencode/x 'hi'\n", 1),
        ("npx call", "run.sh", "npx -y opencode-ai@1.19.5 run -m opencode/x hi\n", 1),
        ("node spawn", "w.mjs", "spawnSync('opencode', ['run', '-m', m, prompt]);\n", 1),
        ("python subprocess", "w.py", "subprocess.run(['opencode', 'run', '-m', m])\n", 1),
        ("worker with marker", "w.mjs", "// sgps-direct-cli-allowed\nspawnSync(bin, ['opencode', 'run', m]);\n", 0),
        ("docs are not code", "README.md", "opencode run --model opencode/x\n", 0),
        ("unrelated opencode text", "a.sh", "echo opencode runs fine\n", 0),
    ]
    bad = 0
    for name, fname, body, want in cases:
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / fname).write_text(body, encoding="utf-8")
            got = 1 if scan(Path(d)) else 0
        if got != want:
            print(f"FAIL {name}: want {want} got {got}")
            bad += 1
    if bad:
        return 1
    print(f"SGPS_DIRECT_CLI_SELF_TEST_PASS cases={len(cases)}")
    return 0


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check")
    c.add_argument("--project", default=".")
    sub.add_parser("self-test")
    a = p.parse_args(argv)
    return cmd_check(a) if a.cmd == "check" else self_test()


if __name__ == "__main__":
    sys.exit(main())
