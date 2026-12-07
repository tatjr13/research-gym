"""Serializable state models and an offline-verifiable append-only ledger."""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
from typing import Any


def _jsonable(value: Any) -> Any:
    if hasattr(value, "to_dict"):
        return value.to_dict()
    if isinstance(value, list):
        return [_jsonable(item) for item in value]
    if isinstance(value, dict):
        return {k: _jsonable(v) for k, v in value.items()}
    return value


@dataclass
class Island:
    id: str
    name: str
    paradigm: str
    color: str = "#22d3ee"
    best_score: float = 0.0
    active_nodes: int = 0
    plateau_count: int = 0
    archive: list[str] = field(default_factory=list)

    def to_dict(self): return asdict(self)
    @classmethod
    def from_dict(cls, data): return cls(**data)


@dataclass
class ModelSlot:
    id: str
    name: str
    cli: str = ""
    role: str = "Research proposer"
    color: str = "#38bdf8"
    runs: int = 0
    wins: int = 0
    vetoes: int = 0
    avg_delta: float = 0.0
    ucb_weight: float = 0.0
    cost_usd: float = 0.0
    active: bool = True
    family: str = "unknown"

    def to_dict(self): return asdict(self)
    @classmethod
    def from_dict(cls, data): return cls(**data)


@dataclass
class CandidateNode:
    id: str
    parent_id: str | None
    island_id: str
    model_id: str
    gen: int
    title: str
    hypothesis: str = ""
    diff_summary: str = ""
    score: float | None = None
    ci95_low: float | None = None
    ci95_high: float | None = None
    delta_vs_parent: float = 0.0
    status: str = "running"
    novelty_score: float = 1.0
    whistleblower_verdict: str = "pending"
    whistleblower_note: str = ""
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    cost_usd: float = 0.0
    sample_scores: list[float] = field(default_factory=list)

    def to_dict(self): return asdict(self)
    @classmethod
    def from_dict(cls, data): return cls(**data)


@dataclass
class ReefEntry:
    id: str
    ts: str
    author_model: str
    island_id: str
    kind: str
    text: str
    node_id: str | None = None

    def to_dict(self): return asdict(self)
    @classmethod
    def from_dict(cls, data): return cls(**data)


@dataclass
class VerifierStatus:
    grader_sha256: str = ""
    sealed_holdout_locked: bool = True
    fault_injection_passed: bool = False
    last_verified_at: str | None = None
    ledger_entries: int = 0
    ledger_valid: bool = True

    def to_dict(self): return asdict(self)
    @classmethod
    def from_dict(cls, data): return cls(**data)


@dataclass
class GymState:
    run_id: str
    scenario: str
    problem_name: str
    mode: str = "demo"
    tick: int = 0
    champion_id: str | None = None
    best_score: float = 0.0
    baseline_score: float = 0.0
    metric_name: str = "Score"
    direction: str = "maximize"
    total_cost_usd: float = 0.0
    total_tokens: int = 0
    islands: list[Island] = field(default_factory=list)
    models: list[ModelSlot] = field(default_factory=list)
    nodes: list[CandidateNode] = field(default_factory=list)
    reef: list[ReefEntry] = field(default_factory=list)
    verifier: VerifierStatus = field(default_factory=VerifierStatus)

    def to_dict(self): return _jsonable(asdict(self))
    @classmethod
    def from_dict(cls, data):
        obj = dict(data)
        obj["islands"] = [Island.from_dict(x) for x in obj.get("islands", [])]
        obj["models"] = [ModelSlot.from_dict(x) for x in obj.get("models", [])]
        obj["nodes"] = [CandidateNode.from_dict(x) for x in obj.get("nodes", [])]
        obj["reef"] = [ReefEntry.from_dict(x) for x in obj.get("reef", [])]
        obj["verifier"] = VerifierStatus.from_dict(obj.get("verifier", {}))
        return cls(**obj)


class HashChainedLedger:
    """JSONL ledger whose entry hashes commit canonical content and predecessor."""
    GENESIS = "0" * 64

    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)

    @staticmethod
    def _digest(entry: dict[str, Any]) -> str:
        payload = {k: v for k, v in entry.items() if k != "entry_hash"}
        raw = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def append(self, event: str | dict[str, Any], payload: dict[str, Any] | None = None) -> dict[str, Any]:
        ok, message = self.verify_chain()
        if not ok:
            raise ValueError(f"refusing to append to invalid ledger: {message}")
        previous = self._last_hash()
        entry = {"index": self._count(), "ts": datetime.now(timezone.utc).isoformat(),
                 "event": event, "payload": payload or {}, "prev_hash": previous}
        entry["entry_hash"] = self._digest(entry)
        with self.path.open("a", encoding="utf-8") as stream:
            stream.write(json.dumps(entry, sort_keys=True, separators=(",", ":"), ensure_ascii=False) + "\n")
        return entry

    def entries(self) -> list[dict[str, Any]]:
        if not self.path.exists(): return []
        with self.path.open(encoding="utf-8") as stream:
            return [json.loads(line) for line in stream if line.strip()]

    def _count(self) -> int:
        return len(self.entries())

    def _last_hash(self) -> str:
        rows = self.entries()
        return rows[-1]["entry_hash"] if rows else self.GENESIS

    def verify_chain(self) -> tuple[bool, str]:
        previous = self.GENESIS
        try:
            rows = self.entries()
            for i, row in enumerate(rows):
                if row.get("index") != i: return False, f"entry {i}: index mismatch"
                if row.get("prev_hash") != previous: return False, f"entry {i}: prev_hash mismatch"
                expected = self._digest(row)
                if row.get("entry_hash") != expected: return False, f"entry {i}: entry_hash mismatch"
                previous = expected
        except (OSError, json.JSONDecodeError, TypeError, KeyError) as exc:
            return False, f"ledger parse error: {exc}"
        return True, f"verified {len(rows)} entries"
