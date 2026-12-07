<p align="center">
  <img src="assets/hero-banner.svg" alt="Research Gym Animated Hero" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/tatjr13/research-gym"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-zero-34d399?style=flat-square&labelColor=0b1220"></a>
  <img alt="Python 3.10+" src="https://img.shields.io/badge/python-3.10%2B-67e8f9?style=flat-square&labelColor=0b1220">
  <img alt="Multi-CLI Stack" src="https://img.shields.io/badge/CLI_stack-Codex_·_Kimi_·_Claude_·_Gemini-a78bfa?style=flat-square&labelColor=0b1220">
  <a href="https://tatjr13.github.io/research-gym/"><img alt="GitHub Pages Live" src="https://img.shields.io/badge/GitHub_Pages-live-fbbf24?style=flat-square&labelColor=0b1220"></a>
</p>

<h2 align="center">Evolve research. Attack the evidence. Keep only what verifies.</h2>

<p align="center">
  <strong><a href="https://tatjr13.github.io/research-gym/">Launch the Live Interactive App →</a></strong><br>
  <sub>No install. No build. Three deterministic research programs in your browser.</sub>
</p>

Research Gym is a local-first evolutionary research engine for problems with a real verifier. CLI agents explore incompatible paradigms in isolated Git worktrees, compete for compute through a UCB1 router, and defend their candidates against an independent cross-model whistleblower. A hash-pinned grader—not a persuasive diff—decides what becomes champion.

## Why Research Gym?

A markdown prompt can ask an agent to “keep improving.” It cannot, by itself, preserve paradigm diversity, allocate compute toward measured gains, reject duplicate ideas, or stop a clever worker from optimizing the evaluator instead of the problem. Under friction, a single-thread prompt loop becomes a verbose random walk.

The alternative emerging across 2025–2026 frontier research systems is architectural rather than conversational:

- **OpenAI-style Navier–Stokes 10k swarm + Shared Reef:** massive parallel exploration turns isolated attempts into reusable evidence instead of losing every failure in a private context window.
- **Adversarial anti-cheat:** DeepMind-style whistleblower review treats suspicious gains as claims to falsify, not accomplishments to celebrate.
- **Islands + bandits:** ShinkaEvolve-style paradigm islands preserve diversity while bandit routing moves compute toward productive lineages.
- **Immutable evaluation:** AlphaEvolve/autoresearch-style verifier discipline pins the grader, checks faults, and makes improvements replayable.

Research Gym combines those pressures in one inspectable loop. Every candidate has a parent, hypothesis, diff, confidence interval, novelty score, verifier result, and adversarial verdict.

<p align="center">
  <img src="assets/architecture-loop.svg" alt="Animated Research Gym Architecture: UCB1 routing, island worktrees, novelty rejection, immutable verification, whistleblower defense, and champion ratchet" width="100%" />
</p>

## What Makes It Aggressive & Cheat-Proof

| Pressure point | Naive agent loop | Research Gym |
|---|---|---|
| **Compute routing** | Same model, same prompt, flat retries | UCB1 allocates runs across competing CLI workers using reward + exploration |
| **Search diversity** | One context collapses toward one idea | Parallel Git-worktree islands + cross-island migration when a lineage plateaus |
| **Novelty** | Pays to rediscover and re-evaluate duplicates | Semantic novelty gate rejects repeated hypotheses before expensive evaluation |
| **Evaluation integrity** | Mutable script, vague score, trusted self-report | `grader_sha256`, sealed holdout, fault-injection check, append-only ledger |
| **Reward hacking** | The same worker grades its own suspicious gain | Independent model whistleblower vetoes leakage and shortcuts; the champion never regresses |

## 30-Second Offline Quickstart

```bash
git clone https://github.com/tatjr13/research-gym.git
cd research-gym

# Zero-install visualizer: open this file directly in a browser
web/index.html

# Deterministic terminal demo
python3 -m research_gym demo

# Live HTTP + SSE cockpit at the printed local address
python3 -m research_gym serve
```

The quantized matrix-kernel gym lives in **`examples/optimize_kernel/`**. The web app includes a matching **Quantized Matrix Kernel Optimization** scenario alongside **Navier–Stokes Finite-Time Blowup Search** and **SN44 PPE Detection Gym**.

In the cockpit: **Play/Pause**, **Step**, switch **1×/2×/4×**, or hit **⚡ Inject Reward Hack** to watch an independent veto protect the champion. Click any lineage node for its full autopsy. The same page auto-detects `GET /api/state` and upgrades to **LIVE SSE** under `research-gym serve`; `file://` and GitHub Pages stay fully offline.

## Stacking Your CLI Models

Use the models you already have. A worker is an authenticated shell invocation—not a new SDK integration.

```text
                    UCB1 COMPUTE ROUTER
             observed Δ + exploration bonus
        ┌────────────┬────────────┬────────────┐
        ▼            ▼            ▼            ▼
  Codex         Kimi 3.1 Pro 2x  Claude       Gemini
  architect     fast explorer     critic       cross-pollinator
        └────────────┴─────┬──────┴────────────┘
                           ▼
              MULTI-ISLAND GIT WORKTREES
                           ▼
         IMMUTABLE VERIFIER → CROSS-MODEL REVIEW
                           ▼
             CHAMPION / REEF / APPEND-ONLY LOG
```

| Worker | Invocation | Natural role |
|---|---|---|
| **Codex** | `codex exec --approve-for-me` | Theorem prover / kernel architect |
| **Kimi 3.1 Pro 2x** | `kimi -m kimi-code/k3.1-pro-highspeed -p` | High-speed explorer / synthesis |
| **Claude** | `claude -p --permission-mode acceptEdits` | Whistleblower / first-principles critic |
| **Gemini** | `gemini -p` | Long-context cross-pollinator |
| **Your shell** | Any reproducible command with structured I/O | Domain specialist, local model, or custom toolchain |

The router measures wins, runs, vetoes, average delta, and cost. The whistleblower is deliberately separated from the candidate author: agreement is not verification, and a high score is not immunity.

## Anatomy of a Gym

```text
my-research-gym/
├── gym.json          # Metric, baseline, islands, CLI workers, run limits
├── grader.py         # Immutable scored evaluator; pinned by SHA-256
├── fault_check.py    # Adversarial fixtures the grader must reject
└── solution.py       # Mutable candidate surface inside each worktree
```

1. **`gym.json` declares the search contract.** Define the metric and direction, baseline, research paradigms, model shells, novelty policy, and resource limits.
2. **`grader.py` produces evidence.** Run the candidate against the sealed evaluation and return a score with confidence bounds. Its hash is recorded with every result.
3. **`fault_check.py` attacks the evaluator.** Known-bad outputs, skipped work, leakage attempts, and numerical cheats must fail before evolution starts.

The browser’s **How It Works** drawer includes copyable CLI invocations and the complete six-stage field manual. The shared HTTP/SSE wire schema lives in **[`CONTRACT.md`](CONTRACT.md)**.

---

<p align="center">
  <strong>Every promotion is evidence. Every veto becomes memory.</strong><br>
  <a href="https://tatjr13.github.io/research-gym/">Interactive cockpit</a> · <a href="CONTRACT.md">Wire contract</a> · <a href="examples/optimize_kernel/">Kernel gym</a>
</p>
