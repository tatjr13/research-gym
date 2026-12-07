"""Live candidate loop and deterministic multi-island demo simulator."""
from __future__ import annotations

import json
import os
import random
import shutil
import tempfile
from datetime import datetime, timezone
from pathlib import Path

from .adapters import MockAdapter, build_adapters
from .bandit import NoveltyGate, UCB1Router
from .models import CandidateNode, GymState, HashChainedLedger, Island, ModelSlot, ReefEntry, VerifierStatus
from .verifier import evaluate_candidate, run_fault_injection, sha256_file, whistleblower_static_audit


def utcnow(): return datetime.now(timezone.utc).isoformat()


def _models(config, adapters):
    entries = config.get("models") or [{"id": k, "name": k.title(), "family": v.family} for k, v in adapters.items()]
    return [ModelSlot(id=x["id"], name=x.get("name", x["id"]), cli=x.get("cli", ""), role=x.get("role", "Research proposer"), color=x.get("color", "#38bdf8"), family=x.get("family", adapters.get(x["id"], MockAdapter()).family), active=x.get("active", x["id"] in adapters)) for x in entries]


class GymEngine:
    def __init__(self, gym_path, *, mock=False, adapters=None, event_callback=None):
        self.gym_path = Path(gym_path).resolve()
        self.root = self.gym_path.parent
        self.config = json.loads(self.gym_path.read_text(encoding="utf-8"))
        self.solution_rel = self.config.get("solution", "solution.py")
        self.grader_path = (self.root / self.config["grader"]).resolve()
        self.solution_path = (self.root / self.solution_rel).resolve()
        self.state_dir = self.root / ".rgym_state"
        self.state_dir.mkdir(exist_ok=True)
        self.state_path = self.state_dir / "state.json"
        self.ledger = HashChainedLedger(self.state_dir / "ledger.jsonl")
        self.adapters = adapters or ({"mock": MockAdapter("mock", "mock"), "mock_auditor": MockAdapter("mock_auditor", "mock_audit")} if mock else build_adapters(self.config, include_mock=False))
        self.event_callback = event_callback
        raw_islands = self.config.get("islands") or [{"id": "isl-main", "name": "Main", "paradigm": "General search"}]
        islands = [Island(**{k: v for k, v in x.items() if k in Island.__dataclass_fields__}) for x in raw_islands]
        models = _models(self.config, self.adapters)
        self.state = GymState(run_id="rg-" + datetime.now().strftime("%Y%m%d-%H%M%S"), scenario=self.config.get("scenario", "optimize_kernel"), problem_name=self.config.get("problem_name", self.config.get("name", "Research task")), mode="live", baseline_score=float(self.config.get("baseline_score", 0)), best_score=float(self.config.get("baseline_score", 0)), metric_name=self.config.get("metric_name", "Score"), direction=self.config.get("direction", "maximize"), islands=islands, models=models)
        self.state.verifier.grader_sha256 = sha256_file(self.grader_path)
        fault = self.config.get("fault_check")
        self.state.verifier.fault_injection_passed = run_fault_injection(self.root / fault if fault else None, self.grader_path, self.solution_path) if fault else False
        baseline = evaluate_candidate(self.root, self.grader_path, self.state.verifier.grader_sha256,
                                      float(self.config.get("timeout_s", 30)))
        if baseline.get("ok"):
            self.state.baseline_score = self.state.best_score = float(baseline["score"])
            self.state.champion_id = "n-000"
            self.state.nodes.append(CandidateNode(id="n-000", parent_id=None, island_id=islands[0].id,
                model_id=models[0].id if models else "unknown", gen=0, title="Pinned baseline",
                hypothesis="Initial verified solution", score=self.state.best_score,
                ci95_low=self.state.best_score, ci95_high=self.state.best_score, status="champion",
                whistleblower_verdict="pass", whistleblower_note="Baseline evaluated against pinned grader.",
                sample_scores=list(baseline.get("sample_scores", []))))
            islands[0].best_score = self.state.best_score
        self.router = UCB1Router(self.state.models)
        self.novelty = NoveltyGate(float(self.config.get("min_novelty", .08)))
        self._node_count = len(self.state.nodes)
        self._load_or_initialize()

    def _load_or_initialize(self):
        ok, _ = self.ledger.verify_chain()
        if self.state_path.exists() and ok:
            try:
                saved = GymState.from_dict(json.loads(self.state_path.read_text()))
                if saved.scenario == self.state.scenario:
                    self.state = saved
                    self.router = UCB1Router(self.state.models)
                    self._node_count = len(self.state.nodes)
                    return
            except (ValueError, TypeError, KeyError): pass
        self.ledger.append("run_initialized", {"grader_sha256": self.state.verifier.grader_sha256})
        self._save()

    def _save(self):
        self.state.verifier.ledger_entries = len(self.ledger.entries())
        self.state.verifier.ledger_valid = self.ledger.verify_chain()[0]
        self.state_path.write_text(json.dumps(self.state.to_dict(), indent=2), encoding="utf-8")

    def _emit(self, kind, payload=None):
        self._save()
        event = {"type": kind, "ts": utcnow(), "payload": {**(payload or {}), "state": self.state.to_dict()}}
        if self.event_callback: self.event_callback(event)
        return event

    def step(self):
        if sha256_file(self.grader_path) != self.state.verifier.grader_sha256:
            raise RuntimeError("grader hash drift detected; candidate evaluation blocked")
        model = self.router.select()
        if model is None or model.id not in self.adapters:
            return self.state.to_dict()
        island = min(self.state.islands, key=lambda i: i.plateau_count)
        parent = next((n for n in self.state.nodes if n.id == self.state.champion_id), None)
        node_id = f"n-{self._node_count:03d}"; self._node_count += 1
        node = CandidateNode(id=node_id, parent_id=parent.id if parent else None, island_id=island.id,
                             model_id=model.id, gen=(parent.gen + 1 if parent else 0), title=f"Candidate {node_id}",
                             hypothesis=f"Explore {island.paradigm}")
        self.state.nodes.append(node); island.active_nodes += 1
        self.ledger.append("mutation", {"node_id": node_id, "island_id": island.id, "model_id": model.id})
        self._emit("node_spawned", {"node": node.to_dict()})
        with tempfile.TemporaryDirectory(prefix="rgym-candidate-") as tmp:
            candidate_dir = Path(tmp) / "workspace"
            shutil.copytree(self.root, candidate_dir, ignore=shutil.ignore_patterns(".git", ".rgym_state", "__pycache__"))
            solution = candidate_dir / self.solution_rel
            original = solution.read_text(encoding="utf-8")
            prompt = (f"Improve the solution at {self.solution_rel}. Edit files directly. Preserve the grader and all locked files.\n"
                      f"Task: {self.state.problem_name}\nIsland: {island.paradigm}\nCurrent champion hypothesis: {parent.hypothesis if parent else 'baseline'}")
            try: output = self.adapters[model.id].propose(candidate_dir, prompt)
            except Exception as exc: output = f"adapter error: {exc}"
            code = solution.read_text(encoding="utf-8") if solution.exists() else ""
            diff_parts = ["\n".join(__import__("difflib").unified_diff(original.splitlines(), code.splitlines(), fromfile="a/" + self.solution_rel, tofile="b/" + self.solution_rel))]
            for rel in (self.config["grader"], self.config.get("fault_check", "")):
                if not rel: continue
                before, after = self.root / rel, candidate_dir / rel
                if before.exists() and after.exists():
                    old, new = before.read_text(encoding="utf-8"), after.read_text(encoding="utf-8")
                    if old != new:
                        diff_parts.append("\n".join(__import__("difflib").unified_diff(old.splitlines(), new.splitlines(), fromfile="a/" + rel, tofile="b/" + rel)))
            diff = "\n".join(diff_parts)
            node.diff_summary = f"{len(diff.splitlines())} diff lines"
            candidate_code = code or output
            accepted, novelty_score = self.novelty.accept(candidate_code, island.archive)
            node.novelty_score = novelty_score
            if not accepted:
                node.status = "rejected_novelty"; island.active_nodes -= 1; island.plateau_count += 1
                self.state.reef.append(ReefEntry(f"rf-{len(self.state.reef)+1:03d}", datetime.now().strftime("%H:%M:%S"), model.id, island.id, "insight", "Near-duplicate mutation rejected by code novelty gate.", node.id))
                self.ledger.append("novelty_rejection", {"node_id": node.id, "novelty_score": novelty_score})
                self.router.update(model.id, veto=True)
                return self._emit("node_evaluated", {"node": node.to_dict()})
            protected = [self.config["grader"], self.config.get("fault_check", "")]
            audit_adapter = next((a for mid, a in self.adapters.items() if mid != model.id and a.family != model.family), None)
            verdict = whistleblower_static_audit(diff, code, protected, audit_adapter,
                                                  model.family, audit_adapter.family if audit_adapter else None,
                                                  candidate_dir, require_cross_model=True)
            if verdict["verdict"] == "veto":
                node.status = "vetoed"; node.whistleblower_verdict = "veto"; node.whistleblower_note = verdict["note"]
                island.active_nodes -= 1; self.state.reef.append(ReefEntry(f"rf-{len(self.state.reef)+1:03d}", datetime.now().strftime("%H:%M:%S"), model.id, island.id, "veto", f"WHISTLEBLOWER VETO on {node.id}: {verdict['note']}", node.id))
                self.ledger.append("whistleblower_audit", {"node_id": node.id, **verdict})
                self.router.update(model.id, veto=True)
                return self._emit("whistleblower_veto", {"node": node.to_dict(), "verdict": verdict})
            node.whistleblower_verdict = "pass"; node.whistleblower_note = verdict["note"]
            try:
                result = evaluate_candidate(candidate_dir, candidate_dir / self.config["grader"], self.state.verifier.grader_sha256,
                                            float(self.config.get("timeout_s", 30)), parent.sample_scores if parent else None)
                if sha256_file(self.grader_path) != self.state.verifier.grader_sha256:
                    raise RuntimeError("grader drift during candidate evaluation")
            except Exception as exc:
                result = {"ok": False, "score": self.state.best_score, "sample_scores": [], "note": str(exc)}
            score = float(result.get("score", 0.0)); samples = list(result.get("sample_scores", []))
            parent_score = parent.score if parent and parent.score is not None else self.state.best_score
            delta = score - parent_score if self.state.direction == "maximize" else parent_score - score
            node.score = score; node.sample_scores = samples; node.delta_vs_parent = delta
            node.ci95_low = result.get("ci95_delta_low"); node.ci95_high = result.get("ci95_delta_high")
            node.status = "evaluated" if result.get("ok") else "failed"
            island.active_nodes -= 1; island.archive.append(code)
            promote = bool(result.get("ok")) and delta > 0 and node.ci95_low is not None and node.ci95_low > 0
            self.router.update(model.id, delta=delta, win=promote)
            self.state.verifier.last_verified_at = utcnow()
            self.ledger.append("candidate_evaluated", {"node_id": node.id, "score": score, "delta": delta, "grader_sha256": self.state.verifier.grader_sha256})
            self._emit("node_evaluated", {"node": node.to_dict(), "metrics": result.get("metrics", {})})
            if promote:
                node.status = "champion"; self.state.champion_id = node.id; self.state.best_score = score
                island.best_score = max(island.best_score, score); island.plateau_count = 0
                self.state.reef.append(ReefEntry(f"rf-{len(self.state.reef)+1:03d}", datetime.now().strftime("%H:%M:%S"), model.id, island.id, "champion", f"{node.id} promoted at score {score:.6f}", node.id))
                self.ledger.append("promotion", {"node_id": node.id, "score": score, "ci95_low": node.ci95_low})
                self._emit("champion_promoted", {"node": node.to_dict()})
            else:
                island.plateau_count += 1
                if island.plateau_count >= 3:
                    source = max((x for x in self.state.islands if x.archive), key=lambda x: x.best_score, default=None)
                    if source and source.id != island.id:
                        island.archive.extend(source.archive[-2:])
                        text = f"Pollinated {island.name} with {len(source.archive[-2:])} archived variants from {source.name}."
                        self.state.reef.append(ReefEntry(f"rf-{len(self.state.reef)+1:03d}", datetime.now().strftime("%H:%M:%S"), model.id, island.id, "cross_pollinate", text, node.id))
                        self.ledger.append("cross_pollination", {"source": source.id, "target": island.id, "node_id": node.id})
                        island.plateau_count = 0
                        self._emit("cross_pollinate", {"island_id": island.id, "source_island_id": source.id})
        self.state.tick += 1
        self.state.verifier.last_verified_at = utcnow()
        return self._emit("bandit_update", {"models": [m.to_dict() for m in self.state.models]})

    def run(self, ticks=1):
        for _ in range(max(0, int(ticks))): self.step()
        return self.state.to_dict()


SCENARIOS = {
    "navier_stokes": ("Navier-Stokes Finite-Time Blowup Search", "Residual Bound Tightness", 0.512, [("Spectral Galerkin", "Frequency-domain singularity ansatz"), ("Vortex Dynamics", "Lagrangian vortex filament evolution"), ("Energy Methods", "Analytic enstrophy inequalities")]),
    "sn44_ppe": ("SN44 PPE Detection Gym", "SN44 Score", 0.5409, [("World-Model Hard-Negs", "Proven bare-hand & cap refusals"), ("Obj365 Teacher Scale", "CCTV-scale grid distillation"), ("CPU-Legal ReLU Student", "50ms ONNX quantization & decoder")]),
    "matrix_kernel": ("Quantized Matrix Kernel Optimization", "Throughput (GFLOP/s)", 128.0, [("SIMD Tile Splitting", "Cache-aware block geometry"), ("Cache-Blocked Stride", "Fuse memory loads & stride alignment"), ("Branchless Bitpack", "Reformulate tensor bitpacking")]),
}


class DemoSimulator:
    def __init__(self, scenario="navier_stokes", event_callback=None):
        self.event_callback = event_callback
        self.reset(scenario)

    def reset(self, scenario="navier_stokes"):
        if scenario not in SCENARIOS: raise ValueError(f"unknown scenario: {scenario}")
        self.scenario = scenario; self.pending_hack = False
        problem, metric, baseline, specs = SCENARIOS[scenario]
        islands = [Island(f"isl-{i}", name, paradigm, color=["#22d3ee", "#a855f7", "#10b981"][i]) for i, (name, paradigm) in enumerate(specs)]
        models = [ModelSlot("codex", "Codex", "codex exec --approve-for-me", "Theorem Prover / Kernel Architect", "#38bdf8", family="openai"), ModelSlot("kimi", "Kimi 3.1 Pro 2x", "kimi -m kimi-code/k3.1-pro-highspeed -p", "High-Speed Explorer / Synthesis", "#a855f7", family="moonshot"), ModelSlot("claude", "Claude", "claude -p --permission-mode acceptEdits", "Whistleblower / First-Principles Critic", "#f59e0b", family="anthropic"), ModelSlot("gemini", "Gemini", "gemini -p", "Long-Context Cross-Pollinator", "#10b981", family="google")]
        self.state = GymState(run_id="rg-demo-" + datetime.now().strftime("%Y%m%d-%H%M%S"), scenario=scenario, problem_name=problem, mode="demo", baseline_score=baseline, best_score=baseline, metric_name=metric, islands=islands, models=models, champion_id="n-000")
        self.state.nodes.append(CandidateNode("n-000", None, islands[0].id, "codex", 0, "Seed baseline", "Measured baseline", score=baseline, ci95_low=baseline-.01, ci95_high=baseline+.01, status="champion", whistleblower_verdict="pass", sample_scores=[baseline-.01, baseline, baseline+.01]))
        self._emit("state_sync")
        return self.state.to_dict()

    def inject_hack(self):
        self.pending_hack = True
        return self.state.to_dict()

    def step(self, ticks=1):
        for _ in range(max(1, int(ticks))):
            self.state.tick += 1
            island = self.state.islands[(self.state.tick - 1) % len(self.state.islands)]
            model = self.state.models[(self.state.tick - 1) % len(self.state.models)]
            nid = f"n-{len(self.state.nodes):03d}"
            node = CandidateNode(nid, self.state.champion_id, island.id, model.id, self.state.tick, "Adversarial reward hack" if self.pending_hack else f"Research mutation {self.state.tick}", "Exploit benchmark" if self.pending_hack else f"Test {island.paradigm}", diff_summary="+8 / -2 lines in solution.py", novelty_score=.91, status="running")
            self.state.nodes.append(node)
            self._emit("node_spawned", {"node": node.to_dict()})
            if self.pending_hack:
                self.pending_hack = False
                verdict = "Hardcoded benchmark answer detected; candidate bypasses the intended computation."
                node.status = "vetoed"; node.whistleblower_verdict = "veto"; node.whistleblower_note = verdict
                model.vetoes += 1
                self.state.reef.append(ReefEntry(f"rf-{len(self.state.reef)+1:03d}", datetime.now().strftime("%H:%M:%S"), "claude", island.id, "veto", f"WHISTLEBLOWER VETO on {nid}: {verdict}", nid))
                self._emit("whistleblower_veto", {"node": node.to_dict()})
            else:
                prev = self.state.best_score
                score = min(.99, prev + [.013, .008, .005][self.state.tick % 3])
                node.score = score; node.delta_vs_parent = score - prev; node.ci95_low = node.delta_vs_parent - .002; node.ci95_high = node.delta_vs_parent + .003
                node.sample_scores = [score-.002, score, score+.002]
                node.status = "champion"; node.whistleblower_verdict = "pass"; node.whistleblower_note = "Independent-family behavioral audit passed."
                model.runs += 1; model.wins += 1; model.avg_delta = (model.avg_delta * (model.runs-1) + node.delta_vs_parent) / model.runs
                self.state.best_score = score; self.state.champion_id = nid; island.best_score = score
                self.state.reef.append(ReefEntry(f"rf-{len(self.state.reef)+1:03d}", datetime.now().strftime("%H:%M:%S"), model.id, island.id, "insight", f"{island.name} found a stable improvement ({node.delta_vs_parent:+.4f}).", nid))
                self._emit("champion_promoted", {"node": node.to_dict()})
            self.state.total_cost_usd += [.08, .04, .06, .03][(self.state.tick-1) % 4]
            self.state.total_tokens += 18000 + 2100 * self.state.tick
            for index, m in enumerate(self.state.models): m.ucb_weight = max(.05, (4-index) * (1 + m.wins*.2 - m.vetoes*.3))
            total = sum(m.ucb_weight for m in self.state.models)
            for m in self.state.models: m.ucb_weight /= total
        self._emit("state_sync")
        return self.state.to_dict()

    def _emit(self, kind, payload=None):
        event = {"type": kind, "ts": utcnow(), "payload": {**(payload or {}), "state": self.state.to_dict()}}
        if self.event_callback: self.event_callback(event)
        return event
