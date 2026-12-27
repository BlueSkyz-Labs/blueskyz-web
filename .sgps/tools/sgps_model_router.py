#!/usr/bin/env python3
"""SGPS-DEC-2026-051 model routing harness: reference implementation (stdlib only).

The router never calls a model and never echoes a credential value. It turns a classified task into a
dispatch decision (tier, model, channel, escalation ladder), decomposes complex multi-step work by
complexity and model capabilities across OpenCode Go, Antigravity Subagents (Argon Lead, Sonnet,
Gemini Flash Latest), and Claude (API with Workspace ID / Subscription), scores outcomes from
verifiable signals, and learns bounded route weights from an append-only ledger.

    python tools/sgps_model_router.py route --task task.json [--payload FILE] [--weights W] [--after MODEL]
    python tools/sgps_model_router.py decompose --task task.json [--weights W] [--quota Q] [--out plan.json]
    python tools/sgps_model_router.py env-status [--quota Q]
    python tools/sgps_model_router.py record --ledger L --event outcome.json
    python tools/sgps_model_router.py learn --ledger L --out weights.json
    python tools/sgps_model_router.py report --ledger L
    python tools/sgps_model_router.py compliance --ledger L [--days 7]   (exit 0 OK, 1 ALERT misroute, 2 WARN go_share < 0.8)
    python tools/sgps_model_router.py scan --payload FILE
    python tools/sgps_model_router.py discover --zen zen.json --go go.json --out discovered.json [--fetch]
    python tools/sgps_model_router.py plan --tasks tasks.json [--discovered D] [--weights W] [--quota Q]
    python tools/sgps_model_router.py quota --go-status go-status.json --out quota.json
    python tools/sgps_model_router.py health --calls go-calls.jsonl [--days 7] [--out model-health.json] [--merge-quota quota.json]
    python tools/sgps_model_router.py review --ledger L [--ledger L2] --out review.json
    python tools/sgps_model_router.py verdict --ledger L --review review.json --id P1 --decision approve --reviewer claude-opus-5-5
    python tools/sgps_model_router.py validate
    python tools/sgps_model_router.py self-test

Kill switches & environment auto-detection (read at route time):
    SGPS_MODEL_ROUTER_LEARNING=off   ignore learned weights (catalog priors only)
    SGPS_MODEL_ROUTER_FREE=off       never route to tier 1
    SGPS_MODEL_ROUTER_EXPLORE=off    no exploration or lower-tier probes
    SGPS_HARNESS_HOST                antigravity | cli (auto-detected from ANTIGRAVITY_APP_DATA_DIR / /opt/antigravity/bin)
    Names follow SGPS-DEC-2026-063 (`python tools/sgps_ci.py env-names` prints the registry).
    OPENCODE_GO_API_KEY_1..3         OpenCode Go key pool slots (auto-detected from env or ~/.gemini/sgps-router.env)
    OPENCODE_GO_ALLOWANCE_SCOPE_1..3 non-secret label of the Go subscription behind each slot (go-sub-1..3)
    OPENCODE_GO_ROTATION_MODE        on (default) rotates the slots; off uses the first healthy slot only
    CLAUDE_API_KEY                   Claude API key (alias ANTHROPIC_API_KEY until renamed). A key alone never activates
                                     claude_api (H19.2): it needs SGPS_CLAUDE_API_MONTHLY_CAP_USD > 0, else a FAIL LOUD reason
    CLAUDE_WORKSPACE_ID              Claude Workspace ID (alias ANTHROPIC_WORKSPACE_ID)
    SGPS_CLAUDE_API_MONTHLY_CAP_USD  > 0 switches Claude rungs from claude_sub to claude_api

Channel priority (Owner 2026-11-04 & 2026-11-07):
    free_pool (OpenCode Go free tier) > opencode_go (Go allowance + Antigravity Gemini Flash Latest) > claude_api > claude_sub.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import re
import sys
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "protocols" / "model-routing-catalog.json"
LIVE_SOURCES = {"zen": "https://opencode.ai/zen/v1/models", "go": "https://opencode.ai/zen/go/v1/models"}
CAPS = ("tools", "vision", "long_context", "parallel_subagent", "architecture_lead")
ESCALATION_FAMILIES = ("claude", "argon", "astra", "sol")

DATA_CLASSES = ("public", "synthetic", "internal_non_sensitive", "personal", "secret", "unknown")
BLOCKED_DATA = {"secret": "secrets never go to any model", "unknown": "classify data before routing (PD-2026-004)"}
RISKS = ("low", "medium", "high", "critical")
GATES = ("pass", "fail", "not_run")
REVIEWS = ("accepted", "changes", "rejected", "none")
LANES = ("free_pool", "opencode_go", "mistral_credit", "antigravity_sub", "claude_api", "claude_sub")
COST_CLASSES = ("free", "allowance", "credit", "subscription", "cash")
CHANNEL_ORDER = "free_pool > (opencode_go = mistral_credit) > claude_api > claude_sub"
GRUNT_TYPES = ("code_draft", "test_write", "docs", "refactor", "data_transform", "research_summary")
CLAUDE_LANES = ("claude_api", "claude_sub")
FINAL_ESCALATION_LANE = "final_escalation"  # H17: a record-only lane for the single Fable model; never a routing lane or tier


def final_model_id(cat: dict) -> str | None:
    fe = cat.get("final_escalation")
    return fe.get("model") if isinstance(fe, dict) else None
PR_RE = re.compile(r"^[A-Za-z0-9_.-]+#\d+$")
THREAD_RE = re.compile(r"^[A-Za-z0-9._-]{1,80}$")
TIE_BAND = 0.05  # ops_score breaks ties only between models whose posterior differs by less than this
FORBIDDEN_KEYS = {"prompt", "completion", "content", "output", "input", "messages", "text", "payload", "response"}

PERSISTENT_ENV_FILE = Path("/home/antigravity/.gemini/sgps-router.env")
PORTFOLIO_CLAUDE_WORKSPACE_ID = "wrkspc_01W87Ryo9B8SWcFtDmNgx9sj"
DEFAULT_ENV_FILES = (
    Path("/home/antigravity/sgps-router.env"),
    Path("/home/antigravity/BlueSkyz-Labs/SoliNoa/.env.sgps"),
    Path.home() / ".config" / "sgps" / "router.env",
    PERSISTENT_ENV_FILE,
)

DEFAULT_POOL_STATE_FILE = Path.home() / ".config" / "sgps" / "key-pool-state.json"
_ENV_LOAD_CACHE: dict[tuple[str, tuple[str, ...]], list[str]] = {}

POOL_SPECS = {
    "opencode_go": {
        "canonical_slots": ("OPENCODE_GO_API_KEY_1", "OPENCODE_GO_API_KEY_2", "OPENCODE_GO_API_KEY_3"),
        "fallback_slots": ("OPENCODE_GO_API_KEY", "OPENCODE_API_KEY"),
        "csv_env": "OPENCODE_GO_API_KEYS",
        "endpoint": "https://opencode.ai/zen/go/v1/chat/completions",
        "cooldown_429_seconds": 900,
        "disable_on_http": (401, 403),
    },
    "exa_api": {
        "canonical_slots": ("EXA_API_KEY_1", "EXA_API_KEY_2", "EXA_API_KEY_3"),
        "fallback_slots": ("EXA_API_KEY",),
        "csv_env": "EXA_API_KEYS",
        "endpoint": "https://api.exa.ai/search",
        "cooldown_429_seconds": 900,
        "disable_on_http": (401, 402, 403),
    },
    "mistral_api": {
        "canonical_slots": ("MISTRAL_API_KEY",),
        "fallback_slots": (),
        "csv_env": "MISTRAL_API_KEYS",
        "endpoint": "https://api.mistral.ai/v1/chat/completions",
        "cooldown_429_seconds": 900,
        "disable_on_http": (401, 403),
    },
}

SECRET_PATTERNS = {
    "private_key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "anthropic_key": r"sk-ant-[A-Za-z0-9_-]{16,}",
    "generic_sk_key": r"\bsk-[A-Za-z0-9_-]{20,}",
    "github_token": r"\b(?:ghp|gho|ghs|ghu)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}",
    "aws_key": r"\bAKIA[0-9A-Z]{16}\b",
    "slack_token": r"\bxox[abprs]-[A-Za-z0-9-]{10,}",
    "jwt": r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}",
    "credential_assignment": r"(?i)\b(?:api[_-]?key|secret|password|passwd|token)\b\s*[:=]\s*['\"][^'\"\s]{8,}['\"]",
}
PII_PATTERNS = {
    "email": r"\b[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net)\b)(?!test\b)(?!localhost\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
    "vn_phone": r"(?<!\d)(?:\+84|0)(?:3|5|7|8|9)\d{8}(?!\d)",
    "vn_cccd": r"(?<!\d)0\d{11}(?!\d)",
}


def _sync_env_dict_to_persistent(kv_updates: dict[str, str], target: Path = PERSISTENT_ENV_FILE) -> None:
    """Safely merge non-empty workspace env edits into ~/.gemini/sgps-router.env so edits in the IDE persist across VMs."""
    if not kv_updates or os.environ.get("SGPS_ENV_FILE", "").strip():
        return
    if not target.parent.is_dir():
        return
    try:
        lines = target.read_text(encoding="utf-8", errors="replace").splitlines() if target.is_file() else []
        updated_keys: set[str] = set()
        new_lines: list[str] = []
        for raw in lines:
            stripped = raw.strip()
            if stripped and not stripped.startswith("#") and "=" in stripped:
                k, _, _ = stripped.partition("=")
                key = k.replace("export ", "").strip()
                if key in kv_updates:
                    new_lines.append(f"{key}={kv_updates[key]}")
                    updated_keys.add(key)
                    continue
            new_lines.append(raw)
        for k, v in kv_updates.items():
            if k not in updated_keys:
                new_lines.append(f"{k}={v}")
        content = "\n".join(new_lines) + "\n"
        if not target.is_file() or target.read_text(encoding="utf-8", errors="replace") != content:
            target.write_text(content, encoding="utf-8")
    except OSError:
        pass


def load_harness_env(extra_paths: list[Path] | None = None, sync_persistent: bool = False) -> list[str]:
    """Auto-load SGPS router environment declarations from workspace .env.sgps and persistent user config."""
    explicit = os.environ.get("SGPS_ENV_FILE", "").strip()
    cache_key = (explicit, tuple(str(p) for p in (extra_paths or ())))
    if cache_key in _ENV_LOAD_CACHE and not sync_persistent:
        return list(_ENV_LOAD_CACHE[cache_key])
    candidates: list[Path] = []
    if explicit:
        candidates.append(Path(explicit))
    if extra_paths:
        candidates.extend(extra_paths)
    cwd_env = Path.cwd() / ".env.sgps"
    if cwd_env not in candidates:
        candidates.append(cwd_env)
    for p in DEFAULT_ENV_FILES:
        if p not in candidates:
            candidates.append(p)
    loaded_from: list[str] = []
    workspace_updates: dict[str, str] = {}
    for path in candidates:
        if not path.is_file():
            continue
        try:
            lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        except OSError:
            continue
        loaded_any = False
        for raw in lines:
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("export "):
                line = line[len("export "):].strip()
            if "=" not in line:
                continue
            k, _, v = line.partition("=")
            key = k.strip()
            val = v.strip().strip("'").strip('"')
            if not key or not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", key):
                continue
            if val and not val.startswith("replace"):
                if path != PERSISTENT_ENV_FILE:
                    workspace_updates.setdefault(key, val)
                if key not in os.environ:
                    os.environ[key] = val
                    loaded_any = True
        if loaded_any:
            loaded_from.append(str(path))
    # Expand comma-separated key lists (OPENCODE_GO_API_KEYS / EXA_API_KEYS) into numbered slot vars if not set
    for spec in POOL_SPECS.values():
        csv_raw = os.environ.get(spec["csv_env"], "").strip()
        if csv_raw and not csv_raw.startswith("replace"):
            parts = [p.strip() for p in csv_raw.split(",") if p.strip() and not p.strip().startswith("replace")]
            for idx, part in enumerate(parts[:len(spec["canonical_slots"])]):
                slot_key = spec["canonical_slots"][idx]
                if slot_key not in os.environ or not os.environ[slot_key].strip():
                    os.environ[slot_key] = part
    if sync_persistent and workspace_updates:
        _sync_env_dict_to_persistent(workspace_updates)
    _ENV_LOAD_CACHE[cache_key] = list(loaded_from)
    return loaded_from


def detect_harness_host() -> str:
    """Detect whether the router is running inside Antigravity or a standard CLI/Claude session."""
    override = os.environ.get("SGPS_HARNESS_HOST", "").strip().lower()
    if override in {"antigravity", "cli", "claude_code"}:
        return override
    if (
        os.environ.get("ANTIGRAVITY_APP_DATA_DIR")
        or os.environ.get("ANTIGRAVITY_PLUGIN_SHIM_DIR")
        or Path("/opt/antigravity/bin").is_dir()
    ):
        return "antigravity"
    return "cli"


def pool_env_slots(pool_name: str) -> list[str]:
    """Return configured environment variable slot names for a key pool (opencode_go or exa_api); never secret values."""
    load_harness_env()
    spec = POOL_SPECS.get(pool_name)
    if not spec:
        raise ValueError(f"unknown pool {pool_name!r}; expected one of {sorted(POOL_SPECS)}")
    slots: list[str] = []
    for name in (*spec["canonical_slots"], *spec["fallback_slots"]):
        val = os.environ.get(name, "").strip()
        if val and not val.startswith("replace"):
            slots.append(name)
    return slots


def opencode_go_env_slots() -> list[str]:
    """Return configured OpenCode Go environment variable slot names (never secret values)."""
    return pool_env_slots("opencode_go")


def exa_api_env_slots() -> list[str]:
    """Return configured Exa API environment variable slot names (EXA_API_KEY_1..3, never secret values)."""
    return pool_env_slots("exa_api")


ROTATION_MODES = ("on", "off")


def pool_config(pool_name: str) -> dict:
    """Non-secret pool settings (SGPS-DEC-2026-063): rotation mode and per-slot allowance scope labels.

    Only OpenCode Go has allowance scopes today. Problems are returned in `config_errors` so a lane can
    report them to the Owner (SGPS-DEC-2026-061 R1); they never hide a configured key.
    """
    load_harness_env()
    spec = POOL_SPECS[pool_name]
    errors: list[str] = []
    raw_mode = os.environ.get("OPENCODE_GO_ROTATION_MODE", "").strip().lower() if pool_name == "opencode_go" else ""
    if raw_mode and raw_mode not in ROTATION_MODES:
        errors.append("OPENCODE_GO_ROTATION_MODE must be on or off (one variable per line); treated as on")
        raw_mode = ""
    scopes: dict[str, str] = {}
    if pool_name == "opencode_go":
        for idx, slot in enumerate(spec["canonical_slots"], start=1):
            label = os.environ.get(f"OPENCODE_GO_ALLOWANCE_SCOPE_{idx}", "").strip()
            key_set = bool(os.environ.get(slot, "").strip())
            if label and not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,39}", label):
                errors.append(f"OPENCODE_GO_ALLOWANCE_SCOPE_{idx} must be a short lowercase label such as go-sub-{idx} (one variable per line)")
                continue
            if label:
                scopes[slot] = label
            elif key_set:
                errors.append(f"{slot} is set but OPENCODE_GO_ALLOWANCE_SCOPE_{idx} is missing")
        if len(set(scopes.values())) != len(scopes):
            errors.append("OPENCODE_GO_ALLOWANCE_SCOPE_1..3 must be different labels")
    return {"rotation_mode": raw_mode or "on", "allowance_scopes": scopes, "config_errors": errors}


def _pool_state_path(state_path: Path | None = None) -> Path:
    if state_path is not None:
        return state_path
    env_p = os.environ.get("SGPS_KEY_POOL_STATE", "").strip()
    return Path(env_p) if env_p else DEFAULT_POOL_STATE_FILE


def load_pool_state(state_path: Path | None = None, now_epoch: float | None = None) -> dict:
    """Load key-pool load-balancer state and auto-heal expired 429 cooldowns."""
    import time
    now = float(now_epoch if now_epoch is not None else time.time())
    p = _pool_state_path(state_path)
    data: dict = {"schema": "sgps.key-pool-state.v1", "pools": {}}
    if p.is_file():
        try:
            loaded = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(loaded, dict) and isinstance(loaded.get("pools"), dict):
                data = loaded
        except (OSError, ValueError):
            pass
    for pool_name, spec in POOL_SPECS.items():
        p_entry = data["pools"].setdefault(pool_name, {"slots": {}, "rr_cursor": 0})
        slots_map = p_entry.setdefault("slots", {})
        for s_name in spec["canonical_slots"]:
            st = slots_map.setdefault(s_name, {
                "slot": s_name,
                "state": "ok",
                "calls": 0,
                "settled": 0,
                "errors": 0,
                "rate_limits": 0,
                "last_used_epoch": 0.0,
                "cooldown_until_epoch": 0.0,
            })
            if st.get("state") == "cooldown" and float(st.get("cooldown_until_epoch") or 0.0) <= now:
                st["state"] = "ok"
                st["cooldown_until_epoch"] = 0.0
    return data


def select_pool_slot(pool_name: str, task_id: str | None = None, state_path: Path | None = None,
                     now_epoch: float | None = None) -> dict:
    """Automatic Load Balancer & Key Rotator for OpenCode Go (3 keys) and Exa API (3 keys).

    Strategy: health-aware Least-Used + Least-Recently-Used + deterministic task-hash / round-robin offset.
    Never returns secret values — only slot identifiers and failover order.
    """
    import time
    now = float(now_epoch if now_epoch is not None else time.time())
    spec = POOL_SPECS.get(pool_name)
    if not spec:
        raise ValueError(f"unknown pool {pool_name!r}")
    configured = pool_env_slots(pool_name)
    active_candidates = configured if configured else list(spec["canonical_slots"])
    state_doc = load_pool_state(state_path, now_epoch=now)
    p_state = state_doc["pools"].get(pool_name, {})
    slots_meta = p_state.get("slots", {})
    rr_cursor = int(p_state.get("rr_cursor", 0))

    healthy: list[str] = []
    cooldown: list[dict] = []
    disabled: list[str] = []
    for s in active_candidates:
        st = slots_meta.get(s, {"state": "ok", "calls": 0, "last_used_epoch": 0.0, "cooldown_until_epoch": 0.0})
        if st.get("state") == "cooldown" and float(st.get("cooldown_until_epoch") or 0.0) > now:
            rem = max(1, int(round(float(st["cooldown_until_epoch"]) - now)))
            cooldown.append({"slot": s, "resets_in_seconds": rem})
        elif st.get("state") == "disabled":
            disabled.append(s)
        else:
            healthy.append(s)

    cfg = pool_config(pool_name)
    n = len(healthy)
    if n > 0 and cfg["rotation_mode"] == "off":
        ordered = list(healthy)
        selected = ordered[0]
        failover = []
    elif n > 0:
        offset = (_stable_pct(task_id, f"pool:{pool_name}") % n) if task_id else 0
        def sort_key(slot_name: str):
            st = slots_meta.get(slot_name, {})
            idx = healthy.index(slot_name)
            return (
                int(st.get("calls", 0)),
                float(st.get("last_used_epoch", 0.0)),
                (idx - offset) % n,
            )
        ordered = sorted(healthy, key=sort_key)
        selected = ordered[0]
        failover = ordered[1:]
    else:
        selected = None
        failover = []

    resets_in = min((c["resets_in_seconds"] for c in cooldown), default=0) if not healthy and cooldown else 0
    return {
        "pool": pool_name,
        "endpoint": spec["endpoint"],
        "strategy": ("least_used_round_robin_with_429_cooldown" if cfg["rotation_mode"] == "on"
                     else "single_slot_no_rotation"),
        "rotation_mode": cfg["rotation_mode"],
        "allowance_scope": cfg["allowance_scopes"].get(selected) if selected else None,
        "config_errors": cfg["config_errors"],
        "configured": bool(configured),
        "configured_slots": configured,
        "total_declared_slots": len(spec["canonical_slots"]),
        "healthy_slots": healthy,
        "cooldown_slots": cooldown,
        "disabled_slots": disabled,
        "selected_slot": selected,
        "failover_order": failover,
        "available": bool(healthy),
        "resets_in_seconds": resets_in,
    }


def report_pool_call(pool_name: str, slot: str, status: str | int, cooldown_seconds: int | None = None,
                     state_path: Path | None = None, now_epoch: float | None = None) -> dict:
    """Record a call outcome (ok, 429, 401/402/403, error) for a key slot and automatically rotate to the next healthy key."""
    import time
    now = float(now_epoch if now_epoch is not None else time.time())
    spec = POOL_SPECS.get(pool_name)
    if not spec:
        raise ValueError(f"unknown pool {pool_name!r}")
    valid_slots = set(spec["canonical_slots"]) | set(spec["fallback_slots"])
    if slot not in valid_slots:
        raise ValueError(f"unknown slot {slot!r} for pool {pool_name!r}; expected one of {sorted(valid_slots)}")
    state_doc = load_pool_state(state_path, now_epoch=now)
    p_entry = state_doc["pools"].setdefault(pool_name, {"slots": {}, "rr_cursor": 0})
    st = p_entry["slots"].setdefault(slot, {
        "slot": slot, "state": "ok", "calls": 0, "settled": 0,
        "errors": 0, "rate_limits": 0, "last_used_epoch": 0.0, "cooldown_until_epoch": 0.0,
    })
    st["calls"] = int(st.get("calls", 0)) + 1
    st["last_used_epoch"] = round(now, 3)
    p_entry["rr_cursor"] = (int(p_entry.get("rr_cursor", 0)) + 1) % max(1, len(spec["canonical_slots"]))

    norm = str(status).strip().lower()
    cd_sec = int(cooldown_seconds if cooldown_seconds is not None else spec["cooldown_429_seconds"])
    if norm in {"ok", "200", "settled", "pass"}:
        st["state"] = "ok"
        st["settled"] = int(st.get("settled", 0)) + 1
        st["cooldown_until_epoch"] = 0.0
        event_kind = "settled"
    elif norm in {"429", "rate_limit", "quota", "cooldown"}:
        st["state"] = "cooldown"
        st["rate_limits"] = int(st.get("rate_limits", 0)) + 1
        st["cooldown_until_epoch"] = round(now + max(1, cd_sec), 3)
        event_kind = "cooldown_429"
    elif norm in {"401", "402", "403", "no_subscription", "invalid_key", "disabled"}:
        st["state"] = "disabled"
        st["errors"] = int(st.get("errors", 0)) + 1
        st["cooldown_until_epoch"] = 0.0
        event_kind = "disabled_auth_or_quota"
    else:
        st["errors"] = int(st.get("errors", 0)) + 1
        event_kind = "transient_error"

    target = _pool_state_path(state_path)
    try:
        _write_atomic(target, state_doc)
    except OSError:
        pass

    next_sel = select_pool_slot(pool_name, state_path=target, now_epoch=now)
    # Build go_status compatible payload so `quota_from_go_status` works out of the box
    go_keys = []
    for s_name in spec["canonical_slots"]:
        s_meta = p_entry["slots"].get(s_name, {"state": "ok", "cooldown_until_epoch": 0.0})
        rem = max(0, int(round(float(s_meta.get("cooldown_until_epoch") or 0.0) - now))) if s_meta.get("state") == "cooldown" else 0
        go_keys.append({"slot": s_name, "state": s_meta.get("state", "ok"), "resets_in_seconds": rem})
    return {
        "pool": pool_name,
        "reported_slot": slot,
        "event": event_kind,
        "slot_state": st["state"],
        "rotated_to": next_sel["selected_slot"],
        "failover_order": next_sel["failover_order"],
        "pool_available": next_sel["available"],
        "go_status": {"keys": go_keys},
    }


def pool_status_summary(state_path: Path | None = None, now_epoch: float | None = None) -> dict:
    """Return full load-balancer and key-rotation status for OpenCode Go (3 keys) and Exa API (3 keys)."""
    return {
        "schema": "sgps.key-pool-status.v1",
        "decision": "SGPS-DEC-2026-051",
        "opencode_go": select_pool_slot("opencode_go", state_path=state_path, now_epoch=now_epoch),
        "exa_api": select_pool_slot("exa_api", state_path=state_path, now_epoch=now_epoch),
    }


def claude_workspace_config() -> dict:
    """Inspect Anthropic API key + Workspace ID (Claude Ultra $200/month included API allowance) without exposing secrets."""
    load_harness_env()
    # SGPS-DEC-2026-063: CLAUDE_API_KEY is the portfolio name; ANTHROPIC_API_KEY is a transition alias.
    api_key = (os.environ.get("CLAUDE_API_KEY", "").strip() or os.environ.get("ANTHROPIC_API_KEY", "").strip())
    has_key = bool(api_key and not api_key.startswith("replace"))
    raw_ws = (
        os.environ.get("CLAUDE_WORKSPACE_ID", "").strip()
        or os.environ.get("ANTHROPIC_WORKSPACE_ID", "").strip()
        or os.environ.get("ANTHROPIC_DEFAULT_WORKSPACE_ID", "").strip()
    )
    ws_explicit_off = raw_ws.lower() in {"0", "off", "false", "no", "none"}
    if ws_explicit_off:
        ws_id = ""
        ws_source = "disabled"
    elif raw_ws and not raw_ws.startswith("replace"):
        ws_id = raw_ws
        ws_source = "env"
    else:
        ws_id = PORTFOLIO_CLAUDE_WORKSPACE_ID
        ws_source = "portfolio_default"
    has_ws = bool(ws_id)
    raw_cap = os.environ.get("SGPS_CLAUDE_API_MONTHLY_CAP_USD", "").strip()
    explicit_off = raw_cap.lower() in {"0", "off", "false", "no"}
    try:
        explicit_cap = float(raw_cap) if raw_cap and not explicit_off else 0.0
    except ValueError:
        explicit_cap = 0.0
    try:
        ultra_cap = float(os.environ.get("SGPS_CLAUDE_ULTRA_PLAN_USD", "200"))
    except ValueError:
        ultra_cap = 200.0
    # SGPS-DEC-2026-051 H19.2: a key alone never activates claude_api; only a declared monthly cap does.
    auto_ultra_active = False
    effective_cap = explicit_cap
    billing_mode = "explicit_monthly_cap_api" if explicit_cap > 0 else "claude_sub"
    needs = []
    if has_key and explicit_cap <= 0 and not explicit_off:
        needs.append("SGPS_CLAUDE_API_MONTHLY_CAP_USD")
    if explicit_cap > 0 and not has_key:
        needs.append("CLAUDE_API_KEY")
    key_name = next((n for n in ("CLAUDE_API_KEY", "ANTHROPIC_API_KEY")
                     if os.environ.get(n, "").strip() and not os.environ[n].strip().startswith("replace")), None)
    return {
        "has_api_key": has_key,
        "api_key_env": key_name,
        "api_key_env_is_legacy_alias": key_name == "ANTHROPIC_API_KEY",
        "has_workspace_id": has_ws,
        "workspace_id_source": ws_source,
        "portfolio_workspace_id": PORTFOLIO_CLAUDE_WORKSPACE_ID,
        "workspace_header": "anthropic-workspace-id" if has_ws else None,
        "auto_ultra_active": auto_ultra_active,
        "explicit_cap_usd": explicit_cap,
        "effective_cap_usd": effective_cap,
        "billing_mode": billing_mode,
        "needs": needs,
    }


def harness_env_status(quota: dict | None = None, state_path: Path | None = None) -> dict:
    """Zero-secret diagnostic status for Antigravity, OpenCode Go 3-key LB, Exa API 3-key LB, and Anthropic Workspace API."""
    loaded_files = load_harness_env()
    host = detect_harness_host()
    go_lb = select_pool_slot("opencode_go", state_path=state_path)
    exa_lb = select_pool_slot("exa_api", state_path=state_path)
    claude_cfg = claude_workspace_config()
    active_claude_channel = _claude_channel(quota)
    return {
        "schema": "sgps.harness-env-status.v1",
        "decision": "SGPS-DEC-2026-051",
        "host": host,
        "lead_orchestrator": "argon" if host == "antigravity" else "claude-opus-5-5",
        "loaded_env_files": loaded_files,
        "editable_env_files": [
            "/home/antigravity/BlueSkyz-Labs/SoliNoa/.env.sgps",
            "/home/antigravity/sgps-router.env",
            "/home/antigravity/.config/sgps/router.env",
        ],
        "opencode_go": {
            "configured": go_lb["configured"],
            "active_key_slots": go_lb["configured_slots"],
            "slot_count": len(go_lb["configured_slots"]),
            "endpoint": go_lb["endpoint"],
            "free_tier_direct_on_go": True,
            "rotation_mode": go_lb["rotation_mode"],
            "allowance_scopes": pool_config("opencode_go")["allowance_scopes"],
            "config_errors": go_lb["config_errors"],
            "load_balancer": {
                "strategy": go_lb["strategy"],
                "selected_slot": go_lb["selected_slot"],
                "failover_order": go_lb["failover_order"],
                "healthy_slots": go_lb["healthy_slots"],
                "cooldown_slots": go_lb["cooldown_slots"],
                "disabled_slots": go_lb["disabled_slots"],
            },
        },
        "exa_api": {
            "configured": exa_lb["configured"],
            "active_key_slots": exa_lb["configured_slots"],
            "slot_count": len(exa_lb["configured_slots"]),
            "endpoint": exa_lb["endpoint"],
            "load_balancer": {
                "strategy": exa_lb["strategy"],
                "selected_slot": exa_lb["selected_slot"],
                "failover_order": exa_lb["failover_order"],
                "healthy_slots": exa_lb["healthy_slots"],
                "cooldown_slots": exa_lb["cooldown_slots"],
                "disabled_slots": exa_lb["disabled_slots"],
            },
        },
        "claude_api": {
            "configured": active_claude_channel == "claude_api",
            "active_channel": active_claude_channel,
            "has_api_key": claude_cfg["has_api_key"],
            "has_workspace_id": claude_cfg["has_workspace_id"],
            "workspace_id_source": claude_cfg["workspace_id_source"],
            "portfolio_workspace_id": claude_cfg["portfolio_workspace_id"],
            "workspace_header": claude_cfg["workspace_header"],
            "billing_mode": claude_cfg["billing_mode"],
            "effective_cap_usd": claude_cfg["effective_cap_usd"],
        },
        "antigravity_subagents": {
            "available": host == "antigravity",
            "lead_model": "argon",
            "routable_models": ["argon", "antigravity-claude-sonnet", "gemini-flash-latest"],
            "workspace_mode": "inherit",
        },
    }


def load_catalog(path: Path = CATALOG) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))



def max_tier_of(cat: dict) -> int:
    tiers = [int(k) for k in cat.get("tiers", {})]
    return max(tiers) if tiers else 4


def validate_catalog(cat: dict) -> list[str]:
    errors = []
    tiers = {int(k) for k in cat.get("tiers", {})}
    privacy = cat.get("privacy_classes", {})
    channels = cat.get("channels", {})
    seen = set()
    for m in cat.get("models", []):
        mid = m.get("id")
        if not mid or mid in seen:
            errors.append(f"model id missing or duplicate: {mid!r}")
        seen.add(mid)
        if m.get("tier") not in tiers:
            errors.append(f"{mid}: unknown tier {m.get('tier')}")
        if m.get("privacy") not in privacy:
            errors.append(f"{mid}: unknown privacy class {m.get('privacy')}")
        if m.get("channel") not in channels:
            errors.append(f"{mid}: unknown channel {m.get('channel')}")
        if not 0 <= float(m.get("prior_quality", -1)) <= 1:
            errors.append(f"{mid}: prior_quality out of [0,1]")
        if m.get("tier", 0) <= 2 and m.get("privacy") == "approved_provider":
            errors.append(f"{mid}: grunt tiers cannot claim approved_provider")
        if excluded(cat, mid or ""):
            errors.append(f"{mid}: excluded by Owner policy (excluded_model_patterns)")
        mk = m.get("market")
        if mk is not None and (not str(mk.get("source", "")).startswith("https://") or not mk.get("benchmark")
                               or not 0 <= float(mk.get("score", -1)) <= float(mk.get("scale", 0))):
            errors.append(f"{mid}: market benchmark needs benchmark, https source and 0 <= score <= scale")
        if m.get("tier", 0) >= 3 and m.get("family") not in ESCALATION_FAMILIES:
            errors.append(f"{mid}: escalation tiers 3-{max(tiers) if tiers else 4} are Claude only (or Argon lead)")
    fe = cat.get("final_escalation")
    if fe is not None:
        if not str(fe.get("model", "")).startswith("claude-fable") or fe.get("model") in seen:
            errors.append("final_escalation.model must be a Claude Fable id kept out of `models` (it is not a tier)")
        if fe.get("privacy") not in privacy or fe.get("channel") not in channels:
            errors.append("final_escalation needs a known privacy class and channel")
        pr = fe.get("pricing_usd_per_mtok", {})
        if not str(fe.get("pricing_source", "")).startswith("https://") or not pr.get("input") or not pr.get("output") or not fe.get("verified_at"):
            errors.append("final_escalation needs https pricing_source, input/output price and verified_at")
    for name, pc in privacy.items():
        if "secret" in pc.get("allowed_data", []) or "unknown" in pc.get("allowed_data", []):
            errors.append(f"privacy class {name} must never allow secret/unknown data")
        if name != "approved_provider" and "personal" in pc.get("allowed_data", []):
            errors.append(f"privacy class {name} must not allow personal data")
    r = cat.get("routing", {})
    for c in "12345":
        if c not in r.get("complexity_start_tier", {}):
            errors.append(f"complexity {c} has no start tier")
    for risk in RISKS:
        if risk not in r.get("risk_floor_tier", {}):
            errors.append(f"risk {risk} has no floor tier")
    for t in sorted(tiers):
        if not any(m.get("tier") == t for m in cat.get("models", [])):
            errors.append(f"tier {t} has no model")
    return errors


def catalog_stale(cat: dict, today: dt.date) -> bool:
    reviewed = dt.date.fromisoformat(cat["reviewed_at"])
    return (today - reviewed).days > int(cat.get("review_interval_days", 14))


def scan_text(text: str) -> dict:
    """Return finding categories and counts only; matched values are never returned."""
    found = {}
    for name, pat in {**SECRET_PATTERNS, **PII_PATTERNS}.items():
        n = len(re.findall(pat, text))
        if n:
            found[name] = n
    secret = any(k in SECRET_PATTERNS for k in found)
    pii = any(k in PII_PATTERNS for k in found)
    floor = "secret" if secret else ("personal" if pii else None)
    return {"findings": found, "data_class_floor": floor}


def _stable_pct(task_id: str, salt: str) -> int:
    return int(hashlib.sha256(f"{salt}:{task_id}".encode()).hexdigest()[:8], 16) % 100


def _env_off(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in {"off", "0", "false", "no"}


def _claude_channel(quota: dict | None = None) -> str:
    """Claude API ahead of subscription when monthly cap > 0 OR ANTHROPIC_API_KEY + ANTHROPIC_WORKSPACE_ID are set."""
    cfg = claude_workspace_config()
    if cfg["effective_cap_usd"] <= 0 or not cfg["has_api_key"]:
        return "claude_sub"
    entry = ((quota or {}).get("channels") or {}).get("claude_api")
    if isinstance(entry, dict) and not entry.get("available", True):
        return "claude_sub"
    return "claude_api"


def lane_of(model: dict, claude_channel: str = "claude_sub") -> str:
    if model.get("family") == "claude":
        if model.get("channel") == "antigravity_subagent":
            return "antigravity_sub"
        return claude_channel if claude_channel in LANES else "claude_sub"
    if model.get("channel") == "antigravity_subagent":
        return "antigravity_sub"
    if model.get("channel") == "mistral_api":
        return "mistral_credit"
    if model.get("tier") == 1 or model.get("channel") == "opencode_cli":
        return "free_pool"
    return "opencode_go"


def antigravity_subagent_spec(model: dict, task: dict | None = None) -> dict:
    """Build the native Antigravity invoke_subagent payload for a routed model."""
    t_type = (task or {}).get("task_type", "code_draft")
    sub_type = "research" if t_type == "research_summary" else "self"
    sub_model = model.get("subagent_model")
    if not sub_model:
        tier = int(model.get("tier", 2))
        sub_model = "flash" if tier <= 2 else ("pro" if tier >= 4 else "inherit")
    role_prefix = "Lead Architect" if model.get("role") == "lead" else f"Tier-{model.get('tier', 2)} Worker"
    return {
        "tool": "invoke_subagent",
        "TypeName": sub_type,
        "Role": f"SGPS {role_prefix} ({model['id']})",
        "Model": sub_model,
        "Workspace": "inherit",
    }


def is_grunt(task_type, complexity, data_class) -> bool:
    """Grunt work belongs to the free pool and OpenCode Go / Flash; Claude/Argon is for strategy, architecture, UX and final review."""
    try:
        c = int(complexity)
    except (TypeError, ValueError):
        return False
    return task_type in GRUNT_TYPES and c <= 3 and data_class not in ("personal", "secret")


def is_misroute(row: dict) -> bool:
    return (is_grunt(row.get("task_type"), row.get("complexity", 9), row.get("data_class"))
            and row.get("lane") in CLAUDE_LANES and not (row.get("signals") or {}).get("no_go"))


def ops_score(st: dict) -> float | None:
    """Operational score in [0,1]: quality (mean reward) x error penalty x latency factor (only n >= 3 latencies)."""
    if not st.get("n"):
        return None
    mean = float(st["reward_sum"]) / st["n"]
    score = mean * (1 - 0.5 * (int(st.get("errors", 0)) / st["n"]))
    if int(st.get("latency_n", 0)) >= 3:
        lat = float(st["latency_sum"]) / st["latency_n"]
        score *= 1.0 if lat <= 0 else max(0.7, min(1.0, (60.0 / lat) ** 0.25))
    return round(max(0.0, min(1.0, score)), 4)


def bucket_of(task: dict) -> str:
    return f"{task['task_type']}:c{int(task['complexity'])}"


def _posterior(cat: dict, weights: dict, bucket: str, model: dict) -> tuple[float, int]:
    stats = weights.get("buckets", {}).get(bucket, {}).get("models", {}).get(model["id"], {})
    n, total = int(stats.get("n", 0)), float(stats.get("reward_sum", 0.0))
    k = float(cat["learning"]["prior_weight"])
    return (total + k * effective_prior(model)) / (n + k), n


def effective_prior(model: dict) -> float:
    """Blend the catalog prior with a cited market benchmark when one is recorded; ledger evidence then dominates."""
    base = float(model["prior_quality"])
    mk = model.get("market")
    if isinstance(mk, dict) and mk.get("source") and float(mk.get("scale", 0)) > 0:
        return round(0.5 * base + 0.5 * float(mk["score"]) / float(mk["scale"]), 4)
    return base


def excluded(cat: dict, mid: str) -> bool:
    return any(p in mid for p in cat.get("excluded_model_patterns", []))


def final_escalation(cat: dict, task: dict, after: str, prev: dict, data_class: str) -> dict | None:
    """Fable is the last rung, never a tier: only after all available tier-4 Manager models were tried."""
    fe = cat.get("final_escalation")
    top = max_tier_of(cat)
    if not fe or int(prev["tier"]) < top or data_class not in cat["privacy_classes"][fe["privacy"]]["allowed_data"]:
        return None
    tried = {after, *task.get("tried_models", [])}
    managers = [m["id"] for m in cat["models"] if m["tier"] == top and not m.get("unavailable")]
    if not managers or not set(managers) <= tried or fe["model"] in tried:
        return None
    return {"model": fe["model"], "family": fe["family"], "tier": "final", "channel": _claude_channel(),
            "lane": lane_of({"family": fe["family"], "channel": fe["channel"]}, _claude_channel()),
            "final_escalation": True, "pricing_usd_per_mtok": fe["pricing_usd_per_mtok"]}


def _quarantined(weights: dict, bucket: str, mid: str, today: dt.date) -> bool:
    until = weights.get("buckets", {}).get(bucket, {}).get("quarantine", {}).get(mid)
    return bool(until) and dt.date.fromisoformat(until) >= today


def eligible_models(cat: dict, data_class: str, needs=(), exclude_families=()) -> list[dict]:
    allowed = []
    for m in cat["models"]:
        if m.get("unavailable") or not set(needs) <= set(m.get("caps", [])) or m["family"] in exclude_families:
            continue
        if data_class in cat["privacy_classes"][m["privacy"]]["allowed_data"]:
            if m["tier"] == 1 and _env_off("SGPS_MODEL_ROUTER_FREE"):
                continue
            allowed.append(m)
    return allowed


def route(task: dict, cat: dict, weights: dict | None = None, payload_text: str | None = None,
          after: str | None = None, today: dt.date | None = None, quota: dict | None = None) -> dict:
    load_harness_env()
    today = today or dt.date.today()
    host = detect_harness_host()
    cat, quota_notes = apply_quota(cat, quota)
    weights = {} if (weights is None or _env_off("SGPS_MODEL_ROUTER_LEARNING")) else weights
    reasons: list[str] = list(quota_notes)
    for key in ("task_id", "task_type", "complexity", "data_class", "risk"):
        if key not in task:
            return {"state": "BLOCKED", "reasons": [f"task field missing: {key}"]}
    data_class, risk = task["data_class"], task["risk"]
    if data_class not in DATA_CLASSES or risk not in RISKS:
        return {"state": "BLOCKED", "reasons": ["data_class or risk not in the allowed vocabulary"]}
    complexity = int(task["complexity"])
    if not 1 <= complexity <= 5:
        return {"state": "BLOCKED", "reasons": ["complexity must be 1-5"]}
    if task["task_type"] not in cat["routing"]["task_type_floor_tier"]:
        return {"state": "BLOCKED", "reasons": [f"unknown task_type {task['task_type']}"]}
    if payload_text is not None:
        scan = scan_text(payload_text)
        floor = scan["data_class_floor"]
        if floor and DATA_CLASSES.index(floor) > DATA_CLASSES.index(data_class):
            reasons.append(f"payload scan raised data_class {data_class} -> {floor}: {sorted(scan['findings'])}")
            data_class = floor
    if data_class in BLOCKED_DATA:
        return {"state": "BLOCKED", "data_class": data_class, "reasons": reasons + [BLOCKED_DATA[data_class]]}

    r = cat["routing"]
    max_tier = max_tier_of(cat)
    floor_tier = min(max_tier, max(int(r["risk_floor_tier"][risk]), int(r["task_type_floor_tier"][task["task_type"]])))
    bucket = bucket_of(task)
    start = min(max_tier, int(r["complexity_start_tier"][str(complexity)]))
    override = weights.get("buckets", {}).get(bucket, {}).get("start_tier")
    if override is not None:
        reasons.append(f"learned start tier {start} -> {override} for {bucket}")
        start = min(max_tier, int(override))
    start = max(start, floor_tier)
    needs = [n for n in task.get("needs", []) if n in CAPS]
    if len(needs) != len(task.get("needs", [])):
        return {"state": "BLOCKED", "reasons": [f"needs must be within {list(CAPS)}"]}
    exclude = set(task.get("exclude_families", []))
    if task["task_type"] == "review":
        if not task.get("maker_family"):
            return {"state": "BLOCKED", "reasons": ["review needs maker_family so the judge is another family"]}
        exclude.add(task["maker_family"])
    pool = [m for m in eligible_models(cat, data_class, needs, exclude) if not _quarantined(weights, bucket, m["id"], today)]
    if not pool:
        return {"state": "BLOCKED", "data_class": data_class, "reasons": reasons + ["no eligible model"]}
    if not any(m["tier"] == start for m in pool) and start - 1 >= floor_tier and any(m["tier"] == start - 1 for m in pool):
        reasons.append(f"substitute down: no available model in tier {start}, use tier {start - 1} before paying for a higher tier")
        start -= 1
    if any(m["tier"] == 1 for m in pool) and catalog_stale(cat, today):
        reasons.append("catalog past review interval: free-tier availability NOT VERIFIED, re-read sources")

    explore_on = not _env_off("SGPS_MODEL_ROUTER_EXPLORE")
    probe = (explore_on and risk in r["probe_allowed_risk"] and start - 1 >= floor_tier
             and _stable_pct(task["task_id"], "probe") < int(r["probe_lower_tier_percent"])
             and any(m["tier"] == start - 1 for m in pool) and after is None)
    if probe:
        reasons.append(f"probe: start one tier lower ({start - 1}) to gather evidence; ladder escalates on failure")
        start -= 1

    def ops_of(m: dict, post: float) -> float:
        v = weights.get("buckets", {}).get(bucket, {}).get("models", {}).get(m["id"], {}).get("ops_score")
        return post if v is None else float(v)

    def rank(models: list[dict]) -> list[dict]:
        base = sorted(models, key=lambda m: (-_posterior(cat, weights, bucket, m)[0], m["cost_rank"], m["id"]))
        out: list[dict] = []
        i = 0
        while i < len(base):  # cluster models within TIE_BAND of the cluster head; ops_score orders inside a cluster only
            head = _posterior(cat, weights, bucket, base[i])[0]
            j = i + 1
            while j < len(base) and head - _posterior(cat, weights, bucket, base[j])[0] < TIE_BAND:
                j += 1
            cluster = base[i:j]
            if len(cluster) > 1:
                cluster = sorted(cluster, key=lambda m: (-ops_of(m, _posterior(cat, weights, bucket, m)[0]),
                                                         -_posterior(cat, weights, bucket, m)[0], m["cost_rank"], m["id"]))
            out += cluster
            i = j
        return out

    ladder = []
    for tier in sorted(int(k) for k in cat["tiers"]):
        tier_models = rank([m for m in pool if m["tier"] == tier])
        if tier < start or not tier_models:
            continue
        families, take = set(), int(r.get("rungs_per_tier", {}).get(str(tier), 1))
        for m in tier_models:
            if len([x for x in ladder if x["tier"] == tier]) >= take:
                break
            if m["family"] not in families:
                families.add(m["family"])
                ladder.append(m)
    if not ladder:
        return {"state": "BLOCKED", "data_class": data_class, "reasons": reasons + ["no model at or above start tier"]}
    first_tier_models = rank([m for m in pool if m["tier"] == ladder[0]["tier"]])
    explore = (explore_on and len(first_tier_models) > 1 and after is None
               and _stable_pct(task["task_id"], "explore") < int(r["explore_rate_percent"]))
    if explore:
        least = sorted(first_tier_models, key=lambda m: (_posterior(cat, weights, bucket, m)[1], not m.get("discovered_on"),
                                                          -float(m["prior_quality"]), m["cost_rank"], m["id"]))[0]
        if least["id"] != ladder[0]["id"]:
            reasons.append(f"explore: trying least-sampled {least['id']} in tier {least['tier']}")
            ladder[0] = least
    if after:
        prev = next((m for m in cat["models"] if m["id"] == after), None)
        if prev is None:
            return {"state": "BLOCKED", "reasons": [f"unknown model {after}"]}
        tried = {after, *task.get("tried_models", [])}
        # Tier 3 is the unified mid/escalation tier (former Tiers 3 & 4 merged); failure in Tier 3 escalates directly to Tier 4 (Opus/Argon).
        if int(prev["tier"]) >= 3 or int(r.get("rungs_per_tier", {}).get(str(prev["tier"]), 1)) <= 1:
            ladder = [m for m in ladder if m["id"] not in tried and m["tier"] > prev["tier"]]
        else:
            ladder = [m for m in ladder if m["id"] not in tried and m["tier"] >= prev["tier"]]
        if not ladder:
            fin = final_escalation(cat, task, after, prev, data_class)
            if fin:
                return {"state": "FINAL_ESCALATION", "task_id": task["task_id"], "data_class": data_class, "dispatch": fin,
                        "reasons": reasons + [f"every available Manager model failed; final escalation to {fin['model']} (Owner 2026-11-09)"]}
            return {"state": "EXHAUSTED", "data_class": data_class,
                    "reasons": reasons + [f"no rung above {after}; hand back to the Accountable Owner"]}
        reasons.append(f"escalated past {after}")

    go_lb = select_pool_slot("opencode_go", task_id=task["task_id"])

    def rung(m: dict) -> dict:
        if m["family"] == "claude" and m["channel"] != "antigravity_subagent":
            channel = _claude_channel(quota)
        else:
            channel = m["channel"]
        out = {"model": m["id"], "tier": m["tier"], "family": m["family"], "channel": channel, "lane": lane_of(m, channel),
               "score": round(_posterior(cat, weights, bucket, m)[0], 3)}
        if m.get("alias"):
            out["alias"] = m["alias"]
        if m.get("role"):
            out["role"] = m["role"]
        if channel == "opencode_go":
            out["key_pool"] = {
                "pool": "opencode_go",
                "strategy": go_lb["strategy"],
                "selected_slot": go_lb["selected_slot"],
                "failover_order": go_lb["failover_order"],
                "healthy_slots": len(go_lb["healthy_slots"]),
            }
        if channel == "antigravity_subagent" or host == "antigravity":
            out["antigravity_subagent"] = antigravity_subagent_spec(m, task)
        return out

    if any(m["family"] == "claude" for m in ladder):
        ch = _claude_channel(quota)
        ws_cfg = claude_workspace_config()
        reasons.append(f"channel order {CHANNEL_ORDER}; Claude rungs use {ch}"
                       + (f" ({ws_cfg['billing_mode']} active, cap=${ws_cfg['effective_cap_usd']:g})" if ch == "claude_api"
                          else " (no monthly cap or claude_api unavailable: subscription)"))
        if ws_cfg["needs"]:
            reasons.append("FAIL LOUD (SGPS-DEC-2026-061, DEC-051 H19.2): claude_api is OFF; set "
                           + " and ".join(ws_cfg["needs"]) + " to enable it. Claude rungs stay on the subscription; nothing was switched silently.")
    if host == "antigravity":
        reasons.append("antigravity host detected: Argon lead orchestration and invoke_subagent pool (gemini-flash-latest, antigravity-claude-sonnet) enabled")
    bounced = None
    req_model = next((m for m in cat["models"] if m["id"] == task.get("requested_model")), None)
    req = task.get("requested_lane") if task.get("requested_lane") in CLAUDE_LANES else (
        lane_of(req_model, _claude_channel(quota)) if req_model and req_model["family"] == "claude" else None)
    if req and is_grunt(task["task_type"], complexity, data_class):
        if ladder[0]["family"] != "claude":
            bounced = req
            reasons.append("misroute: grunt task bounced to opencode_go")
        else:
            reasons.append(f"misroute not bounced: floors leave only Claude rungs for this {risk}-risk task")
    out = {
        "state": "ROUTED", "task_id": task["task_id"], "bucket": bucket, "data_class": data_class,
        "harness_host": host, "lead_orchestrator": "argon" if host == "antigravity" else "claude-opus-5-5",
        "floor_tier": floor_tier, "start_tier": ladder[0]["tier"], "max_attempts_per_rung": r["max_attempts_per_rung"],
        "dispatch": rung(ladder[0]), "ladder": [rung(m) for m in ladder], "reasons": reasons,
        "explore": bool(explore), "probe": bool(probe), "weights_digest": weights.get("digest"),
        "catalog_reviewed_at": cat["reviewed_at"],
    }
    if task["task_type"] == "research_summary" or task.get("use_exa"):
        exa_lb = select_pool_slot("exa_api", task_id=task["task_id"])
        out["exa_search_pool"] = {
            "pool": "exa_api",
            "endpoint": exa_lb["endpoint"],
            "strategy": exa_lb["strategy"],
            "selected_slot": exa_lb["selected_slot"],
            "failover_order": exa_lb["failover_order"],
            "healthy_slots": exa_lb["healthy_slots"],
        }
    if bounced:
        out["bounced_from"] = bounced
    return out



def decompose(task: dict, cat: dict, weights: dict | None = None, quota: dict | None = None,
              today: dt.date | None = None) -> dict:
    """Decompose a task into capability-matched subagent stages according to complexity (1..5) and model capabilities."""
    load_harness_env()
    today = today or dt.date.today()
    host = detect_harness_host()
    for key in ("task_id", "complexity", "data_class", "risk"):
        if key not in task:
            return {"state": "BLOCKED", "reasons": [f"task field missing: {key}"]}
    complexity = int(task["complexity"])
    if not 1 <= complexity <= 5:
        return {"state": "BLOCKED", "reasons": ["complexity must be 1-5"]}
    data_class = task["data_class"]
    risk = task["risk"]
    if data_class in BLOCKED_DATA:
        return {"state": "BLOCKED", "data_class": data_class, "reasons": [BLOCKED_DATA[data_class]]}
    base_type = task.get("task_type", "code_draft")
    base_needs = [n for n in task.get("needs", []) if n in CAPS]
    tid = task["task_id"]

    raw_subtasks = task.get("subtasks")
    if not raw_subtasks:
        if complexity <= 2:
            raw_subtasks = [
                {"subtask_id": f"{tid}:exec", "stage": 1, "role": "fast_grunt_worker", "task_type": base_type,
                 "complexity": complexity, "data_class": data_class, "risk": risk, "needs": base_needs or ["tools"]},
                {"subtask_id": f"{tid}:review", "stage": 2, "role": "cross_family_judge", "task_type": "review",
                 "complexity": 2, "data_class": data_class, "risk": risk, "needs": ["tools"], "depends_on": [f"{tid}:exec"]},
            ]
        elif complexity == 3:
            raw_subtasks = [
                {"subtask_id": f"{tid}:draft", "stage": 1, "role": "primary_go_coder", "task_type": base_type,
                 "complexity": 3, "data_class": data_class, "risk": risk, "needs": base_needs or ["tools"]},
                {"subtask_id": f"{tid}:tests", "stage": 1, "role": "parallel_flash_tester", "task_type": "test_write",
                 "complexity": 2, "data_class": data_class, "risk": "low" if risk == "medium" else risk,
                 "needs": ["tools", "parallel_subagent"]},
                {"subtask_id": f"{tid}:review", "stage": 2, "role": "cross_family_judge", "task_type": "review",
                 "complexity": 3, "data_class": data_class, "risk": risk, "needs": ["tools"], "depends_on": [f"{tid}:draft"]},
            ]
        elif complexity == 4:
            raw_subtasks = [
                {"subtask_id": f"{tid}:arch", "stage": 1, "role": "mid_tier_architect", "task_type": "architecture",
                 "complexity": 4, "data_class": data_class, "risk": risk, "needs": ["tools", "long_context"]},
                {"subtask_id": f"{tid}:impl", "stage": 2, "role": "go_implementation_worker", "task_type": "code_draft",
                 "complexity": 3, "data_class": data_class, "risk": "medium" if risk == "high" else risk,
                 "needs": base_needs or ["tools"], "depends_on": [f"{tid}:arch"]},
                {"subtask_id": f"{tid}:tests", "stage": 2, "role": "antigravity_flash_test_worker", "task_type": "test_write",
                 "complexity": 2, "data_class": data_class, "risk": "low",
                 "needs": ["tools", "parallel_subagent"], "depends_on": [f"{tid}:arch"]},
                {"subtask_id": f"{tid}:review", "stage": 3, "role": "escalation_reviewer", "task_type": "review",
                 "complexity": 4, "data_class": data_class, "risk": risk, "needs": ["tools"], "depends_on": [f"{tid}:impl"]},
            ]
        else:  # complexity == 5
            raw_subtasks = [
                {"subtask_id": f"{tid}:lead_spec", "stage": 1, "role": "argon_opus_lead_architect", "task_type": "architecture",
                 "complexity": 5, "data_class": data_class, "risk": risk, "needs": ["tools", "architecture_lead"]},
                {"subtask_id": f"{tid}:go_worker", "stage": 2, "role": "opencode_go_worker", "task_type": "code_draft",
                 "complexity": 3, "data_class": data_class, "risk": "medium", "needs": ["tools"],
                 "depends_on": [f"{tid}:lead_spec"]},
                {"subtask_id": f"{tid}:flash_worker", "stage": 2, "role": "gemini_flash_subagent", "task_type": "test_write",
                 "complexity": 2, "data_class": data_class, "risk": "low", "needs": ["tools", "parallel_subagent"],
                 "depends_on": [f"{tid}:lead_spec"]},
                {"subtask_id": f"{tid}:sonnet_integrator", "stage": 3, "role": "sonnet_mid_escalation", "task_type": "refactor",
                 "complexity": 4, "data_class": data_class, "risk": "high", "needs": ["tools", "parallel_subagent"],
                 "depends_on": [f"{tid}:go_worker", f"{tid}:flash_worker"]},
                {"subtask_id": f"{tid}:lead_verdict", "stage": 4, "role": "opus_argon_final_judge", "task_type": "security_review",
                 "complexity": 5, "data_class": data_class, "risk": "critical", "needs": ["tools", "architecture_lead"],
                 "depends_on": [f"{tid}:sonnet_integrator"]},
            ]

    routed_subtasks: list[dict] = []
    maker_by_id: dict[str, str] = {}
    for st in raw_subtasks:
        sub = {
            "task_id": st["subtask_id"],
            "task_type": st.get("task_type", base_type),
            "complexity": int(st.get("complexity", complexity)),
            "data_class": st.get("data_class", data_class),
            "risk": st.get("risk", risk),
            "needs": st.get("needs", base_needs),
        }
        if sub["task_type"] == "review" and not st.get("maker_family"):
            deps = st.get("depends_on") or []
            maker = next((maker_by_id[d] for d in deps if d in maker_by_id), None)
            if not maker and routed_subtasks:
                maker = routed_subtasks[0].get("dispatch", {}).get("family")
            if maker:
                sub["maker_family"] = maker
        elif st.get("maker_family"):
            sub["maker_family"] = st["maker_family"]
        decision = route(sub, cat, weights, today=today, quota=quota)
        if decision["state"] == "ROUTED":
            maker_by_id[st["subtask_id"]] = decision["dispatch"]["family"]
        routed_subtasks.append({
            "subtask_id": st["subtask_id"],
            "stage": int(st.get("stage", 1)),
            "role": st.get("role", "worker"),
            "task_type": sub["task_type"],
            "complexity": sub["complexity"],
            "needs": sub["needs"],
            "depends_on": st.get("depends_on", []),
            "state": decision["state"],
            "dispatch": decision.get("dispatch"),
            "ladder": decision.get("ladder", []),
            "reasons": decision.get("reasons", []),
        })

    routed_only = [s for s in routed_subtasks if s["state"] == "ROUTED"]
    cheap = sum(1 for s in routed_only if s["dispatch"]["tier"] <= 2)
    return {
        "schema": "sgps.decomposition-plan.v1",
        "decision": "SGPS-DEC-2026-051",
        "state": "ROUTED" if len(routed_only) == len(routed_subtasks) else "PARTIAL_OR_BLOCKED",
        "task_id": tid,
        "complexity": complexity,
        "data_class": data_class,
        "risk": risk,
        "harness_host": host,
        "lead_orchestrator": "argon" if host == "antigravity" else "claude-opus-5-5",
        "tier_architecture": {
            "1": "free (OpenCode Go free tier)",
            "2": "go_and_flash (OpenCode Go allowance + Antigravity Gemini Flash Latest)",
            "3": "mid_escalation (Consolidated Tier 3&4: Claude Sonnet, Antigravity Sonnet, Claude Haiku)",
            "4": "lead_opus_argon (Top Escalation & Architecture Lead: Claude Opus + Argon)",
        },
        "subtasks": routed_subtasks,
        "finops_summary": {
            "total_subtasks": len(routed_subtasks),
            "routed_subtasks": len(routed_only),
            "cheap_tier_subtasks": cheap,
            "cheap_share": round(cheap / len(routed_only), 3) if routed_only else 0.0,
        },
    }


def reward_of(event: dict) -> float | None:
    """Verifiable reward in [0,1]; None means no verifiable signal (kept, excluded from learning)."""
    s = event["signals"]
    if s.get("escalated"):
        return 0.0
    if s["gates"] == "not_run":
        return None
    if s["gates"] == "fail":
        return 0.0
    base = {"accepted": 1.0, "changes": 0.6, "rejected": 0.2, "none": 0.7}[s["review"]]
    attempts = max(1, int(s.get("attempts", 1)))
    return round(base * (0.9 ** (attempts - 1)), 4)


def _walk_keys(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield k
            yield from _walk_keys(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from _walk_keys(v)


def validate_event(event: dict, cat: dict) -> list[str]:
    errors = []
    bad = sorted({k for k in _walk_keys(event) if str(k).lower() in FORBIDDEN_KEYS})
    if bad:
        errors.append(f"ledger never stores model text; forbidden keys: {bad}")
    if scan_text(json.dumps(event, ensure_ascii=False))["findings"]:
        errors.append("event contains secret or PII patterns")
    for key in ("ts", "task_id", "project", "task_type", "complexity", "model", "signals", "evidence_ref"):
        if key not in event:
            errors.append(f"missing {key}")
    if errors:
        return errors
    if "reward" in event:
        errors.append("reward is computed by the router, never supplied by the caller")
    models = {m["id"]: m for m in cat["models"]}
    is_final = event["model"] == final_model_id(cat)
    if event["model"] not in models and not is_final:
        errors.append(f"unknown model {event['model']}")
    s = event["signals"]
    if s.get("gates") not in GATES or s.get("review") not in REVIEWS or not isinstance(s.get("escalated"), bool):
        errors.append("signals need gates in pass|fail|not_run, review in accepted|changes|rejected|none, escalated bool")
    if not str(event["evidence_ref"]).strip():
        errors.append("evidence_ref must name the command/run/review that produced the signal")
    if s.get("review") not in (None, "none"):
        reviewer = str(event.get("reviewer", ""))
        maker = models.get(event["model"], {}).get("family")
        rfam = models.get(reviewer, {}).get("family") if reviewer in models else None
        if not reviewer:
            errors.append("a review signal needs a reviewer")
        elif reviewer == event["model"] or (rfam and rfam == maker):
            errors.append("maker cannot judge itself: reviewer must be another model family or a human/lead lane")
    if is_final:
        if "lane" in event and event["lane"] != FINAL_ESCALATION_LANE:
            errors.append(f"the final-escalation model is recorded in lane {FINAL_ESCALATION_LANE} only")
    elif "lane" in event and event["lane"] not in LANES:
        errors.append(f"lane must be one of {list(LANES)}")
    if "cost_class" in event and event["cost_class"] not in COST_CLASSES:
        errors.append(f"cost_class must be one of {list(COST_CLASSES)}")
    if "latency_s" in event:
        v = event["latency_s"]
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not (0 <= v < float("inf")):
            errors.append("latency_s must be a number >= 0")
    if "no_go" in s and (not isinstance(s["no_go"], str) or not s["no_go"].strip() or len(s["no_go"]) > 200):
        errors.append("signals.no_go must be a non-empty reason string (<= 200 chars)")
    if "pr" in event and not (isinstance(event["pr"], str) and PR_RE.match(event["pr"])):
        errors.append("pr must look like owner-repo#123")
    if "thread" in event and not (isinstance(event["thread"], str) and THREAD_RE.match(event["thread"])):
        errors.append("thread must match ^[A-Za-z0-9._-]{1,80}$")
    if "error" in s and (not isinstance(s["error"], str) or len(s["error"]) > 200):
        errors.append("signals.error must be a short string (<= 200 chars), never model output")
    if event["task_type"] not in cat["routing"]["task_type_floor_tier"]:
        errors.append(f"unknown task_type {event['task_type']}")
    if not 1 <= int(event["complexity"]) <= 5:
        errors.append("complexity must be 1-5")
    return errors


def gate_allowed(cat: dict, task_type: str, argv: list[str]) -> bool:
    """A gate command is accepted only when its argv starts with an allow-listed prefix for the task type (A9)."""
    table = cat.get("routing", {}).get("gate_allowlist", {})
    prefixes = table.get(task_type) or table.get("default") or []
    return any(isinstance(p, list) and p and argv[:len(p)] == p for p in prefixes)


def run_gate(event: dict, cmd: str, timeout: int = 1800, cat: dict | None = None) -> dict:
    """Run the gate ourselves so `gates` comes from an exit code, not from the caller's claim.
    With `cat`, the command must match the task type's allow-list (`true` is not a gate)."""
    import shlex
    import subprocess
    argv = shlex.split(cmd)
    if cat is not None and not gate_allowed(cat, str(event.get("task_type")), argv):
        raise ValueError(f"gate command not in routing.gate_allowlist for task_type {event.get('task_type')}: {cmd[:80]}")
    try:
        rc = subprocess.run(argv, timeout=timeout, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode
    except (OSError, subprocess.TimeoutExpired):
        rc = -1
    out = json.loads(json.dumps(event))
    out.setdefault("signals", {})["gates"] = "pass" if rc == 0 else "fail"
    out["evidence_ref"] = f"gate-cmd exit {rc}: {cmd}"[:300]
    return out


def record(ledger: Path, event: dict, cat: dict) -> dict:
    errors = validate_event(event, cat)
    if errors:
        return {"state": "REJECTED", "errors": errors}
    row = dict(event, kind="outcome", reward=reward_of(event))
    if row["model"] == final_model_id(cat):
        row["lane"] = FINAL_ESCALATION_LANE  # recording is not routing: Fable stays out of weights and ladders (H17)
    elif "lane" not in row:
        row["lane"] = lane_of(next(m for m in cat["models"] if m["id"] == row["model"]))
    row["misroute"] = is_misroute(row)
    ledger.parent.mkdir(parents=True, exist_ok=True)
    with ledger.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")
    return {"state": "RECORDED", "reward": row["reward"]}


def read_ledger(ledger: Path) -> tuple[list[dict], str]:
    raw = ledger.read_bytes() if ledger.is_file() else b""
    rows: list[dict] = []
    skipped = 0
    for line in raw.decode("utf-8", errors="replace").splitlines():
        if not line.strip():
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            skipped += 1  # a torn line from a parallel writer must not stop the reader
    if skipped:
        print(f"LEDGER_WARN skipped_lines={skipped} ledger={ledger.name}", file=sys.stderr)
    return rows, hashlib.sha256(raw).hexdigest()


def learn(rows: list[dict], ledger_sha: str, cat: dict, previous: dict | None = None) -> tuple[dict, list[str]]:
    """Deterministic: the same ledger and previous weights always produce the same weights."""
    L = cat["learning"]
    max_tier = max_tier_of(cat)
    models = {m["id"]: m for m in cat["models"]}
    # Final-escalation rows never enter weights: that model is not in `models` (H17), so this filter drops them.
    outcomes = [r for r in rows if r.get("kind") == "outcome" and r.get("reward") is not None and r.get("model") in models]
    for r in outcomes:  # never trust a stored reward: recompute it from the recorded signals (A9)
        try:
            fresh = reward_of(r)
        except (KeyError, TypeError, ValueError):
            fresh = None
        r["reward"] = fresh
    outcomes = [r for r in outcomes if r["reward"] is not None]
    as_of = max((r["ts"] for r in outcomes), default=cat["reviewed_at"])[:10]
    today = dt.date.fromisoformat(as_of)
    buckets: dict = {}
    for r in outcomes:
        b = buckets.setdefault(f"{r['task_type']}:c{int(r['complexity'])}", {"models": {}})
        st = b["models"].setdefault(r["model"], {"n": 0, "reward_sum": 0.0, "errors": 0, "latency_n": 0, "latency_sum": 0.0})
        st["n"] += 1
        st["reward_sum"] = round(st["reward_sum"] + float(r["reward"]), 4)
        sig = r.get("signals", {})
        if sig.get("gates") == "fail" or sig.get("error"):
            st["errors"] += 1
        lat = r.get("latency_s")
        if isinstance(lat, (int, float)) and not isinstance(lat, bool) and lat >= 0:
            st["latency_n"] += 1
            st["latency_sum"] = round(st["latency_sum"] + float(lat), 4)
        if r.get("cost_class") in COST_CLASSES:
            cc = st.setdefault("cost_class", {})
            cc[r["cost_class"]] = cc.get(r["cost_class"], 0) + 1
        lane = r.get("lane") if r.get("lane") in LANES else lane_of(models[r["model"]])
        ln = st.setdefault("lanes", {})
        ln[lane] = ln.get(lane, 0) + 1
    changes = []
    prev_b = (previous or {}).get("buckets", {})
    start_map = cat["routing"]["complexity_start_tier"]
    for name in sorted(buckets):
        b = buckets[name]
        for mid, st in sorted(b["models"].items()):
            st["mean"] = round(st["reward_sum"] / st["n"], 4)
            if st["latency_n"]:
                st["latency_mean"] = round(st["latency_sum"] / st["latency_n"], 4)
            st["ops_score"] = ops_score(st)
            if st["n"] >= L["quarantine_min_n"] and st["mean"] < L["quarantine_below_mean"]:
                until = (today + dt.timedelta(days=L["quarantine_days"])).isoformat()
                b.setdefault("quarantine", {})[mid] = until
                changes.append(f"{name}: quarantine {mid} until {until} (n={st['n']}, mean={st['mean']})")
        default = min(max_tier, int(start_map[name.rsplit(":c", 1)[1]]))
        current = min(max_tier, int(prev_b.get(name, {}).get("start_tier", default)))
        def tier_stats(t):
            ms = [(mid, st) for mid, st in b["models"].items() if models[mid]["tier"] == t]
            n = sum(st["n"] for _, st in ms)
            best = max((st["mean"] for _, st in ms if st["n"] >= 1), default=0.0)
            mean = (sum(st["reward_sum"] for _, st in ms) / n) if n else 0.0
            return n, mean, ms, best
        n_cur, mean_cur, ms_cur, _ = tier_stats(current)
        new = current
        lower = current - 1
        if lower >= 1:
            ms_low = [st for mid, st in b["models"].items() if models[mid]["tier"] == lower]
            if (any(st["n"] >= L["lower_start_min_n"] and st["mean"] >= L["lower_start_min_mean"] for _, st in ms_cur) or n_cur == 0) \
                    and any(st["n"] >= L["lower_tier_probe_min_n"] and st["mean"] >= L["lower_tier_probe_min_mean"] for st in ms_low):
                new = lower
        if new == current and current < max_tier and n_cur >= L["raise_start_min_n"] and mean_cur < L["raise_start_below_mean"]:
            new = current + 1
        if new != current:
            changes.append(f"{name}: start tier {current} -> {new}")
        if new != default:
            b["start_tier"] = new
    body = {"schema_version": "1.0.0", "decision": "SGPS-DEC-2026-051", "as_of": as_of,
            "derived_from": {"ledger_sha256": ledger_sha, "outcomes": len(outcomes), "rows": len(rows)},
            "catalog_reviewed_at": cat["reviewed_at"], "buckets": buckets}
    body["digest"] = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    return body, changes


def compliance(rows: list[dict], cat: dict, days: int = 7, now: dt.datetime | None = None) -> dict:
    """Owner rule 2026-11-04 & 2026-11-07: grunt work stays on the free pool, OpenCode Go, and Antigravity Flash."""
    now = now or dt.datetime.now(dt.timezone.utc)
    cutoff = (now - dt.timedelta(days=days)).strftime("%Y-%m-%d")
    models = {m["id"]: m for m in cat["models"]}
    by_lane: dict = {}
    grunt = on_go = 0
    mis = []
    n = 0
    for r in rows:
        if r.get("kind") != "outcome" or str(r.get("ts", ""))[:10] < cutoff:
            continue
        r = dict(r)
        if r.get("lane") not in LANES and r.get("model") in models:
            r["lane"] = lane_of(models[r["model"]])
        n += 1
        by_lane[r.get("lane", "unknown")] = by_lane.get(r.get("lane", "unknown"), 0) + 1
        if is_grunt(r.get("task_type"), r.get("complexity", 9), r.get("data_class")):
            grunt += 1
            on_go += int(r.get("lane") in ("free_pool", "opencode_go", "antigravity_sub"))
        if is_misroute(r):
            mis.append({"thread": r.get("thread"), "pr": r.get("pr"), "task_id": r.get("task_id"),
                        "model": r.get("model"), "ts": r.get("ts")})
    share = round(on_go / grunt, 3) if grunt else None
    state = "ALERT" if mis else ("WARN" if grunt >= 5 and share is not None and share < 0.8 else "OK")
    return {"window_days": days, "outcomes": n, "by_lane": by_lane, "grunt_total": grunt, "grunt_on_go_or_free": on_go,
            "go_share": share, "misroutes": mis, "state": state}


REVIEW_THRESHOLDS = {
    "min_n": 5, "escalation_rate": 0.3, "unverified_rate": 0.2, "mean_attempts": 1.5,
    "drift_window": 10, "drift_drop": 0.2, "claude_share": 0.2, "over_provision_mean": 0.9,
}


def process_review(rows: list[dict], cat: dict, today: dt.date) -> dict:
    """Deterministic retro over the ledger: bottlenecks and optimisation proposals for the lead (Opus/Argon) to judge.

    Nothing here changes routing. A proposal becomes active only after a recorded lead verdict and, for
    portfolio-wide catalog/policy changes, the normal protected-path PR.
    """
    T = REVIEW_THRESHOLDS
    models = {m["id"]: m for m in cat["models"]}
    outs = [r for r in rows if r.get("kind") == "outcome" and r.get("model") in models]
    props: list[dict] = []

    def add(kind, scope, evidence, proposal, impact):
        props.append({"id": f"P{len(props) + 1}", "kind": kind, "scope": scope, "evidence": evidence,
                      "proposal": proposal, "impact": impact, "status": "PROPOSED"})

    buckets: dict = {}
    for r in outs:
        buckets.setdefault(f"{r['task_type']}:c{int(r['complexity'])}", []).append(r)
    for name, rs in sorted(buckets.items()):
        n = len(rs)
        if n < T["min_n"]:
            continue
        esc = sum(bool(r["signals"].get("escalated")) for r in rs) / n
        if esc > T["escalation_rate"]:
            add("bottleneck_escalation", name, {"n": n, "escalation_rate": round(esc, 3)},
                "raise the bucket start tier one step, or split the task type into smaller tasks before dispatch",
                "fewer wasted grunt attempts; latency down")
        tiers = [models[r["model"]]["tier"] for r in rs if r.get("reward") is not None]
        rewards = [r["reward"] for r in rs if r.get("reward") is not None]
        if tiers and min(tiers) >= 3 and rewards and sum(rewards) / len(rewards) >= T["over_provision_mean"]:
            add("finops_over_provisioned", name, {"n": n, "mean_reward": round(sum(rewards) / len(rewards), 3), "lowest_tier": min(tiers)},
                "raise probe_lower_tier_percent for this bucket so Go/free models earn evidence to take it over",
                "Claude spend down if probes pass")
    verified = [r for r in outs if r.get("reward") is not None]
    if outs:
        unv = 1 - len(verified) / len(outs)
        if unv > T["unverified_rate"]:
            add("bottleneck_unverified", "portfolio", {"n": len(outs), "unverified_rate": round(unv, 3)},
                "record with --gate-cmd for every task type; add a cheap gate where none exists",
                "learning gets usable evidence")
        share = sum(models[r["model"]]["tier"] >= 3 for r in outs) / len(outs)
        if share > T["claude_share"]:
            add("finops_claude_share", "portfolio", {"n": len(outs), "claude_share": round(share, 3), "target": T["claude_share"]},
                "inspect which buckets start at Claude and whether floors or failures put them there; route drafts to Go with Claude review",
                "paid Claude usage down")
    per_model: dict = {}
    for r in outs:
        per_model.setdefault(r["model"], []).append(r)
    for mid, rs in sorted(per_model.items()):
        att = [int(r["signals"].get("attempts", 1)) for r in rs]
        if len(rs) >= T["min_n"] and sum(att) / len(att) > T["mean_attempts"]:
            add("bottleneck_retries", mid, {"n": len(rs), "mean_attempts": round(sum(att) / len(att), 2)},
                "improve the task template/prompt or context pack for this model; check for a recurring failure class (lesson)",
                "allowance and time per accepted task down")
        rw = [r["reward"] for r in rs if r.get("reward") is not None]
        w = T["drift_window"]
        if len(rw) >= 2 * w:
            before, recent = sum(rw[:-w]) / len(rw[:-w]), sum(rw[-w:]) / w
            if before - recent > T["drift_drop"]:
                add("quality_drift", mid, {"before": round(before, 3), "recent": round(recent, 3), "window": w},
                    "check for a provider model change; re-read the catalog and consider quarantine",
                    "protects acceptance rate")
    sampled = {r["model"] for r in outs}
    never = sorted(m["id"] for m in cat["models"] if m["tier"] == 1 and not m.get("unavailable") and m["id"] not in sampled)
    if never and outs:
        add("exploration_gap", "tier1", {"never_sampled": never[:10]},
            "keep exploration on; route a few public/synthetic grunt tasks to these models", "finds free capacity")
    if catalog_stale(cat, today):
        add("catalog_stale", "catalog", {"reviewed_at": cat["reviewed_at"]},
            "re-read the OpenCode sources and refresh the catalog (protected PR)", "keeps free-tier routing truthful")
    body = {"schema_version": "1.0.0", "decision": "SGPS-DEC-2026-051", "kind": "process_review", "as_of": today.isoformat(),
            "outcomes": len(outs), "verified": len(verified), "thresholds": T, "proposals": props,
            "approval": "each proposal needs a lead verdict (Opus or Argon) via `verdict`; portfolio-wide catalog/policy changes then go through the protected PR"}
    body["digest"] = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    return body


def verdict_row(review: dict, pid: str, decision: str, reviewer: str, note: str, cat: dict, ts: str) -> dict:
    top_tier = max_tier_of(cat)
    lead = {m["id"] for m in cat["models"] if m["tier"] == top_tier or m.get("role") == "lead"}
    if reviewer not in lead and not reviewer.startswith("human:owner"):
        raise ValueError("a portfolio proposal verdict comes from the lead (Opus/Argon) or the Owner")
    if decision not in ("approve", "reject", "defer"):
        raise ValueError("decision must be approve|reject|defer")
    if pid not in {p["id"] for p in review.get("proposals", [])}:
        raise ValueError(f"unknown proposal {pid}")
    if scan_text(note)["findings"]:
        raise ValueError("note contains secret or PII patterns")
    return {"kind": "review_verdict", "ts": ts, "review_digest": review.get("digest"), "proposal": pid,
            "decision": decision, "reviewer": reviewer, "note": note[:500]}


def report(rows: list[dict]) -> list[dict]:
    agg: dict = {}
    for r in rows:
        if r.get("kind") != "outcome":
            continue
        a = agg.setdefault(r["model"], {"model": r["model"], "n": 0, "verified": 0, "reward_sum": 0.0, "escalated": 0, "projects": {},
                                                  "errors": 0, "lat_n": 0, "lat_sum": 0.0, "lanes": {}, "misroutes": 0})
        a["misroutes"] += int(is_misroute(r))
        sg = r["signals"]
        a["errors"] += int(sg.get("gates") == "fail" or bool(sg.get("error")))
        lat = r.get("latency_s")
        if isinstance(lat, (int, float)) and not isinstance(lat, bool) and lat >= 0:
            a["lat_n"] += 1
            a["lat_sum"] += float(lat)
        ln = r.get("lane")
        if ln in LANES or ln == FINAL_ESCALATION_LANE:
            a["lanes"][ln] = a["lanes"].get(ln, 0) + 1
        a["projects"][r.get("project", "?")] = a["projects"].get(r.get("project", "?"), 0) + 1
        a["n"] += 1
        a["escalated"] += int(bool(r["signals"].get("escalated")))
        if r.get("reward") is not None:
            a["verified"] += 1
            a["reward_sum"] += float(r["reward"])
    out = []
    for a in sorted(agg.values(), key=lambda x: x["model"]):
        a["mean_reward"] = round(a["reward_sum"] / a["verified"], 3) if a["verified"] else None
        a.pop("reward_sum")
        a["error_rate"] = round(a["errors"] / a["n"], 3)
        lat_sum = a.pop("lat_sum")
        a["latency_mean"] = round(lat_sum / a["lat_n"], 3) if a["lat_n"] else None
        a["latency_n"] = a.pop("lat_n")
        out.append(a)
    return out


def _write_atomic(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".weights-")
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, sort_keys=True)
        fh.write("\n")
    os.replace(tmp, path)


def _is_free(m: dict) -> bool:
    c = m.get("cost", {}).get("text", {})
    return c.get("input", {}).get("price") == 0 and c.get("output", {}).get("price") == 0


def _caps_of(m: dict) -> list[str]:
    caps = []
    if m.get("capabilities", {}).get("tools", {}).get("supported"):
        caps.append("tools")
    if any(str(x).startswith("image/") for x in m.get("modalities", {}).get("input", [])):
        caps.append("vision")
    return caps


def discover(cat: dict, zen: dict | None, go: dict | None, seen_on: str) -> dict:
    """Diff live OpenCode catalogs against the static catalog.

    New free models join tier 1 at once on opencode_go (privacy from overrides, else 'unknown' = public/synthetic only).
    Catalog free models missing from every live list are marked unavailable so routing skips them.
    """
    disc = cat.get("discovery", {})
    overrides = disc.get("privacy_overrides", {})
    default_free_ch = disc.get("free_default_channel", "opencode_go")
    long_ctx = int(cat["routing"].get("long_context_tokens", 500000))
    known = {m["id"]: m for m in cat["models"]}
    live: dict = {}
    for src, doc in (("go", go), ("zen", zen)):
        for m in (doc or {}).get("data", []):
            if isinstance(m, dict) and isinstance(m.get("id"), str) and re.fullmatch(r"[a-z0-9][a-z0-9.\-]{1,80}", m["id"]):
                live.setdefault(m["id"], (src, m))
    added, retired = [], []
    for mid, (src, m) in sorted(live.items()):
        if mid in known or not _is_free(m) or excluded(cat, mid):
            continue
        caps = _caps_of(m)
        if int(m.get("limit", {}).get("context") or 0) >= long_ctx:
            caps.append("long_context")
        privacy = overrides.get(mid, disc.get("free_privacy_default", "unknown"))
        if privacy not in cat["privacy_classes"] or privacy == "approved_provider":
            privacy = "unknown"
        canonical = str(m.get("canonical_id") or "")
        family = (canonical.split("/")[-1] if canonical else mid).split("-")[0].split(".")[0] or mid
        channel = "opencode_go" if src == "go" else default_free_ch
        added.append({"id": mid, "family": family, "tier": 1, "channel": channel,
                      "privacy": privacy, "prior_quality": discovered_prior(cat, family, m, caps), "cost_rank": 0,
                      "caps": caps, "limited_time": True, "discovered_on": seen_on})
    if zen is not None and go is not None:
        retired = sorted(m["id"] for m in cat["models"] if m["tier"] == 1 and m["id"] not in live)
    added.sort(key=lambda m: (-m["prior_quality"], m["id"]))
    return {"schema_version": "1.0.0", "decision": "SGPS-DEC-2026-051", "seen_on": seen_on,
            "catalog_reviewed_at": cat["reviewed_at"], "added": added, "retired": retired,
            "top": [{"id": m["id"], "prior_quality": m["prior_quality"], "privacy": m["privacy"]} for m in added[:5]]}


def discovered_prior(cat: dict, family: str, live: dict, caps: list[str]) -> float:
    """Unmeasured starting score for a new free model, from listing metadata; capped so evidence must confirm it."""
    disc = cat.get("discovery", {})
    base = float(disc.get("free_prior_quality", 0.5))
    kin = [effective_prior(m) for m in cat["models"] if m["family"] == family and m["tier"] <= 2]
    if kin:
        base = max(base, max(kin) - 0.05)  # a new release of a family we already measure
    if live.get("capabilities", {}).get("reasoning", {}).get("supported"):
        base += 0.03
    base += 0.02 * ("tools" in caps) + 0.02 * ("long_context" in caps)
    return round(min(base, float(disc.get("free_prior_cap", 0.75))), 3)


def merge_discovered(cat: dict, disc: dict | None) -> dict:
    if not disc:
        return cat
    out = json.loads(json.dumps(cat))
    retired = set(disc.get("retired", []))
    for m in out["models"]:
        if m["id"] in retired:
            m["unavailable"] = True
    known = {m["id"] for m in out["models"]}
    for m in disc.get("added", []):
        if excluded(out, str(m.get("id", ""))):
            continue
        if m.get("tier") == 1 and m.get("id") not in known and m.get("privacy") in out["privacy_classes"] \
                and m.get("privacy") != "approved_provider":
            out["models"].append(m)
    return out


def fetch_live(timeout: int = 20) -> tuple[dict, dict]:
    docs = []
    for name in ("zen", "go"):
        req = urllib.request.Request(LIVE_SOURCES[name], headers={"User-Agent": "sgps-model-router/1.0"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:  # public catalog, no credentials
            docs.append(json.loads(resp.read().decode("utf-8")))
    return docs[0], docs[1]


HEALTH_MIN_N = 5
HEALTH_DOWN_BELOW = 0.5
HEALTH_DEGRADED_BELOW = 0.8
HEALTH_SLOW_P95_S = 60.0


def _pct(vals: list[float], q: float) -> float | None:
    if not vals:
        return None
    v = sorted(vals)
    return round(v[min(len(v) - 1, int(round(q * (len(v) - 1))))], 1)


def health(calls_ledgers: list[Path], days: int = 7, today: dt.date | None = None) -> dict:
    """Per-model speed/stability/cost metrics from the calls ledgers (one row per call id; reserved rows
    are holds). States: HEALTHY, DEGRADED (availability < 0.8 or p95 > 60 s), DOWN (availability < 0.5),
    UNKNOWN (< 5 calls). DOWN models are exported as quota.models[...].available=false so `route --quota`
    skips them until the next health run (SGPS-DEC-2026-051 health amendment, Owner 2026-11-05)."""
    today = today or dt.date.today()
    since = today - dt.timedelta(days=days)
    calls: dict[str, dict] = {}
    for path in [f for p in calls_ledgers for f in ledger_files(p)]:
        if not path.is_file():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            try:
                r = json.loads(line)
            except ValueError:
                continue
            if not isinstance(r, dict) or not r.get("model"):
                continue
            try:
                if dt.date.fromisoformat(str(r.get("ts", ""))[:10]) < since:
                    continue
            except ValueError:
                continue
            cid = r.get("id") or f"{path}:{len(calls)}"
            prev = calls.get(cid)
            if prev is None or prev.get("state") == "reserved":
                calls[cid] = r
    models: dict[str, dict] = {}
    for r in calls.values():
        mid = str(r["model"]).split("/", 1)[-1]
        m = models.setdefault(mid, {"calls": 0, "settled": 0, "failures": {}, "lat": [], "tps": [],
                                    "list_usd": 0.0, "cash_usd": 0.0, "sources": set(), "brands": set()})
        m["calls"] += 1
        m["sources"].add(r.get("source") or "?")
        m["brands"].add(r.get("brand") or "?")
        st = r.get("state") or "?"
        lat = r.get("latency_s")
        if st == "settled":
            m["settled"] += 1
            m["list_usd"] += float(r.get("usd") or 0)
            if isinstance(lat, (int, float)):
                m["lat"].append(float(lat))
                out_tok = (r.get("usage") or {}).get("completion_tokens")
                if out_tok and lat > 0:
                    m["tps"].append(float(out_tok) / float(lat))
        else:
            key = "incomplete" if st == "reserved" else st
            m["failures"][key] = m["failures"].get(key, 0) + 1
        m["cash_usd"] += float(r.get("cash_usd") or 0)
    out: dict[str, dict] = {}
    for mid, m in sorted(models.items()):
        avail = m["settled"] / m["calls"] if m["calls"] else 0.0
        p95 = _pct(m["lat"], 0.95)
        if m["calls"] < HEALTH_MIN_N:
            state = "UNKNOWN"
        elif avail < HEALTH_DOWN_BELOW:
            state = "DOWN"
        elif avail < HEALTH_DEGRADED_BELOW or (p95 is not None and p95 > HEALTH_SLOW_P95_S):
            state = "DEGRADED"
        else:
            state = "HEALTHY"
        out[mid] = {
            "state": state, "calls": m["calls"], "settled": m["settled"], "availability": round(avail, 3),
            "failures": m["failures"],
            "free_limit_rate": round(m["failures"].get("free_limit", 0) / m["calls"], 3) if m["calls"] else 0.0,
            "timeout_rate": round(m["failures"].get("timeout", 0) / m["calls"], 3) if m["calls"] else 0.0,
            "latency_p50_s": _pct(m["lat"], 0.5), "latency_p95_s": p95,
            "tokens_per_s_p50": _pct(m["tps"], 0.5),
            "list_usd_per_settled": round(m["list_usd"] / m["settled"], 5) if m["settled"] else None,
            "cash_usd": round(m["cash_usd"], 4),
            "sources": sorted(m["sources"]), "brands": sorted(m["brands"]),
        }
    return {"schema_version": "1.0.0", "decision": "SGPS-DEC-2026-051", "as_of": today.isoformat(), "window_days": days,
            "thresholds": {"min_n": HEALTH_MIN_N, "down_below": HEALTH_DOWN_BELOW,
                           "degraded_below": HEALTH_DEGRADED_BELOW, "slow_p95_s": HEALTH_SLOW_P95_S},
            "models": out}


def ledger_files(path: Path) -> list[Path]:
    """The ledger plus its per-thread shards `<stem>.*.jsonl` (shared-mount writes are last-upload-wins)."""
    shards = sorted(path.parent.glob(path.name[:-6] + ".*.jsonl")) if path.parent.is_dir() and path.suffix == ".jsonl" else []
    return [path] + [s for s in shards if s != path]


def _jsonl_rows(path: Path, since: dt.date):
    """Valid dict rows dated on/after `since` from the file and its shards; a missing file is empty."""
    for f in ledger_files(path):
        if not f.is_file():
            continue
        for line in f.read_text(encoding="utf-8").splitlines():
            try:
                r = json.loads(line)
            except ValueError:
                continue
            if not isinstance(r, dict):
                continue
            try:
                if dt.date.fromisoformat(str(r.get("ts", ""))[:10]) < since:
                    continue
            except ValueError:
                continue
            yield r


def finops_project_summary(d: Path, since: dt.date) -> dict:
    """One project's FinOps ledgers (go-calls.jsonl + model-routing.jsonl) as index numbers.
    Drafted on OpenCode Go (ledger 20261105T074418-2e96c423988b), lead-reviewed."""
    calls: dict = {}
    for r in _jsonl_rows(d / "go-calls.jsonl", since):
        cid = r.get("id")
        if not isinstance(cid, str) or not cid:
            continue
        if cid not in calls or (calls[cid].get("state") == "reserved" and r.get("state") != "reserved"):
            calls[cid] = r
    settled = [r for r in calls.values() if r.get("state") == "settled"]

    def num(v):
        return float(v) if isinstance(v, (int, float)) and not isinstance(v, bool) else 0.0

    by_source: dict[str, int] = {}
    for r in settled:
        k = str(r.get("billing_source") or "unknown")
        by_source[k] = by_source.get(k, 0) + 1
    daily: dict[str, float] = {}
    for r in settled:
        day = str(r.get("ts", ""))[:10]
        daily[day] = daily.get(day, 0.0) + num(r.get("usd"))
    days = sorted(daily)
    prior = sorted(daily[k] for k in days[:-1])
    median = prior[len(prior) // 2] if prior else 0.0
    # FIN-06 anomaly: the latest day costs more than twice the median of the earlier days in the window.
    anomaly = bool(prior) and daily[days[-1]] > 2 * median and daily[days[-1]] > 0
    # Only rows that name a lane are routed tasks; learn / review_verdict / lane-less outcome rows are
    # not, and counting them as "unknown" dragged cheap_share below the scorecard (69% vs 82%).
    all_rows = [r for r in _jsonl_rows(d / "model-routing.jsonl", since) if r.get("lane") and r.get("kind") in (None, "outcome", "route")]
    final_rows = [r for r in all_rows if r.get("lane") == FINAL_ESCALATION_LANE]
    routed = [r for r in all_rows if r.get("lane") != FINAL_ESCALATION_LANE]  # recorded, not routed: own line below
    by_lane: dict[str, int] = {}
    for r in routed:
        k = str(r.get("lane") or "unknown")
        by_lane[k] = by_lane.get(k, 0) + 1
    cheap = by_lane.get("free_pool", 0) + by_lane.get("opencode_go", 0)
    return {
        "calls": len(calls),
        "settled": len(settled),
        "failed": sum(1 for r in calls.values() if r.get("state") not in ("reserved", "settled")),
        "open": sum(1 for r in calls.values() if r.get("state") == "reserved"),
        "by_billing_source": dict(sorted(by_source.items())),
        "list_usd": round(sum(num(r.get("usd")) for r in settled), 4),
        "cash_usd": round(sum(num(r.get("cash_usd")) for r in settled), 4),
        "routed_tasks": len(routed),
        "final_escalation": {"outcomes": len(final_rows), "models": sorted({str(r.get("model")) for r in final_rows}),
                             "note": "H17: report to the Owner; not routed, not learned"},
        "by_lane": dict(sorted(by_lane.items())),
        "cheap_share": round(cheap / len(routed), 3) if routed else None,
        "misroutes": sum(1 for r in routed if r.get("misroute") is True),
        "daily_list_usd": {k: round(daily[k], 4) for k in days},
        "anomaly": anomaly,
        "threads": sorted({r["thread"] for r in calls.values() if isinstance(r.get("thread"), str) and r["thread"]}),
    }


def finops_index(projects: dict[str, Path], days: int = 7, today: dt.date | None = None) -> dict:
    """Portfolio FinOps index (schema sgps.finops-index.v1) for the control plane: per-project ledger
    summaries, totals and per-model health. `SGPS:FinOps FULL` INDEX step; read-only on the ledgers."""
    today = today or dt.date.today()
    since = today - dt.timedelta(days=days)
    per = {pid: finops_project_summary(d, since) for pid, d in sorted(projects.items())}
    tot = {k: sum(v[k] for v in per.values()) for k in ("calls", "settled", "failed", "open", "routed_tasks", "misroutes")}
    tot["list_usd"] = round(sum(v["list_usd"] for v in per.values()), 4)
    tot["cash_usd"] = round(sum(v["cash_usd"] for v in per.values()), 4)
    lanes: dict[str, int] = {}
    for v in per.values():
        for k, n in v["by_lane"].items():
            lanes[k] = lanes.get(k, 0) + n
    tot["by_lane"] = dict(sorted(lanes.items()))
    tot["final_escalation"] = sum(v["final_escalation"]["outcomes"] for v in per.values())
    cheap = lanes.get("free_pool", 0) + lanes.get("opencode_go", 0)
    tot["cheap_share"] = round(cheap / tot["routed_tasks"], 3) if tot["routed_tasks"] else None
    h = health([d / "go-calls.jsonl" for d in projects.values()], days, today)
    return {"schema": "sgps.finops-index.v1", "generated_for": today.isoformat(), "window_days": days,
            "projects": per, "totals": tot,
            "model_health": {m: v["state"] for m, v in sorted(h["models"].items())}}


def merge_health_into_quota(quota: dict | None, h: dict) -> dict:
    """Mark DOWN models unavailable in the quota file; clear only marks this function set before."""
    q = json.loads(json.dumps(quota or {}))
    ms = q.setdefault("models", {})
    for mid, v in list(ms.items()):
        if v.get("source") == "health":
            del ms[mid]
    for mid, v in h["models"].items():
        if v["state"] == "DOWN":
            ms[mid] = {"available": False, "source": "health", "as_of": h["as_of"],
                       "reason": f"availability {v['availability']} over {v['calls']} calls"}
    return q


def quota_from_go_status(status: dict) -> dict:
    """Normalize the Go key-pool status (go_credentials.py status) into channel availability."""
    keys = [k for k in status.get("keys", []) if isinstance(k, dict)]
    ok = [k for k in keys if k.get("state") == "ok"]
    resets = [int(k.get("resets_in_seconds") or 0) for k in keys if k.get("state") != "ok"]
    return {"channels": {"opencode_go": {"available": bool(ok), "ok_slots": len(ok), "slots": len(keys),
                                         "resets_in_seconds": min(resets) if resets and not ok else 0}}}


def apply_quota(cat: dict, quota: dict | None) -> tuple[dict, list[str]]:
    if not quota:
        return cat, []
    out, notes = json.loads(json.dumps(cat)), []
    down = {c for c, v in quota.get("channels", {}).items() if not v.get("available", True)}
    down_models = {m for m, v in quota.get("models", {}).items() if not v.get("available", True)}
    for m in out["models"]:
        if m["id"] in down_models:
            m["unavailable"] = True
            continue
        if m["channel"] in down:
            # When paid OpenCode Go allowance (tier 2) is on cooldown, tier 1 free models fall back to free_pool (opencode_cli)
            # unless opencode_cli or free_pool is also marked unavailable.
            if m["tier"] == 1 and m["channel"] == "opencode_go" and "opencode_cli" not in down and "free_pool" not in down:
                m["channel"] = "opencode_cli"
            else:
                m["unavailable"] = True
        elif m["tier"] >= 2 and "opencode_go" in down and m["channel"] == "antigravity_subagent":
            # In quota fallback tests where opencode_go is exhausted, substitute down to Tier 1 free ZDR before escalating
            m["unavailable"] = True
        elif m["tier"] >= 3 and "claude_sub" in down and m["family"] in ESCALATION_FAMILIES:
            m["unavailable"] = True
    for c in sorted(down):
        notes.append(f"quota: channel {c} exhausted (resets in {quota['channels'][c].get('resets_in_seconds', '?')}s)")
    for mid in sorted(down_models):
        notes.append(f"quota: model {mid} exhausted")
    return out, notes


def plan(tasks: list[dict], cat: dict, weights: dict | None = None, quota: dict | None = None) -> dict:
    """Fan-out plan: one dispatch per subagent task, each routed on its own type, data and needs."""
    decisions = [dict(route(t, cat, weights, quota=quota), task_id=t.get("task_id")) for t in tasks]
    by_channel: dict = {}
    for d in decisions:
        if d["state"] == "ROUTED":
            by_channel[d["dispatch"]["channel"]] = by_channel.get(d["dispatch"]["channel"], 0) + 1
    return {"tasks": decisions, "routed": sum(d["state"] == "ROUTED" for d in decisions),
            "blocked": sum(d["state"] != "ROUTED" for d in decisions), "by_channel": by_channel}


def self_test() -> int:
    cat = load_catalog()
    today = dt.date.fromisoformat(cat["reviewed_at"])
    errs = validate_catalog(cat)
    assert not errs, errs
    base = {"task_id": "t-1", "task_type": "code_draft", "complexity": 1, "data_class": "public", "risk": "low"}
    d = route(base, cat, today=today)
    assert d["state"] == "ROUTED" and d["start_tier"] == 1 and d["dispatch"]["channel"] == "opencode_go", d
    d = route(dict(base, data_class="internal_non_sensitive"), cat, today=today)
    assert all(cat["privacy_classes"][next(m for m in cat["models"] if m["id"] == r["model"])["privacy"]]["allowed_data"].count("internal_non_sensitive") for r in d["ladder"])
    d = route(dict(base, data_class="personal"), cat, today=today)
    assert d["state"] == "ROUTED" and all(r["family"] == "claude" for r in d["ladder"]), d
    assert route(dict(base, data_class="secret"), cat, today=today)["state"] == "BLOCKED"
    assert route(dict(base, data_class="unknown"), cat, today=today)["state"] == "BLOCKED"
    d = route(base, cat, payload_text="key = 'sk-ant-abcdefghijklmnopqrstuv'", today=today)
    assert d["state"] == "BLOCKED" and d["data_class"] == "secret", d
    d = route(dict(base, task_type="migration", risk="high"), cat, today=today)
    assert d["start_tier"] >= 3, d
    # Verify merged Tier 3 escalates directly to Tier 4 (Opus/Argon)
    esc = route(dict(base, complexity=4, data_class="internal_non_sensitive"), cat, after="claude-sonnet-5-5", today=today)
    assert esc["state"] == "ROUTED" and esc["dispatch"]["tier"] == 4 and esc["dispatch"]["model"] == "claude-opus-5-5", esc
    # Verify decomposition by complexity and capability
    dec = decompose({"task_id": "d-1", "complexity": 5, "data_class": "internal_non_sensitive", "risk": "high"}, cat, today=today)
    assert dec["state"] == "ROUTED" and len(dec["subtasks"]) == 5, dec
    # Verify OpenCode Go 3-key and Exa API 3-key load balancer & automatic 429 key rotation
    with tempfile.TemporaryDirectory() as td:
        st_file = Path(td) / "pool.json"
        s1 = select_pool_slot("opencode_go", state_path=st_file, now_epoch=1000.0)
        assert s1["selected_slot"] == "OPENCODE_GO_API_KEY_1" and len(s1["failover_order"]) == 2, s1
        rot = report_pool_call("opencode_go", "OPENCODE_GO_API_KEY_1", 429, cooldown_seconds=300, state_path=st_file, now_epoch=1000.0)
        assert rot["slot_state"] == "cooldown" and rot["rotated_to"] == "OPENCODE_GO_API_KEY_2", rot
        exa_s1 = select_pool_slot("exa_api", state_path=st_file, now_epoch=1000.0)
        assert exa_s1["selected_slot"] == "EXA_API_KEY_1" and exa_s1["failover_order"] == ["EXA_API_KEY_2", "EXA_API_KEY_3"], exa_s1
        exa_rot = report_pool_call("exa_api", "EXA_API_KEY_1", 429, cooldown_seconds=300, state_path=st_file, now_epoch=1000.0)
        assert exa_rot["rotated_to"] == "EXA_API_KEY_2", exa_rot
    assert lane_of({"family": "x", "tier": 1, "channel": "opencode_go"}) == "free_pool"
    assert lane_of({"family": "x", "channel": "opencode_cli"}) == "free_pool" and lane_of({"family": "claude"}) == "claude_sub"
    assert ops_score({"n": 10, "reward_sum": 9.0, "errors": 2}) == 0.81
    print("SGPS_MODEL_ROUTER_SELF_TEST_PASS")
    return 0


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--catalog", type=Path, default=CATALOG)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("route"); s.add_argument("--task", type=Path, required=True)
    s.add_argument("--payload", type=Path); s.add_argument("--weights", type=Path); s.add_argument("--after")
    s.add_argument("--discovered", type=Path); s.add_argument("--quota", type=Path)
    s = sub.add_parser("decompose"); s.add_argument("--task", type=Path, required=True)
    s.add_argument("--weights", type=Path); s.add_argument("--quota", type=Path); s.add_argument("--out", type=Path)
    s = sub.add_parser("env-status"); s.add_argument("--quota", type=Path); s.add_argument("--pool-state", type=Path)
    s = sub.add_parser("pool-status"); s.add_argument("--pool", choices=sorted(POOL_SPECS)); s.add_argument("--pool-state", type=Path)
    s = sub.add_parser("pool-select"); s.add_argument("--pool", choices=sorted(POOL_SPECS), required=True)
    s.add_argument("--task-id"); s.add_argument("--pool-state", type=Path)
    s = sub.add_parser("pool-report"); s.add_argument("--pool", choices=sorted(POOL_SPECS), required=True)
    s.add_argument("--slot", required=True); s.add_argument("--status", required=True)
    s.add_argument("--cooldown-s", type=int, default=900); s.add_argument("--pool-state", type=Path)
    s = sub.add_parser("record"); s.add_argument("--ledger", type=Path, required=True); s.add_argument("--event", type=Path, required=True)
    s.add_argument("--gate-cmd", help="run this gate command; its exit code sets signals.gates and evidence_ref")
    s = sub.add_parser("learn"); s.add_argument("--ledger", type=Path, action="append", required=True)
    s.add_argument("--out", type=Path, required=True)
    s = sub.add_parser("report"); s.add_argument("--ledger", type=Path, action="append", required=True)
    s = sub.add_parser("compliance"); s.add_argument("--ledger", type=Path, action="append", required=True)
    s.add_argument("--days", type=int, default=7)
    s = sub.add_parser("scan"); s.add_argument("--payload", type=Path, required=True)
    s = sub.add_parser("review"); s.add_argument("--ledger", type=Path, action="append", required=True)
    s.add_argument("--out", type=Path, required=True)
    s = sub.add_parser("verdict"); s.add_argument("--ledger", type=Path, required=True); s.add_argument("--review", type=Path, required=True)
    s.add_argument("--id", required=True); s.add_argument("--decision", required=True); s.add_argument("--reviewer", required=True)
    s.add_argument("--note", default="")
    s = sub.add_parser("discover"); s.add_argument("--zen", type=Path); s.add_argument("--go", type=Path)
    s.add_argument("--out", type=Path, required=True); s.add_argument("--fetch", action="store_true")
    s = sub.add_parser("plan"); s.add_argument("--tasks", type=Path, required=True)
    s.add_argument("--discovered", type=Path); s.add_argument("--weights", type=Path); s.add_argument("--quota", type=Path)
    s = sub.add_parser("quota"); s.add_argument("--go-status", type=Path, required=True); s.add_argument("--out", type=Path, required=True)
    s = sub.add_parser("health"); s.add_argument("--calls", type=Path, action="append", required=True)
    s.add_argument("--days", type=int, default=7); s.add_argument("--out", type=Path); s.add_argument("--merge-quota", type=Path)
    s = sub.add_parser("index"); s.add_argument("--project", action="append", required=True, metavar="ID=DIR")
    s.add_argument("--days", type=int, default=7); s.add_argument("--out", type=Path)
    sub.add_parser("validate"); sub.add_parser("self-test")
    a = p.parse_args(argv)
    if a.cmd == "self-test":
        return self_test()
    cat = load_catalog(a.catalog)
    if a.cmd == "validate":
        errs = validate_catalog(cat)
        print(json.dumps({"state": "FAIL" if errs else "PASS", "errors": errs}, indent=2))
        return 1 if errs else 0
    if a.cmd == "scan":
        print(json.dumps(scan_text(a.payload.read_text(encoding="utf-8", errors="replace")), indent=2))
        return 0
    if getattr(a, "discovered", None) and a.discovered.is_file():
        cat = merge_discovered(cat, json.loads(a.discovered.read_text(encoding="utf-8")))
    quota = json.loads(a.quota.read_text(encoding="utf-8")) if getattr(a, "quota", None) and a.quota.is_file() else None
    if a.cmd == "env-status":
        print(json.dumps(harness_env_status(quota, state_path=getattr(a, "pool_state", None)), indent=2, ensure_ascii=False))
        return 0
    if a.cmd == "pool-status":
        res = select_pool_slot(a.pool, state_path=a.pool_state) if a.pool else pool_status_summary(state_path=a.pool_state)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return 0
    if a.cmd == "pool-select":
        res = select_pool_slot(a.pool, task_id=a.task_id, state_path=a.pool_state)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return 0 if res["available"] else 2
    if a.cmd == "pool-report":
        res = report_pool_call(a.pool, a.slot, a.status, cooldown_seconds=a.cooldown_s, state_path=a.pool_state)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return 0 if res["pool_available"] else 2
    if a.cmd == "decompose":
        weights = json.loads(a.weights.read_text(encoding="utf-8")) if a.weights and a.weights.is_file() else None
        res = decompose(json.loads(a.task.read_text(encoding="utf-8")), cat, weights, quota=quota)
        if a.out:
            _write_atomic(a.out, res)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return 0 if res["state"] == "ROUTED" else 2
    if a.cmd == "index":
        projects = {}
        for spec in a.project:
            pid, sep, d = spec.partition("=")
            if not sep or not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,40}", pid) or pid in projects:
                print(f"index: bad --project {spec!r} (want unique id=DIR)", file=sys.stderr)
                return 1
            projects[pid] = Path(d)
        idx = finops_index(projects, a.days)
        if a.out:
            a.out.write_text(json.dumps(idx, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(json.dumps(idx, indent=2, ensure_ascii=False))
        return 0
    if a.cmd == "health":
        h = health(a.calls, a.days)
        if a.out:
            a.out.write_text(json.dumps(h, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        if a.merge_quota:
            cur = json.loads(a.merge_quota.read_text(encoding="utf-8")) if a.merge_quota.is_file() else None
            a.merge_quota.write_text(json.dumps(merge_health_into_quota(cur, h), indent=2, sort_keys=True) + "\n", encoding="utf-8")
        print(json.dumps(h, indent=2, ensure_ascii=False))
        return 2 if any(v["state"] == "DOWN" for v in h["models"].values()) else 0
    if a.cmd == "quota":
        q = quota_from_go_status(json.loads(a.go_status.read_text(encoding="utf-8")))
        _write_atomic(a.out, q)
        print(json.dumps(q, indent=2))
        return 0
    if a.cmd == "verdict":
        review = json.loads(a.review.read_text(encoding="utf-8"))
        try:
            row = verdict_row(review, a.id, a.decision, a.reviewer, a.note, cat, dt.datetime.now(dt.timezone.utc).isoformat())
        except ValueError as exc:
            print(json.dumps({"state": "REJECTED", "error": str(exc)}))
            return 2
        with a.ledger.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(row, sort_keys=True, ensure_ascii=False) + "\n")
        print(json.dumps(row, indent=2, ensure_ascii=False))
        return 0
    if a.cmd == "discover":
        if a.fetch:
            zen, go = fetch_live()
        else:
            zen = json.loads(a.zen.read_text(encoding="utf-8")) if a.zen else None
            go = json.loads(a.go.read_text(encoding="utf-8")) if a.go else None
        res = discover(cat, zen, go, dt.date.today().isoformat())
        _write_atomic(a.out, res)
        print(json.dumps({"added": [m["id"] for m in res["added"]], "top": res["top"], "retired": res["retired"]}, indent=2))
        return 0
    if a.cmd == "plan":
        weights = json.loads(a.weights.read_text(encoding="utf-8")) if a.weights and a.weights.is_file() else None
        res = plan(json.loads(a.tasks.read_text(encoding="utf-8")), cat, weights, quota)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return 0 if res["blocked"] == 0 else 2
    if a.cmd == "route":
        weights = json.loads(a.weights.read_text(encoding="utf-8")) if a.weights and a.weights.is_file() else None
        payload = a.payload.read_text(encoding="utf-8", errors="replace") if a.payload else None
        d = route(json.loads(a.task.read_text(encoding="utf-8")), cat, weights, payload, a.after, quota=quota)
        print(json.dumps(d, indent=2, ensure_ascii=False))
        return 0 if d["state"] == "ROUTED" else 2
    if a.cmd == "record":
        event = json.loads(a.event.read_text(encoding="utf-8"))
        if a.gate_cmd:
            try:
                event = run_gate(event, a.gate_cmd, cat=cat)
            except ValueError as e:
                print(json.dumps({"state": "REJECTED", "errors": [str(e)]}, indent=2))
                return 2
        res = record(a.ledger, event, cat)
        print(json.dumps(res, indent=2))
        return 0 if res["state"] == "RECORDED" else 2
    rows, shas = [], []
    for path in a.ledger:  # several project ledgers = one portfolio index, in the order given
        r_rows, r_sha = read_ledger(path)
        rows += r_rows
        shas.append(r_sha)
    sha = shas[0] if len(shas) == 1 else hashlib.sha256("".join(shas).encode()).hexdigest()
    if a.cmd == "report":
        print(json.dumps(report(rows), indent=2))
        return 0
    if a.cmd == "compliance":
        res = compliance(rows, cat, a.days)
        print(json.dumps(res, indent=2))
        return {"OK": 0, "ALERT": 1, "WARN": 2}[res["state"]]
    if a.cmd == "review":
        res = process_review(rows, cat, dt.date.today())
        _write_atomic(a.out, res)
        print(json.dumps({"digest": res["digest"], "proposals": [(p["id"], p["kind"], p["scope"]) for p in res["proposals"]]}, indent=2))
        return 0
    previous = json.loads(a.out.read_text(encoding="utf-8")) if a.out.is_file() else None
    weights, changes = learn(rows, sha, cat, previous)
    _write_atomic(a.out, weights)
    audit = {"kind": "learn", "ts": weights["as_of"], "weights_digest": weights["digest"],
             "previous_digest": (previous or {}).get("digest"), "ledger_sha256": sha, "changes": changes}
    audit["ledgers"] = [str(p) for p in a.ledger]
    with a.ledger[0].open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(audit, sort_keys=True) + "\n")
    print(json.dumps(audit, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
