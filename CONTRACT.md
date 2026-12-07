# Research Gym — Shared Architecture & Wire Contract

**Repo:** `/home/timt/code/research-gym` (`tatjr13/research-gym`)  
**Zero-Dependency Guarantee:**
- **Backend (`research_gym/`):** Pure Python 3.10+ stdlib (`http.server`, `subprocess`, `json`, `hashlib`, `math`, `threading`, `pathlib`, `argparse`, `unittest`). Runs offline with zero required `pip install`.
- **Frontend (`web/` and mirrored `docs/`):** Pure HTML5 + CSS3 + vanilla ES6 JS + HTML5 Canvas + SVG. Zero npm/React/Vite build step. Works identically offline via `file:///.../web/index.html`, live via `research-gym serve`, and hosted on GitHub Pages (`/docs`).

---

## 1. Strict File Ownership (Zero Merge Conflicts)

| Owner | Owned Files / Directories | Forbidden to Touch |
|---|---|---|
| **Codex** (`codex exec`) | `pyproject.toml`, `research_gym/`, `examples/`, `tests/` | `web/`, `docs/`, `assets/`, `README.md`, `CONTRACT.md` |
| **Kimi 3.1 Pro 2x** (`kimi -p`) | `web/`, `docs/`, `assets/`, `README.md` | `research_gym/`, `examples/`, `tests/`, `pyproject.toml`, `CONTRACT.md` |

---

## 2. Shared HTTP + SSE Wire Schema (Served by `research_gym/server.py`, Consumed by `web/app.js`)

### Endpoints
- `GET /` → serves `web/index.html` (and static assets from `web/` or `/assets/...`)
- `GET /api/state` → returns the canonical JSON state object below (`200 application/json`, `Cache-Control: no-store`)
- `GET /api/events` → `text/event-stream` SSE stream emitting JSON events (`event: gym\ndata: <json>\n\n`), sending initial `state_sync` immediately on connect + periodic/live updates
- `POST /api/demo/step` → advances active simulation by 1 tick (`body: {"ticks": 1}` optional), returns updated state JSON
- `POST /api/demo/reset` → resets or switches scenario (`body: {"scenario": "navier_stokes"|"sn44_ppe"|"matrix_kernel"}`), returns fresh state JSON
- `POST /api/demo/inject-hack` → spawns an adversarial reward-hack candidate on the next step so the Whistleblower interception animation can be triggered on demand, returns updated state JSON

### Canonical `State` JSON Schema
```json
{
  "run_id": "rg-20261207-001",
  "scenario": "navier_stokes",
  "problem_name": "Navier-Stokes Finite-Time Blowup Search",
  "mode": "demo",
  "tick": 14,
  "champion_id": "n-011",
  "best_score": 0.9142,
  "baseline_score": 0.5120,
  "metric_name": "Residual Bound Tightness",
  "direction": "maximize",
  "total_cost_usd": 1.84,
  "total_tokens": 412800,
  "islands": [
    {
      "id": "isl-spectral",
      "name": "Spectral Galerkin",
      "paradigm": "Frequency-domain singularity ansatz",
      "color": "#22d3ee",
      "best_score": 0.9142,
      "active_nodes": 5,
      "plateau_count": 0
    }
  ],
  "models": [
    {
      "id": "codex",
      "name": "Codex",
      "cli": "codex exec --approve-for-me",
      "role": "Theorem Prover / Kernel Architect",
      "color": "#38bdf8",
      "runs": 6,
      "wins": 3,
      "vetoes": 0,
      "avg_delta": 0.0412,
      "ucb_weight": 0.34,
      "cost_usd": 0.72,
      "active": true
    },
    {
      "id": "kimi",
      "name": "Kimi 3.1 Pro 2x",
      "cli": "kimi -m kimi-code/k3.1-pro-highspeed -p",
      "role": "High-Speed Explorer / Synthesis",
      "color": "#a855f7",
      "runs": 5,
      "wins": 2,
      "vetoes": 0,
      "avg_delta": 0.0365,
      "ucb_weight": 0.29,
      "cost_usd": 0.41,
      "active": true
    },
    {
      "id": "claude",
      "name": "Claude",
      "cli": "claude -p --permission-mode acceptEdits",
      "role": "Whistleblower / First-Principles Critic",
      "color": "#f59e0b",
      "runs": 4,
      "wins": 1,
      "vetoes": 2,
      "avg_delta": 0.0280,
      "ucb_weight": 0.22,
      "cost_usd": 0.49,
      "active": true
    },
    {
      "id": "gemini",
      "name": "Gemini",
      "cli": "gemini -p",
      "role": "Long-Context Cross-Pollinator",
      "color": "#10b981",
      "runs": 3,
      "wins": 0,
      "vetoes": 1,
      "avg_delta": 0.0190,
      "ucb_weight": 0.15,
      "cost_usd": 0.22,
      "active": true
    }
  ],
  "nodes": [
    {
      "id": "n-000",
      "parent_id": null,
      "island_id": "isl-spectral",
      "model_id": "codex",
      "gen": 0,
      "title": "Seed Self-Similar Ansatz",
      "hypothesis": "Baseline profile matching boundary vorticity decay.",
      "diff_summary": "+42 / -12 lines in solution.py",
      "score": 0.5120,
      "ci95_low": 0.4980,
      "ci95_high": 0.5260,
      "delta_vs_parent": 0.0,
      "status": "evaluated",
      "novelty_score": 1.0,
      "whistleblower_verdict": "pass",
      "whistleblower_note": "Verified on immutable grader; fault injection passed.",
      "created_at": "2026-12-07T13:50:00Z",
      "cost_usd": 0.08
    }
  ],
  "reef": [
    {
      "id": "rf-001",
      "ts": "13:50:04",
      "author_model": "claude",
      "island_id": "isl-spectral",
      "kind": "veto",
      "text": "WHISTLEBLOWER VETO on n-007: candidate monkey-patched residual tolerance instead of sharpening bound.",
      "node_id": "n-007"
    }
  ],
  "verifier": {
    "grader_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "sealed_holdout_locked": true,
    "fault_injection_passed": true,
    "last_verified_at": "2026-12-07T13:50:00Z",
    "ledger_entries": 15,
    "ledger_valid": true
  }
}
```

### Valid Enums
- `direction`: `"maximize"` | `"minimize"`
- `node.status`: `"running"` | `"evaluated"` | `"champion"` | `"vetoed"` | `"rejected_novelty"` | `"failed"`
- `node.whistleblower_verdict`: `"pass"` | `"veto"` | `"pending"`
- `reef[].kind`: `"insight"` | `"champion"` | `"veto"` | `"cross_pollinate"` | `"fault_check"`
- SSE `type`: `"node_spawned"` | `"node_evaluated"` | `"champion_promoted"` | `"whistleblower_veto"` | `"cross_pollinate"` | `"reef_post"` | `"bandit_update"` | `"state_sync"`
- SSE Event Envelope: `{"type": "<event_type>", "ts": "...", "payload": { ... }}` (on `"state_sync"`, `payload` is the full `State` object; on incremental events, include `payload.state` or updated entities + `state` so `app.js` can animate deltas AND stay strictly in sync!).
