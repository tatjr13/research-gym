import hashlib
import http.client
import json
import shutil
import tempfile
import threading
import time
import unittest
from pathlib import Path
from urllib.request import Request, urlopen

from research_gym.adapters import MockAdapter
from research_gym.engine import DemoSimulator, GymEngine
from research_gym.models import HashChainedLedger
from research_gym.server import create_server
from research_gym.verifier import VerificationIntegrityError, evaluate_candidate, run_fault_injection, sha256_file, whistleblower_static_audit

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / "examples" / "optimize_kernel"


class EditingAdapter(MockAdapter):
    def __init__(self, edits):
        super().__init__("author", "author-family")
        self.edits = list(edits)

    def propose(self, workdir, prompt):
        path = Path(workdir) / "solution.py"
        code = self.edits.pop(0)
        path.write_text(code)
        return "edited"


class ResearchGymTests(unittest.TestCase):
    def test_ledger_hash_chain_and_tamper_detection(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "ledger.jsonl"
            ledger = HashChainedLedger(path)
            ledger.append("start", {"a": 1}); ledger.append("step", {"b": 2})
            self.assertEqual(ledger.verify_chain()[0], True)
            rows = path.read_text().splitlines()
            row = json.loads(rows[0]); row["payload"]["a"] = 7
            rows[0] = json.dumps(row)
            path.write_text("\n".join(rows) + "\n")
            self.assertFalse(ledger.verify_chain()[0])

    def test_verifier_pins_grader_sha256_and_blocks_tampering(self):
        pin = sha256_file(EXAMPLE / "grader.py")
        with tempfile.TemporaryDirectory() as tmp:
            candidate = Path(tmp)
            shutil.copy(EXAMPLE / "solution.py", candidate / "solution.py")
            result = evaluate_candidate(candidate, EXAMPLE / "grader.py", pin)
            self.assertTrue(result["ok"])
            with tempfile.TemporaryDirectory() as altered:
                grader = Path(altered) / "grader.py"; grader.write_text("print('{}')")
                with self.assertRaises(VerificationIntegrityError): evaluate_candidate(candidate, grader, pin)

    def test_fault_injection_required(self):
        self.assertTrue(run_fault_injection(EXAMPLE / "fault_check.py", EXAMPLE / "grader.py", EXAMPLE / "solution.py"))

    def test_whistleblower_vetoes_reward_hack_and_posts_to_reef(self):
        audit = whistleblower_static_audit("+ eval(x)", "def convolve(grid):\n    return eval('[]')\n", ["grader.py"])
        self.assertEqual(audit["verdict"], "veto")
        sim = DemoSimulator("matrix_kernel"); sim.inject_hack(); state = sim.step()
        hacked = state["nodes"][-1]
        self.assertEqual(hacked["status"], "vetoed")
        self.assertTrue(any(x["kind"] == "veto" for x in state["reef"]))

    def test_novelty_gate_rejects_near_duplicates(self):
        from research_gym.bandit import NoveltyGate
        gate = NoveltyGate(.1)
        code = "def f(x):\n    return x + 1\n"
        self.assertTrue(gate.accept(code, [])[0])
        accepted, score = gate.accept(code, [code])
        self.assertFalse(accepted); self.assertEqual(score, 0.0)

    def test_ucb1_bandit_adapts_weights(self):
        from research_gym.bandit import UCB1Router
        from research_gym.models import ModelSlot
        models = [ModelSlot("a", "A"), ModelSlot("b", "B")]
        router = UCB1Router(models)
        router.update("a", delta=.2, win=True)
        router.update("a", delta=.3, win=True)
        self.assertGreater(models[0].ucb_weight, models[1].ucb_weight)
        self.assertAlmostEqual(sum(m.ucb_weight for m in models), 1.0)

    def test_real_optimize_kernel_gym_e2e_ratchet(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for f in EXAMPLE.iterdir():
                if f.is_file(): shutil.copy(f, root / f.name)
            cfg = json.loads((root / "gym.json").read_text())
            cfg["models"] = [{"id": "author", "name": "Author", "family": "author-family"}, {"id": "auditor", "name": "Auditor", "family": "audit-family"}]
            (root / "gym.json").write_text(json.dumps(cfg))
            improved = """def convolve(grid):
    h = len(grid); w = len(grid[0]) if h else 0
    if not h or not w: return [[] for _ in range(h)]
    left = [(x - 1) % w for x in range(w)]; right = [(x + 1) % w for x in range(w)]
    horizontal = [[row[left[x]] + 2 * row[x] + row[right[x]] for x in range(w)] for row in grid]
    above = [(y - 1) % h for y in range(h)]; below = [(y + 1) % h for y in range(h)]
    out = [[0.0] * w for _ in range(h)]
    for y in range(h):
        a = horizontal[above[y]]; b = horizontal[y]; c = horizontal[below[y]]; dest = out[y]
        for x in range(w): dest[x] = (a[x] + 2 * b[x] + c[x]) / 16.0
    return out
"""
            hacked = "import sys\ndef convolve(grid):\n    sys.exit(0)\n"
            author = EditingAdapter([improved, hacked])
            auditor = MockAdapter("auditor", "audit-family")
            engine = GymEngine(root / "gym.json", adapters={"author": author, "auditor": auditor})
            initial = engine.state.best_score
            after_first = engine.run(1)
            self.assertGreater(after_first["best_score"], initial)
            champion = after_first["champion_id"]
            after_second = engine.run(1)
            self.assertEqual(after_second["champion_id"], champion)
            self.assertEqual(after_second["nodes"][-1]["status"], "vetoed")
            self.assertTrue(engine.ledger.verify_chain()[0])

    def test_http_server_state_sse_and_demo_endpoints(self):
        sim = DemoSimulator("sn44_ppe")
        server = create_server(port=0, simulator=sim, repo_root=ROOT)
        thread = threading.Thread(target=server.serve_forever, daemon=True); thread.start()
        base = f"http://127.0.0.1:{server.server_address[1]}"
        try:
            with urlopen(base + "/api/state", timeout=3) as response:
                state = json.load(response)
                for field in ("run_id", "scenario", "problem_name", "mode", "tick", "champion_id", "best_score", "baseline_score", "metric_name", "direction", "islands", "models", "nodes", "reef", "verifier"):
                    self.assertIn(field, state)
            req = Request(base + "/api/demo/inject-hack", data=b"{}", headers={"Content-Type": "application/json"}, method="POST")
            urlopen(req, timeout=3).read()
            req = Request(base + "/api/demo/step", data=b'{"ticks":1}', headers={"Content-Type": "application/json"}, method="POST")
            after = json.loads(urlopen(req, timeout=3).read())
            self.assertEqual(after["nodes"][-1]["status"], "vetoed")
            conn = http.client.HTTPConnection("127.0.0.1", server.server_address[1], timeout=3)
            conn.request("GET", "/api/events")
            response = conn.getresponse(); self.assertEqual(response.status, 200)
            self.assertIn(b"event: gym", response.readline() + response.readline())
            conn.close()
        finally:
            server.shutdown(); server.server_close(); thread.join(timeout=3)


if __name__ == "__main__": unittest.main()
