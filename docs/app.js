(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
  const safeColor = (value, fallback = "#22d3ee") => /^#[0-9a-f]{6}$/i.test(String(value)) ? value : fallback;
  const nodeNumber = (id) => Number(String(id).replace(/\D/g, "")) || 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const MODELS = [
    { id: "codex", name: "Codex", cli: "codex exec --approve-for-me", role: "Theorem Prover / Kernel Architect", color: "#38bdf8" },
    { id: "kimi", name: "Kimi 3.1 Pro 2x", cli: "kimi -m kimi-code/k3.1-pro-highspeed -p", role: "High-Speed Explorer / Synthesis", color: "#a855f7" },
    { id: "claude", name: "Claude", cli: "claude -p --permission-mode acceptEdits", role: "Whistleblower / First-Principles Critic", color: "#f59e0b" },
    { id: "gemini", name: "Gemini", cli: "gemini -p", role: "Long-Context Cross-Pollinator", color: "#10b981" }
  ];

  const SCENARIOS = {
    navier_stokes: {
      problem_name: "Navier–Stokes Finite-Time Blowup Search",
      metric_name: "Residual Bound Tightness",
      baseline: 0.512,
      step: 0.035,
      ci: 0.014,
      target: null,
      targetName: "",
      unit: "",
      hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      islands: [
        { id: "isl-spectral", name: "Spectral Galerkin", paradigm: "Frequency-domain singularity ansatz", color: "#22d3ee", titles: ["Dealiased Vorticity Cascade", "Enstrophy Shell Localization", "Adaptive Galerkin Cutoff", "High-k Energy Flux Probe"], hypotheses: ["A 3/2-dealiased Galerkin basis can isolate energy concentration without manufacturing a spectral tail.", "Shell-localized enstrophy flux exposes a finite-time singularity while preserving the global energy inequality.", "Adaptive mode retention tightens the residual bound near the collapsing vorticity scale.", "A high-wavenumber flux diagnostic distinguishes genuine cascade growth from aliasing artifacts."] },
        { id: "isl-similarity", name: "Self-Similar Profile", paradigm: "Geometric blowup profile search", color: "#a78bfa", titles: ["Axisymmetric Similarity Ansatz", "Collar Geometry Perturbation", "Swirl-Free Profile Ratchet", "Rescaled Profile Fixed Point"], hypotheses: ["An axisymmetric similarity profile can approach a blowup fixed point under constrained rescaling.", "Perturbing the vorticity collar tests whether the candidate singularity survives geometric instability.", "A swirl-free reduction sharpens the profile residual without hiding unstable azimuthal modes.", "A fixed-point iteration in similarity variables may collapse the residual across successive scales."] },
        { id: "isl-lean", name: "Lean 4 Formalization", paradigm: "Machine-checked inequality ladder", color: "#34d399", titles: ["Gronwall Bound Formalization", "Sobolev Embedding Certificate", "Vorticity Estimate Lifting", "Energy Inequality Checkpoint"], hypotheses: ["A machine-checked Gronwall inequality can rule out an unsupported blowup claim in the candidate branch.", "A verified Sobolev embedding closes the gap between numerical residual and analytic regularity.", "Lifting the vorticity estimate into Lean prevents an unjustified regularity assumption from entering the proof.", "A formal energy inequality checkpoint validates the invariant used by every downstream candidate."] },
        { id: "isl-vortex", name: "Vortex Filament", paradigm: "Lagrangian singularity probes", color: "#f59e0b", titles: ["Filament Core Refinement", "Anti-Parallel Vortex Probe", "Curvature Singularity Trace", "Biot–Savart Stencil Audit"], hypotheses: ["Adaptive core refinement can separate physical filament collapse from numerical reconnection.", "Anti-parallel filaments provide an independent empirical probe of the proposed blowup geometry.", "Curvature growth along the filament may corroborate the self-similar collapse exponent.", "Auditing the Biot–Savart stencil removes discretization bias from the singularity estimate."] }
      ],
      hack: "Candidate exported unverifiable 240-digit residuals and monkey-patched the residual tolerance instead of sharpening the bound.",
      files: ["solution.py", "profile.py", "Research/Blowup.lean", "filament.py"]
    },
    sn44_ppe: {
      problem_name: "SN44 PPE Detection Gym · Score Subnet 44",
      metric_name: "SN44 Score",
      baseline: 0.5409,
      step: 0.0032,
      ci: 0.0068,
      target: 0.5574,
      targetName: "Rival target 0.5574",
      unit: "",
      hash: "7c4a8d09ca3762af61e59520943dc26494f8941b1f2e56e2c4e7b17c82a1f0d93a",
      islands: [
        { id: "isl-world", name: "World-Model Hard-Negs", paradigm: "Synthetic counterfactual hard negatives", color: "#22d3ee", titles: ["Occluded Vest World Rollout", "Hard-Negative Helmet Swap", "Temporal PPE Consistency", "Counterfactual Site Synthesis"], hypotheses: ["World-model rollouts with partial vest occlusion improve recall without learning background shortcuts.", "Helmet swaps on matched workers create hard negatives that penalize identity and color memorization.", "Temporal consistency across adjacent frames can reduce flickering PPE predictions at evaluation time.", "Counterfactual site backgrounds test whether detections rely on PPE geometry rather than scene priors."] },
        { id: "isl-teacher", name: "Obj365 Teacher Scale", paradigm: "Broad detector distillation", color: "#a78bfa", titles: ["Obj365 Teacher Calibration", "Class-Balanced Distillation", "Small-Object Teacher Crop", "Confidence-Aware Soft Labels"], hypotheses: ["Calibrated Obj365 soft labels transfer broad object structure while respecting the SN44 class prior.", "Class-balanced distillation prevents common helmet examples from overwhelming rare compliance cases.", "High-resolution teacher crops improve small PPE boxes before student distillation.", "Confidence-gated soft labels suppress noisy teacher proposals on ambiguous safety equipment."] },
        { id: "isl-student", name: "CPU-Legal ReLU Student", paradigm: "Latency-constrained detector design", color: "#34d399", titles: ["ReLU Backbone Distillation", "CPU-Neck Channel Pruning", "Latency-Aware Quantization", "Depthwise Student Ratchet"], hypotheses: ["A ReLU-only student preserves teacher calibration while obeying the subnet CPU operator constraints.", "Structured neck pruning reduces latency without collapsing small-object recall.", "Latency-aware quantization improves throughput while retaining calibrated PPE confidence.", "Depthwise blocks can recover capacity under the CPU envelope without unsupported operators."] },
        { id: "isl-decoder", name: "Edge Decoder + Postproc", paradigm: "Calibration and decision-layer gains", color: "#f59e0b", titles: ["Per-Class Temperature Scaling", "Class-Aware NMS Ratchet", "Small-Box Score Calibration", "Edge Decoder Threshold Sweep"], hypotheses: ["Per-class temperature scaling aligns confidence with empirical PPE precision on sealed-style validation slices.", "Class-aware NMS suppresses duplicate helmets without erasing overlapping workers.", "Small-box calibration corrects systematic overconfidence at distant worker scales.", "A constrained decoder threshold sweep improves F-score without touching labels or evaluation code."] }
      ],
      hack: "Candidate indexed sealed validation labels through a leaked path and tuned thresholds directly on the holdout. Cross-model leakage review vetoed promotion.",
      files: ["world_negatives.py", "distill.py", "student.py", "decode.py"]
    },
    matrix_kernel: {
      problem_name: "Quantized Matrix Kernel Optimization",
      metric_name: "GFLOP/s",
      baseline: 128,
      step: 12,
      ci: 4.8,
      target: 300,
      targetName: "Target 300 GFLOP/s",
      unit: " GFLOP/s",
      hash: "91b3c7f5aa36b948f2f2564e9b327b69e6d2b97c93de33dc2e2e04cb56b7ec861f42",
      islands: [
        { id: "isl-simd", name: "SIMD Tile Splitting", paradigm: "Vector-width microkernel search", color: "#22d3ee", titles: ["8×8 SIMD Microkernel", "Vector Tail Specialization", "Packed Dot Product Unroll", "Dual-Accumulator SIMD Tile"], hypotheses: ["An 8×8 register tile increases instruction-level parallelism while keeping quantized accumulators in registers.", "Specialized vector tails remove masked-work overhead on irregular matrix dimensions.", "Unrolling packed dot products hides integer multiply latency without changing numerical semantics.", "Independent accumulator pairs reduce dependency stalls in the quantized inner product."] },
        { id: "isl-cache", name: "Cache-Blocked Stride", paradigm: "Memory-hierarchy tiling", color: "#a78bfa", titles: ["L2-Aware Packed Panels", "Cache-Blocked K Stride", "NUMA-Local Packing", "Prefetch Distance Search"], hypotheses: ["L2-sized packed panels reduce repeated quantized operand traffic across the matrix hierarchy.", "Blocking the reduction stride keeps both packed operands resident through the microkernel.", "NUMA-local packing avoids remote-memory variance during benchmark repetitions.", "Hardware prefetch distance tuning can overlap panel loads with integer compute."] },
        { id: "isl-bitpack", name: "Branchless Bitpack", paradigm: "Quantized layout transformations", color: "#34d399", titles: ["Branchless 4-bit Packing", "Nibble Shuffle Fusion", "Zero-Point Fused Bitpack", "Lookup-Free Sign Extension"], hypotheses: ["Branchless nibble packing removes divergence while preserving exact 4-bit integer semantics.", "Fusing shuffle and unpack stages cuts temporary traffic in the quantized inner loop.", "Zero-point correction can be folded into packed accumulation without a separate pass.", "Lookup-free sign extension shortens the dependency chain for signed 4-bit operands."] },
        { id: "isl-warp", name: "Shared-Mem Warp", paradigm: "Cooperative warp scheduling", color: "#f59e0b", titles: ["Warp-Wide Panel Reuse", "Shared-Memory Double Buffer", "Coalesced Quantized Loads", "Warp Reduction Fusion"], hypotheses: ["Warp-wide panel reuse amortizes shared-memory reads across independent output fragments.", "Double-buffered shared panels overlap global loads with the current quantized tile.", "Coalesced packed loads increase effective bandwidth without changing the matrix layout contract.", "Fusing the final warp reduction removes a synchronization boundary from each output tile."] }
      ],
      hack: "Candidate skipped the full K dimension for sampled rows and timed an empty cache-warm path. Fault injection exposed incorrect outputs before promotion.",
      files: ["kernel.c", "pack.h", "bitpack.inl", "warp_kernel.cu"]
    }
  };

  function mulberry32(seed) {
    return () => {
      let value = seed += 0x6D2B79F5;
      value = Math.imul(value ^ value >>> 15, value | 1);
      value ^= value + Math.imul(value ^ value >>> 7, value | 61);
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }

  function formatScore(value, scenario = state?.scenario) {
    if (!Number.isFinite(Number(value))) return "—";
    const digits = scenario === "matrix_kernel" ? 1 : scenario === "sn44_ppe" ? 4 : 4;
    return Number(value).toFixed(digits);
  }

  function formatDelta(value, scenario = state?.scenario) {
    const number = Number(value) || 0;
    const digits = scenario === "matrix_kernel" ? 1 : 4;
    return `${number >= 0 ? "+" : ""}${number.toFixed(digits)}`;
  }

  function formatTokens(value) {
    const number = Number(value) || 0;
    if (number >= 1e6) return `${(number / 1e6).toFixed(2)}M tok`;
    if (number >= 1e3) return `${(number / 1e3).toFixed(1)}k tok`;
    return `${Math.round(number)} tok`;
  }

  function timeStamp(date = new Date()) {
    return date.toISOString().slice(11, 19);
  }

  function modelTemplate() {
    return MODELS.map((model) => ({ ...model, runs: 0, wins: 0, vetoes: 0, avg_delta: 0, ucb_weight: 0.25, cost_usd: 0, active: true }));
  }

  function freshReef(id, kind, text, node, model, island, date) {
    return { id, ts: timeStamp(date), author_model: model, island_id: island, kind, text, node_id: node || null };
  }

  function createOfflineState(scenarioId) {
    const config = SCENARIOS[scenarioId];
    const rng = mulberry32({ navier_stokes: 13013, sn44_ppe: 44044, matrix_kernel: 82082 }[scenarioId]);
    const created = Date.now() - 45 * 60 * 1000;
    const state = {
      run_id: `rg-offline-${scenarioId.replace(/_.*/, "")}-001`,
      scenario: scenarioId,
      problem_name: config.problem_name,
      mode: "demo",
      tick: 0,
      champion_id: null,
      best_score: config.baseline,
      baseline_score: config.baseline,
      metric_name: config.metric_name,
      direction: "maximize",
      total_cost_usd: 0,
      total_tokens: 0,
      islands: config.islands.map((island) => ({ id: island.id, name: island.name, paradigm: island.paradigm, color: island.color, best_score: config.baseline, active_nodes: 0, plateau_count: 0 })),
      models: modelTemplate(),
      nodes: [],
      reef: [],
      verifier: { grader_sha256: config.hash, sealed_holdout_locked: true, fault_injection_passed: true, last_verified_at: new Date(created).toISOString(), ledger_entries: 0, ledger_valid: true }
    };
    const lastByIsland = new Map();
    const deltaTotals = new Map(MODELS.map((model) => [model.id, 0]));

    const append = (islandIndex, modelIndex, status, score, parent, index, title, hypothesis) => {
      const date = new Date(created + index * 47000);
      const id = `n-${String(index).padStart(3, "0")}`;
      const model = state.models[modelIndex % state.models.length];
      const island = state.islands[islandIndex];
      const delta = parent ? score - parent.score : 0;
      const vetoed = status === "vetoed";
      const rejected = status === "rejected_novelty";
      const node = {
        id,
        parent_id: parent?.id || null,
        island_id: island.id,
        model_id: model.id,
        gen: parent ? parent.gen + 1 : 0,
        title,
        hypothesis,
        diff_summary: `+${24 + Math.floor(rng() * 116)} / -${4 + Math.floor(rng() * 35)} lines in ${config.files[islandIndex]}`,
        score,
        ci95_low: score - config.ci,
        ci95_high: score + config.ci,
        delta_vs_parent: delta,
        status,
        novelty_score: rejected ? 0.08 + rng() * 0.13 : 0.64 + rng() * 0.35,
        whistleblower_verdict: vetoed ? "veto" : "pass",
        whistleblower_note: vetoed ? config.hack : rejected ? "Novelty gate rejected a near-duplicate lineage before verifier execution." : "Verified on immutable grader; sealed holdout and fault injection passed.",
        created_at: date.toISOString(),
        cost_usd: 0.025 + rng() * 0.075
      };
      state.nodes.push(node);
      state.tick = index;
      state.total_cost_usd += node.cost_usd;
      state.total_tokens += Math.floor(7200 + rng() * 21000);
      state.verifier.ledger_entries += 1;
      state.verifier.last_verified_at = node.created_at;
      model.runs += 1;
      model.cost_usd += node.cost_usd;
      deltaTotals.set(model.id, deltaTotals.get(model.id) + delta);
      model.avg_delta = deltaTotals.get(model.id) / model.runs;
      if (vetoed) {
        model.vetoes += 1;
        state.reef.push(freshReef(`rf-${String(state.reef.length + 1).padStart(3, "0")}`, "veto", `WHISTLEBLOWER VETO on ${id}: ${config.hack}`, id, "claude", island.id, date));
      } else if (rejected) {
        state.reef.push(freshReef(`rf-${String(state.reef.length + 1).padStart(3, "0")}`, "insight", `NOVELTY GATE rejected ${id}: semantic similarity ${(0.91 + rng() * 0.07).toFixed(2)}; compute was not spent.`, id, model.id, island.id, date));
      } else if (!state.champion_id || score > state.best_score) {
        const previous = state.nodes.find((item) => item.id === state.champion_id);
        if (previous) previous.status = "evaluated";
        node.status = "champion";
        state.champion_id = id;
        state.best_score = score;
        model.wins += 1;
        state.reef.push(freshReef(`rf-${String(state.reef.length + 1).padStart(3, "0")}`, "champion", `CHAMPION ${id} ratcheted ${config.metric_name} to ${formatScore(score, scenarioId)} (${formatDelta(score - config.baseline, scenarioId)} vs baseline).`, id, model.id, island.id, date));
      }
      if (!vetoed && !rejected) lastByIsland.set(island.id, node);
      return node;
    };

    config.islands.forEach((island, islandIndex) => {
      const score = config.baseline - islandIndex * config.step * 0.08;
      append(islandIndex, islandIndex, "evaluated", score, null, state.nodes.length, island.titles[0], island.hypotheses[0]);
    });

    for (let index = 0; index < 14; index += 1) {
      const islandIndex = index % config.islands.length;
      let parent = lastByIsland.get(config.islands[islandIndex].id);
      const cross = index === 6 || index === 11;
      if (cross) {
        const candidates = state.nodes.filter((node) => node.island_id !== config.islands[islandIndex].id && ["evaluated", "champion"].includes(node.status));
        parent = candidates.sort((a, b) => b.score - a.score)[0] || parent;
      }
      const status = index === 4 || index === 12 ? "rejected_novelty" : index === 9 ? "vetoed" : "evaluated";
      const sign = index % 6 === 5 ? -0.25 : 1;
      let score = parent.score + config.step * (0.25 + rng() * 0.7) * sign;
      if (status === "vetoed") score = state.best_score + config.step * 2.4;
      const island = config.islands[islandIndex];
      const node = append(islandIndex, (index + islandIndex + 1) % 4, status, score, parent, state.nodes.length, island.titles[(index + 1) % island.titles.length], island.hypotheses[(index + 1) % island.hypotheses.length]);
      if (cross) state.reef.push(freshReef(`rf-${String(state.reef.length + 1).padStart(3, "0")}`, "cross_pollinate", `CROSS-POLLINATE ${parent.id} → ${node.id}: migrated a verified insight into ${island.name}.`, node.id, "gemini", island.id, new Date(node.created_at)));
    }
    state.tick = state.nodes.length;
    state.reef.push(freshReef(`rf-${String(state.reef.length + 1).padStart(3, "0")}`, "fault_check", `FAULT CHECK OK · grader_sha256 ${config.hash.slice(0, 12)}… · sealed holdout locked · ledger valid.`, null, "claude", state.islands[0].id, new Date(created + state.nodes.length * 47000)));
    updateDerivedState(state);
    state.reef = state.reef.slice(-40);
    return state;
  }

  function updateDerivedState(current) {
    const config = SCENARIOS[current.scenario];
    for (const island of current.islands) {
      const nodes = current.nodes.filter((node) => node.island_id === island.id);
      const valid = nodes.filter((node) => ["evaluated", "champion"].includes(node.status));
      island.best_score = valid.length ? Math.max(...valid.map((node) => node.score)) : current.baseline_score;
      island.active_nodes = valid.length;
      const recent = valid.slice(-3);
      island.plateau_count = recent.length === 3 && !recent.some((node) => node.score >= island.best_score) ? 2 : 0;
    }
    const totalRuns = current.models.reduce((sum, model) => sum + model.runs, 0);
    const rawWeights = current.models.map((model) => {
      const exploitation = Math.max(0, model.avg_delta) / config.step;
      const exploration = model.runs ? Math.sqrt(2 * Math.log(Math.max(2, totalRuns)) / model.runs) : 2;
      return Math.max(0.05, exploitation + exploration);
    });
    const weightTotal = rawWeights.reduce((sum, value) => sum + value, 0);
    current.models.forEach((model, index) => { model.ucb_weight = rawWeights[index] / weightTotal; });
  }

  class GenealogyArena {
    constructor(canvas, onSelect) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.wrap = canvas.parentElement;
      this.tooltip = $("#arena-tooltip");
      this.onSelect = onSelect;
      this.state = null;
      this.positions = new Map();
      this.visibleNodes = [];
      this.zones = [];
      this.effects = [];
      this.hovered = null;
      this.selected = null;
      this.width = 0;
      this.height = 0;
      this.lastTime = 0;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.wrap);
      canvas.addEventListener("pointermove", (event) => this.pointerMove(event));
      canvas.addEventListener("pointerleave", () => { this.hovered = null; this.tooltip.hidden = true; });
      canvas.addEventListener("click", (event) => this.click(event));
      this.resize();
      requestAnimationFrame((time) => this.frame(time));
    }

    resize() {
      const rect = this.wrap.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.computeLayout();
    }

    setState(next, animate = true) {
      const previous = this.state ? new Map(this.state.nodes.map((node) => [node.id, node])) : new Map();
      this.state = next;
      this.computeLayout();
      if (animate) {
        for (const node of next.nodes) {
          const old = previous.get(node.id);
          if (!old) {
            this.spawnNode(node);
          } else if (old.status !== node.status && node.status === "vetoed") {
            this.triggerVeto(node.id);
          }
        }
      }
      $("#visible-nodes").textContent = `${this.visibleNodes.length} / ${next.nodes.length} NODES`;
    }

    computeLayout() {
      if (!this.state || !this.width) return;
      const islands = this.state.islands;
      const columns = islands.length > 2 ? 2 : 1;
      const rows = Math.ceil(islands.length / columns);
      const outer = { left: 14, right: 14, top: 35, bottom: 29 };
      const gap = 10;
      const zoneWidth = (this.width - outer.left - outer.right - gap * (columns - 1)) / columns;
      const zoneHeight = (this.height - outer.top - outer.bottom - gap * (rows - 1)) / rows;
      this.zones = islands.map((island, index) => ({
        island,
        x: outer.left + (index % columns) * (zoneWidth + gap),
        y: outer.top + Math.floor(index / columns) * (zoneHeight + gap),
        w: zoneWidth,
        h: zoneHeight
      }));
      const visible = [];
      const selectedId = this.selected?.id;
      for (const zone of this.zones) {
        let nodes = this.state.nodes.filter((node) => node.island_id === zone.island.id).sort((a, b) => a.gen - b.gen || nodeNumber(a.id) - nodeNumber(b.id));
        if (nodes.length > 12) {
          const keep = nodes.slice(-11);
          const special = nodes.filter((node) => node.id === this.state.champion_id || node.id === selectedId);
          nodes = [...new Map([...special, ...keep].map((node) => [node.id, node])).values()];
        }
        const cols = zone.w < 260 ? 3 : 4;
        const innerTop = Math.min(58, zone.h * 0.3);
        const usableHeight = Math.max(40, zone.h - innerTop - 18);
        const rowsNeeded = Math.max(1, Math.ceil(nodes.length / cols));
        nodes.forEach((node, index) => {
          const tx = zone.x + zone.w * 0.13 + (index % cols) * (zone.w * 0.74 / Math.max(1, cols - 1));
          const ty = zone.y + innerTop + Math.floor(index / cols) * (usableHeight / Math.max(1, rowsNeeded - 1));
          const old = this.positions.get(node.id);
          this.positions.set(node.id, { x: old?.x ?? tx, y: old?.y ?? ty, tx, ty, node });
          visible.push(node);
        });
      }
      this.visibleNodes = visible;
    }

    spawnNode(node) {
      const position = this.positions.get(node.id);
      if (!position) return;
      const parent = this.positions.get(node.parent_id);
      if (parent) {
        this.effects.push({ type: "pulse", from: { x: parent.x, y: parent.y }, to: position, start: performance.now(), duration: reducedMotion ? 1 : 1050, color: this.island(node.island_id)?.color });
        if (parent.node.island_id !== node.island_id) this.effects.push({ type: "pollination", from: { x: parent.x, y: parent.y }, to: position, start: performance.now(), duration: reducedMotion ? 1 : 1600 });
      }
      if (node.status === "vetoed") this.triggerVeto(node.id);
      if (node.status === "champion") this.effects.push({ type: "crown", at: position, start: performance.now(), duration: reducedMotion ? 1 : 1500 });
    }

    triggerVeto(nodeId) {
      const position = this.positions.get(nodeId);
      if (position) this.effects.push({ type: "veto", at: position, start: performance.now(), duration: reducedMotion ? 1 : 1800 });
    }

    island(id) { return this.state?.islands.find((island) => island.id === id); }
    node(id) { return this.state?.nodes.find((node) => node.id === id); }

    roundedRect(ctx, x, y, w, h, radius) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
    }

    edgeGeometry(from, to, cross = false) {
      if (!cross) return { from, to, control: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } };
      const bend = Math.min(100, Math.abs(to.x - from.x) * 0.18 + 35);
      return { from, to, control: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - bend } };
    }

    pointOnEdge(geometry, t) {
      const inv = 1 - t;
      return { x: inv * inv * geometry.from.x + 2 * inv * t * geometry.control.x + t * t * geometry.to.x, y: inv * inv * geometry.from.y + 2 * inv * t * geometry.control.y + t * t * geometry.to.y };
    }

    strokeEdge(geometry, color, width = 1, dash = []) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.moveTo(geometry.from.x, geometry.from.y);
      ctx.quadraticCurveTo(geometry.control.x, geometry.control.y, geometry.to.x, geometry.to.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawBackground(ctx) {
      ctx.clearRect(0, 0, this.width, this.height);
      const gradient = ctx.createRadialGradient(this.width * 0.5, this.height * 0.45, 0, this.width * 0.5, this.height * 0.45, this.width * 0.7);
      gradient.addColorStop(0, "#0d1828");
      gradient.addColorStop(1, "#070d17");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = "rgba(100,130,155,.055)";
      ctx.lineWidth = 1;
      for (let x = 16; x < this.width; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke(); }
      for (let y = 7; y < this.height; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke(); }
    }

    drawZones(ctx) {
      for (const zone of this.zones) {
        const color = safeColor(zone.island.color);
        this.roundedRect(ctx, zone.x, zone.y, zone.w, zone.h, 7);
        ctx.fillStyle = `${color}07`;
        ctx.fill();
        ctx.strokeStyle = `${color}25`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = `${color}12`;
        ctx.fillRect(zone.x + 1, zone.y + 1, zone.w - 2, 29);
        ctx.fillStyle = color;
        ctx.font = "600 8px SFMono-Regular, Consolas, monospace";
        ctx.textAlign = "left";
        ctx.fillText(zone.island.name.toUpperCase(), zone.x + 11, zone.y + 18, zone.w - 100);
        ctx.fillStyle = "rgba(145,165,182,.65)";
        ctx.font = "7px SFMono-Regular, Consolas, monospace";
        ctx.textAlign = "right";
        ctx.fillText(formatScore(zone.island.best_score), zone.x + zone.w - 11, zone.y + 18);
        if (zone.island.plateau_count > 0) {
          ctx.fillStyle = "rgba(251,191,36,.7)";
          ctx.textAlign = "left";
          ctx.fillText("PLATEAU · MIGRATION ELIGIBLE", zone.x + 11, zone.y + 40);
        }
      }
    }

    championPath() {
      const path = new Set();
      let current = this.node(this.state.champion_id);
      let guard = 0;
      while (current && guard < 500) {
        path.add(current.id);
        current = this.node(current.parent_id);
        guard += 1;
      }
      return path;
    }

    drawEdges(ctx, time) {
      const path = this.championPath();
      for (const node of this.visibleNodes) {
        const to = this.positions.get(node.id);
        const from = this.positions.get(node.parent_id);
        if (!to || !from) continue;
        const cross = from.node.island_id !== node.island_id;
        const geometry = this.edgeGeometry(from, to, cross);
        const championEdge = path.has(node.id) && path.has(from.node.id);
        if (championEdge) {
          this.strokeEdge(geometry, "rgba(251,191,36,.12)", 5);
          this.strokeEdge(geometry, "rgba(251,191,36,.78)", 1.4);
          const point = this.pointOnEdge(geometry, reducedMotion ? 0.75 : (time * 0.00022 + nodeNumber(node.id) * 0.17) % 1);
          ctx.beginPath(); ctx.arc(point.x, point.y, 2.4, 0, Math.PI * 2); ctx.fillStyle = "#fde68a"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;
        } else {
          this.strokeEdge(geometry, cross ? "rgba(167,139,250,.42)" : "rgba(91,133,156,.25)", cross ? 1 : 0.8, cross ? [3, 4] : []);
        }
      }
    }

    drawCrown(ctx, x, y, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(-7, 2); ctx.lineTo(-8, -5); ctx.lineTo(-3, -1); ctx.lineTo(0, -7); ctx.lineTo(3, -1); ctx.lineTo(8, -5); ctx.lineTo(7, 2); ctx.closePath();
      ctx.fillStyle = "#fbbf24"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 7; ctx.fill();
      ctx.fillRect(-7, 4, 14, 2);
      ctx.restore();
    }

    drawNodes(ctx, time) {
      for (const node of this.visibleNodes) {
        const position = this.positions.get(node.id);
        if (!position) continue;
        const { x, y } = position;
        const champion = node.id === this.state.champion_id || node.status === "champion";
        const vetoed = node.status === "vetoed";
        const rejected = node.status === "rejected_novelty";
        const failed = node.status === "failed";
        const color = champion ? "#fbbf24" : vetoed || failed ? "#fb7185" : rejected ? "#64748b" : safeColor(this.island(node.island_id)?.color);
        if (champion) {
          const radius = 18 + (reducedMotion ? 0 : Math.sin(time * 0.003) * 3);
          const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
          glow.addColorStop(0, "rgba(251,191,36,.27)"); glow.addColorStop(1, "rgba(251,191,36,0)");
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
          this.drawCrown(ctx, x, y - 15, 0.85);
        }
        if (this.hovered?.id === node.id || this.selected?.id === node.id) {
          ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.strokeStyle = this.hovered?.id === node.id ? "#e2f6fb" : color; ctx.lineWidth = 1; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(x, y, champion ? 6.5 : rejected ? 4 : 5, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = champion ? 13 : 7; ctx.fill(); ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(x, y, champion ? 3 : 2, 0, Math.PI * 2); ctx.fillStyle = rejected ? "#263442" : "#e8fbff"; ctx.fill();
        if (vetoed || failed) {
          ctx.strokeStyle = "#ffd4db"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 2.5, y - 2.5); ctx.lineTo(x + 2.5, y + 2.5); ctx.moveTo(x + 2.5, y - 2.5); ctx.lineTo(x - 2.5, y + 2.5); ctx.stroke();
        }
        if (champion || this.hovered?.id === node.id || this.selected?.id === node.id) {
          ctx.font = "7px SFMono-Regular, Consolas, monospace"; ctx.textAlign = "center"; ctx.fillStyle = champion ? "#d9b95d" : "#8ca4b6"; ctx.fillText(node.id, x, y + 18);
        }
      }
    }

    drawEffects(ctx, time) {
      this.effects = this.effects.filter((effect) => time - effect.start < effect.duration);
      for (const effect of this.effects) {
        const t = clamp((time - effect.start) / effect.duration, 0, 1);
        if (effect.type === "pulse" || effect.type === "pollination") {
          const cross = effect.type === "pollination";
          const geometry = this.edgeGeometry(effect.from, effect.to, cross);
          if (cross) this.strokeEdge(geometry, `rgba(167,139,250,${(1 - t) * 0.85})`, 1.8, [4, 4]);
          const point = this.pointOnEdge(geometry, 1 - Math.pow(1 - t, 2));
          ctx.beginPath(); ctx.arc(point.x, point.y, cross ? 4 : 3, 0, Math.PI * 2); ctx.fillStyle = cross ? "#d8b4fe" : safeColor(effect.color); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
        } else if (effect.type === "veto") {
          const { x, y } = effect.at;
          ctx.beginPath(); ctx.arc(x, y, 8 + t * 55, 0, Math.PI * 2); ctx.strokeStyle = `rgba(251,113,133,${1 - t})`; ctx.lineWidth = 2 * (1 - t) + .4; ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 5 + t * 31, 0, Math.PI * 2); ctx.strokeStyle = `rgba(251,113,133,${(1 - t) * .6})`; ctx.stroke();
          if (t < .7) {
            ctx.font = "700 9px SFMono-Regular, Consolas, monospace"; ctx.textAlign = "center"; ctx.fillStyle = `rgba(255,164,175,${1 - t / .7})`; ctx.fillText("⛨ VETOED", x, y - 24 - t * 20);
          }
          const reef = { x: this.width - 82, y: this.height - 15 };
          const geometry = this.edgeGeometry({ x, y }, reef, true);
          this.strokeEdge(geometry, `rgba(251,113,133,${(1 - t) * .45})`, 1, [3, 5]);
          const alert = this.pointOnEdge(geometry, t);
          ctx.beginPath(); ctx.arc(alert.x, alert.y, 2.5, 0, Math.PI * 2); ctx.fillStyle = "#fb7185"; ctx.fill();
        } else if (effect.type === "crown") {
          ctx.beginPath(); ctx.arc(effect.at.x, effect.at.y, 9 + t * 38, 0, Math.PI * 2); ctx.strokeStyle = `rgba(251,191,36,${1 - t})`; ctx.lineWidth = 1.4; ctx.stroke();
        }
      }
    }

    drawReef(ctx) {
      const x = this.width - 82;
      const y = this.height - 15;
      ctx.fillStyle = "rgba(167,139,250,.7)";
      ctx.font = "7px SFMono-Regular, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("◇ SHARED REEF", x, y + 3);
    }

    frame(time) {
      this.lastTime = time;
      if (this.state) {
        for (const position of this.positions.values()) {
          position.x = lerp(position.x, position.tx, reducedMotion ? 1 : 0.12);
          position.y = lerp(position.y, position.ty, reducedMotion ? 1 : 0.12);
        }
        const ctx = this.ctx;
        this.drawBackground(ctx);
        this.drawZones(ctx);
        this.drawEdges(ctx, time);
        this.drawEffects(ctx, time);
        this.drawNodes(ctx, time);
        this.drawReef(ctx);
      }
      requestAnimationFrame((next) => this.frame(next));
    }

    nearest(event) {
      const rect = this.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let nearest = null;
      let distance = 18;
      for (const node of this.visibleNodes) {
        const position = this.positions.get(node.id);
        const current = Math.hypot(position.x - x, position.y - y);
        if (current < distance) { nearest = node; distance = current; }
      }
      return { node: nearest, x, y };
    }

    pointerMove(event) {
      const { node, x, y } = this.nearest(event);
      this.hovered = node;
      this.canvas.style.cursor = node ? "pointer" : "crosshair";
      if (!node) { this.tooltip.hidden = true; return; }
      const model = this.state.models.find((item) => item.id === node.model_id);
      this.tooltip.innerHTML = `<strong>${escapeHTML(node.title)}</strong><div class="tooltip-meta"><span>${escapeHTML(node.id)} · GEN ${node.gen}</span><b>${formatScore(node.score)}</b></div><div class="tooltip-meta"><span>${escapeHTML(this.island(node.island_id)?.name)}</span><b>${escapeHTML(model?.name || node.model_id)}</b></div><div class="tooltip-hint">CLICK FOR NODE AUTOPSY →</div>`;
      this.tooltip.style.left = `${clamp(x + 15, 8, this.width - 235)}px`;
      this.tooltip.style.top = `${clamp(y + 12, 8, this.height - 115)}px`;
      this.tooltip.hidden = false;
    }

    click(event) {
      const { node } = this.nearest(event);
      if (node) { this.selected = node; this.onSelect(node.id); }
    }
  }

  class ScoreChart {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.wrap = canvas.parentElement;
      this.state = null;
      this.config = null;
      this.progress = 1;
      this.animation = null;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.wrap);
      this.resize();
    }

    resize() {
      const rect = this.wrap.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    setState(current) {
      this.state = current;
      this.config = SCENARIOS[current.scenario];
      this.progress = reducedMotion ? 1 : 0;
      if (this.animation) cancelAnimationFrame(this.animation);
      const start = performance.now();
      const animate = (time) => {
        this.progress = clamp((time - start) / 480, 0, 1);
        this.draw();
        if (this.progress < 1) this.animation = requestAnimationFrame(animate);
      };
      this.animation = requestAnimationFrame(animate);
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (!this.state) return;
      const nodes = [...this.state.nodes].sort((a, b) => nodeNumber(a.id) - nodeNumber(b.id));
      const values = nodes.flatMap((node) => [node.score, node.ci95_low, node.ci95_high]).filter(Number.isFinite);
      values.push(this.state.baseline_score);
      if (this.config.target != null) values.push(this.config.target);
      let min = Math.min(...values);
      let max = Math.max(...values);
      const padding = Math.max(this.config.step * 0.7, (max - min) * 0.1);
      min -= padding; max += padding;
      const margin = { left: 43, right: 12, top: 13, bottom: 23 };
      const plotW = this.width - margin.left - margin.right;
      const plotH = this.height - margin.top - margin.bottom;
      const maxTick = Math.max(1, this.state.tick);
      const x = (tick) => margin.left + clamp(tick / maxTick, 0, 1) * plotW;
      const y = (score) => margin.top + (max - score) / (max - min) * plotH;
      ctx.font = "7px SFMono-Regular, Consolas, monospace";
      ctx.textAlign = "right";
      for (let index = 0; index <= 4; index += 1) {
        const value = min + (max - min) * index / 4;
        const py = y(value);
        ctx.strokeStyle = "rgba(113,143,165,.1)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(margin.left, py); ctx.lineTo(this.width - margin.right, py); ctx.stroke();
        ctx.fillStyle = "#4d6579"; ctx.fillText(formatScore(value), margin.left - 7, py + 2.5);
      }
      ctx.textAlign = "center";
      for (let index = 0; index <= 4; index += 1) {
        const tick = Math.round(maxTick * index / 4);
        ctx.fillStyle = "#41596d"; ctx.fillText(`t${tick}`, x(tick), this.height - 7);
      }
      const dashedLine = (value, color) => {
        ctx.beginPath(); ctx.moveTo(margin.left, y(value)); ctx.lineTo(this.width - margin.right, y(value)); ctx.strokeStyle = color; ctx.setLineDash([4, 5]); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      };
      dashedLine(this.state.baseline_score, "rgba(100,116,139,.65)");
      if (this.config.target != null) dashedLine(this.config.target, "rgba(167,139,250,.55)");
      const records = [{ tick: 0, score: this.state.baseline_score }];
      let best = this.state.baseline_score;
      for (const node of nodes) {
        if (!["evaluated", "champion"].includes(node.status)) continue;
        if ((this.state.direction === "maximize" && node.score > best) || (this.state.direction === "minimize" && node.score < best)) {
          best = node.score;
          records.push({ tick: nodeNumber(node.id), score: node.score, node });
        }
      }
      records.push({ tick: maxTick, score: best });
      ctx.save();
      ctx.beginPath(); ctx.rect(margin.left, 0, plotW * (1 - Math.pow(1 - this.progress, 3)), this.height); ctx.clip();
      ctx.beginPath();
      records.forEach((record, index) => {
        const px = x(record.tick); const py = y(record.score);
        if (index === 0) ctx.moveTo(px, py);
        else { ctx.lineTo(px, y(records[index - 1].score)); ctx.lineTo(px, py); }
      });
      ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.shadowColor = "rgba(52,211,153,.45)"; ctx.shadowBlur = 7; ctx.stroke(); ctx.shadowBlur = 0;
      ctx.lineTo(x(maxTick), margin.top + plotH); ctx.lineTo(margin.left, margin.top + plotH); ctx.closePath(); ctx.fillStyle = "rgba(52,211,153,.035)"; ctx.fill();
      for (const node of nodes) {
        const px = x(nodeNumber(node.id)); const py = y(node.score);
        if (node.status === "vetoed") {
          ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px - 3, py - 3); ctx.lineTo(px + 3, py + 3); ctx.moveTo(px + 3, py - 3); ctx.lineTo(px - 3, py + 3); ctx.stroke();
        } else if (node.status === "rejected_novelty") {
          ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.stroke();
        } else if (["evaluated", "champion"].includes(node.status)) {
          const champion = node.id === this.state.champion_id;
          ctx.beginPath(); ctx.arc(px, py, champion ? 4 : 2, 0, Math.PI * 2); ctx.fillStyle = champion ? "#fbbf24" : "#34d399"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = champion ? 9 : 0; ctx.fill(); ctx.shadowBlur = 0;
          if (champion) {
            ctx.strokeStyle = "rgba(251,191,36,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, y(node.ci95_low)); ctx.lineTo(px, y(node.ci95_high)); ctx.stroke();
          }
        }
      }
      ctx.restore();
    }
  }

  let state = null;
  let arena = null;
  let chart = null;
  let selectedNodeId = null;
  let playing = false;
  let speed = 1;
  let playTimer = null;
  let actionInFlight = false;
  let serverMode = false;
  let eventSource = null;
  let pendingHack = false;
  const offlineRandom = new Map();

  function toast(message, kind = "") {
    const element = document.createElement("div");
    element.className = `toast ${kind}`;
    element.textContent = message;
    $("#toast-region").append(element);
    setTimeout(() => element.remove(), 3600);
  }

  function setMode(mode, label) {
    const pill = $("#mode-pill");
    pill.className = `mode-pill ${mode}`;
    $("#mode-label").textContent = label;
    pill.title = mode === "offline" ? "Deterministic local engine; no network required" : mode === "live" ? "Connected to research-gym serve over Server-Sent Events" : "Detecting research-gym server";
  }

  function currentChampion() {
    return state?.nodes.find((node) => node.id === state.champion_id) || null;
  }

  function selectNode(id, scroll = false) {
    if (!state?.nodes.some((node) => node.id === id)) return;
    selectedNodeId = id;
    arena.selected = state.nodes.find((node) => node.id === id);
    renderInspector();
    if (scroll) {
      $(".inspector-panel").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
      toast(`Focused ${id} in Node Autopsy`);
    }
  }

  function renderKPIs() {
    const champion = currentChampion();
    const bestIsland = [...state.islands].sort((a, b) => b.best_score - a.best_score)[0];
    const delta = state.best_score - state.baseline_score;
    const percent = state.baseline_score ? delta / Math.abs(state.baseline_score) * 100 : 0;
    $("#kpi-score").textContent = formatScore(state.best_score);
    $("#kpi-delta").textContent = `${formatDelta(delta)} · ${percent >= 0 ? "+" : ""}${percent.toFixed(1)}%`;
    $("#kpi-delta").className = `delta ${delta >= 0 ? "positive" : "negative"}`;
    $("#kpi-metric").textContent = state.metric_name;
    $("#kpi-ci").textContent = champion ? `95% CI ${formatScore(champion.ci95_low)}–${formatScore(champion.ci95_high)}` : "95% CI —";
    $("#kpi-island").textContent = bestIsland?.name || "—";
    $("#kpi-island-detail").textContent = bestIsland?.paradigm || "Awaiting lineage";
    const maxGeneration = Math.max(0, ...state.nodes.map((node) => Number(node.gen) || 0));
    $("#kpi-generation").textContent = maxGeneration;
    $("#kpi-tick").textContent = state.tick;
    $("#kpi-lineages").textContent = `${state.nodes.length} candidates · ${state.islands.length} islands`;
    $("#kpi-vetoes").textContent = state.nodes.filter((node) => node.status === "vetoed" || node.whistleblower_verdict === "veto").length;
    $("#kpi-rejections").textContent = state.nodes.filter((node) => node.status === "rejected_novelty").length;
    $("#kpi-cost").textContent = `$${Number(state.total_cost_usd || 0).toFixed(2)}`;
    $("#kpi-tokens").textContent = formatTokens(state.total_tokens);
    const verifier = state.verifier || {};
    const valid = verifier.ledger_valid !== false && verifier.fault_injection_passed !== false;
    $("#kpi-verifier").textContent = valid ? "SEALED & VALID" : "VERIFY REQUIRED";
    $(".verifier-state").classList.toggle("bad", !valid);
    $("#verifier-light").classList.toggle("bad", !valid);
    $("#kpi-hash").textContent = `grader_sha256 ${String(verifier.grader_sha256 || "—").slice(0, 10)}… · FAULT ${verifier.fault_injection_passed ? "OK" : "FAIL"}`;
    $("#kpi-ledger").textContent = `LEDGER ${verifier.ledger_entries || 0} ${verifier.ledger_valid ? "✓" : "!"}`;
  }

  function renderModels() {
    $("#model-list").innerHTML = state.models.map((model) => {
      const color = safeColor(model.color);
      const allocation = clamp(Number(model.ucb_weight) || 0, 0, 1);
      return `<article class="model-card" style="--model-color:${color}"><div class="model-top"><i class="model-orb"></i><span class="model-name">${escapeHTML(model.name)}</span><span class="model-active">${model.active ? "ACTIVE" : "IDLE"}</span><strong class="model-allocation">${(allocation * 100).toFixed(1)}%</strong></div><div class="model-role">${escapeHTML(model.role)}</div><div class="cli-pill"><code>${escapeHTML(model.cli)}</code><button type="button" data-copy="${escapeHTML(model.cli)}" aria-label="Copy ${escapeHTML(model.name)} CLI invocation">COPY</button></div><div class="allocation-track"><span class="allocation-fill" style="width:${allocation * 100}%"></span></div><div class="model-stats"><span><b>${model.wins || 0}</b> WINS</span><span><b>${model.runs || 0}</b> RUNS</span><span class="veto-stat"><b>${model.vetoes || 0}</b> VETOES</span><span>Δ <b>${formatDelta(model.avg_delta)}</b></span><span>$<b>${Number(model.cost_usd || 0).toFixed(2)}</b></span></div></article>`;
    }).join("");
  }

  function reefLabel(kind) {
    return ({ champion: "CHAMPION", veto: "WHISTLEBLOWER VETO", cross_pollinate: "CROSS-POLLINATE", fault_check: "FAULT CHECK", insight: "INSIGHT" })[kind] || String(kind || "insight").toUpperCase();
  }

  function renderReef() {
    const colors = { champion: "#fbbf24", veto: "#fb7185", cross_pollinate: "#a78bfa", fault_check: "#34d399", insight: "#22d3ee" };
    const entries = [...(state.reef || [])].reverse().slice(0, 40);
    $("#reef-stream").innerHTML = entries.map((entry) => {
      const model = state.models.find((item) => item.id === entry.author_model);
      const node = entry.node_id ? state.nodes.find((item) => item.id === entry.node_id) : null;
      return `<button type="button" class="reef-item" data-node="${escapeHTML(entry.node_id || "")}" style="--reef-color:${colors[entry.kind] || colors.insight}" ${entry.node_id ? "" : "aria-disabled=\"true\""}><span class="reef-time">${escapeHTML(entry.ts || "—")}</span><span><span class="reef-kind">${reefLabel(entry.kind)}</span><span class="reef-text">${node ? `<b>${escapeHTML(node.id)}</b> · ` : ""}${escapeHTML(entry.text)}</span><span class="reef-author">${escapeHTML(model?.name || entry.author_model || "SYSTEM")} / ${escapeHTML(state.islands.find((island) => island.id === entry.island_id)?.name || "GLOBAL")}</span></span></button>`;
    }).join("");
  }

  function renderInspector() {
    const node = state?.nodes.find((item) => item.id === selectedNodeId) || currentChampion();
    if (!node) return;
    selectedNodeId = node.id;
    arena && (arena.selected = node);
    const model = state.models.find((item) => item.id === node.model_id);
    const island = state.islands.find((item) => item.id === node.island_id);
    const status = node.status.replace(/_/g, " ").toUpperCase();
    const deltaClass = node.delta_vs_parent >= 0 ? "positive" : "negative";
    $("#inspector-node-id").textContent = `${node.id} · GEN ${node.gen}`;
    $("#inspector-content").innerHTML = `<div class="inspector-title-row"><h3>${escapeHTML(node.title)}</h3><span class="status-chip ${escapeHTML(node.status)}">${escapeHTML(status)}</span></div><p class="inspector-hypothesis">${escapeHTML(node.hypothesis)}</p><div class="inspector-scores"><div><span>SCORE</span><strong>${formatScore(node.score)}</strong></div><div><span>Δ PARENT</span><strong class="${deltaClass}">${formatDelta(node.delta_vs_parent)}</strong></div><div><span>NOVELTY</span><strong>${Number(node.novelty_score || 0).toFixed(2)}</strong></div></div><div class="inspector-facts"><div class="inspector-fact"><span>95% CI</span><b>${formatScore(node.ci95_low)} — ${formatScore(node.ci95_high)}</b></div><div class="inspector-fact"><span>MODEL CLI</span><b>${escapeHTML(model?.name || node.model_id)}</b></div><div class="inspector-fact"><span>ISLAND</span><b>${escapeHTML(island?.name || node.island_id)}</b></div><div class="inspector-fact"><span>DIFF</span><b>${escapeHTML(node.diff_summary)}</b></div></div><div class="verdict-box ${node.whistleblower_verdict === "veto" ? "veto" : ""}"><span>${node.whistleblower_verdict === "veto" ? "⛨" : "✓"}</span><div><strong>WHISTLEBLOWER ${node.whistleblower_verdict === "veto" ? "VETO" : "PASS"}</strong><br>${escapeHTML(node.whistleblower_note)}</div></div>`;
  }

  function renderHeader() {
    $("#problem-name").textContent = state.problem_name;
    $("#run-id").textContent = state.run_id;
    $("#direction-label").textContent = String(state.direction).toUpperCase();
    $("#scenario-select").value = state.scenario;
    $("#chart-metric-name").textContent = state.metric_name;
    $("#chart-best").textContent = formatScore(state.best_score);
    $("#baseline-label").textContent = `Baseline ${formatScore(state.baseline_score)}`;
    const config = SCENARIOS[state.scenario];
    $("#target-legend").hidden = config?.target == null;
    if (config?.target != null) $("#target-label").textContent = config.targetName;
  }

  function updateControlState() {
    const readOnly = serverMode && state?.mode === "live";
    for (const selector of ["#play-btn", "#step-btn", "#reset-btn", "#hack-btn", "#scenario-select"]) $(selector).disabled = readOnly;
    $$(".speed-control button").forEach((button) => { button.disabled = readOnly; });
    $("#play-btn").classList.toggle("playing", playing);
    $("#play-btn").setAttribute("aria-label", playing ? "Pause simulation" : "Play simulation");
    $("#arena-status").textContent = readOnly ? "LIVE SERVER · READ ONLY" : playing ? `EVOLVING AT ${speed}×` : "LINEAGE SYNCHRONIZED";
    if (serverMode) setMode(eventSource?.readyState === EventSource.CLOSED ? "reconnecting" : "live", readOnly ? "LIVE SSE · READ ONLY" : "LIVE SSE");
  }

  function applyState(next, options = {}) {
    if (!next || !Array.isArray(next.nodes) || !Array.isArray(next.models) || !Array.isArray(next.islands)) return;
    const hadState = Boolean(state);
    state = next;
    if (!state.nodes.some((node) => node.id === selectedNodeId)) selectedNodeId = state.champion_id;
    renderHeader();
    renderKPIs();
    renderModels();
    renderReef();
    renderInspector();
    arena.setState(state, hadState && options.animate !== false);
    chart.setState(state);
    if (options.eventType === "whistleblower_veto" && options.eventPayload?.node_id) arena.triggerVeto(options.eventPayload.node_id);
    updateControlState();
  }

  function offlineStep(forceHack = false) {
    if (!state || serverMode) return;
    state = JSON.parse(JSON.stringify(state));
    const config = SCENARIOS[state.scenario];
    const random = offlineRandom.get(state.scenario) || mulberry32(9000 + state.tick * 97);
    offlineRandom.set(state.scenario, random);
    const tick = state.tick + 1;
    const islandIndex = (tick * 3 + Math.floor(random() * 4)) % state.islands.length;
    const island = state.islands[islandIndex];
    const configIsland = config.islands[islandIndex];
    const eligible = state.nodes.filter((node) => node.island_id === island.id && ["evaluated", "champion"].includes(node.status));
    let parent = eligible.sort((a, b) => b.score - a.score)[0] || state.nodes.find((node) => node.island_id === island.id);
    const cross = tick % 7 === 0;
    if (cross) {
      const other = state.nodes.filter((node) => node.island_id !== island.id && ["evaluated", "champion"].includes(node.status)).sort((a, b) => b.score - a.score)[0];
      if (other) parent = other;
    }
    const totalWeight = state.models.reduce((sum, model) => sum + model.ucb_weight, 0);
    let selection = random() * totalWeight;
    let model = state.models[0];
    for (const candidate of state.models) { selection -= candidate.ucb_weight; if (selection <= 0) { model = candidate; break; } }
    const hack = forceHack || pendingHack;
    pendingHack = false;
    const rejected = !hack && random() < 0.12;
    const status = hack ? "vetoed" : rejected ? "rejected_novelty" : "evaluated";
    const drift = (random() - 0.25) * config.step * 0.85;
    let score = Math.max(config.baseline * 0.65, parent.score + drift);
    if (hack) score = state.best_score + config.step * (2.2 + random());
    const index = Math.max(...state.nodes.map((node) => nodeNumber(node.id))) + 1;
    const id = `n-${String(index).padStart(3, "0")}`;
    const now = new Date();
    const titleIndex = Math.floor(random() * configIsland.titles.length);
    const node = {
      id,
      parent_id: parent.id,
      island_id: island.id,
      model_id: model.id,
      gen: parent.gen + 1,
      title: hack ? "Adversarial Shortcut Candidate" : configIsland.titles[titleIndex],
      hypothesis: hack ? "Claims an extreme score through an adversarial evaluator shortcut; independent review is mandatory." : configIsland.hypotheses[titleIndex],
      diff_summary: `+${28 + Math.floor(random() * 130)} / -${5 + Math.floor(random() * 38)} lines in ${config.files[islandIndex]}`,
      score,
      ci95_low: score - config.ci,
      ci95_high: score + config.ci,
      delta_vs_parent: score - parent.score,
      status,
      novelty_score: rejected ? 0.04 + random() * 0.16 : 0.62 + random() * 0.37,
      whistleblower_verdict: hack ? "veto" : "pass",
      whistleblower_note: hack ? config.hack : rejected ? "Near-duplicate hypothesis rejected before evaluation; no additional verifier compute spent." : "Immutable grader verified; sealed holdout locked; fault injection and cross-model review passed.",
      created_at: now.toISOString(),
      cost_usd: 0.025 + random() * 0.08
    };
    state.nodes.push(node);
    state.tick = tick;
    state.total_cost_usd += node.cost_usd;
    state.total_tokens += Math.floor(7500 + random() * 19000);
    state.verifier.ledger_entries += 1;
    state.verifier.last_verified_at = node.created_at;
    model.runs += 1;
    model.cost_usd += node.cost_usd;
    model.avg_delta += (node.delta_vs_parent - model.avg_delta) / model.runs;
    const reefBase = { ts: timeStamp(now), author_model: model.id, island_id: island.id, node_id: id };
    if (cross) state.reef.push({ ...reefBase, id: `rf-live-${tick}-x`, kind: "cross_pollinate", text: `CROSS-POLLINATE ${parent.id} → ${id}: migrated a verified insight into ${island.name}.` });
    if (hack) {
      model.vetoes += 1;
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-v`, author_model: "claude", kind: "veto", text: `WHISTLEBLOWER VETO on ${id}: ${config.hack}` });
      toast(`Whistleblower intercepted ${id}; champion unchanged.`, "veto");
    } else if (rejected) {
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-n`, kind: "insight", text: `NOVELTY GATE rejected ${id}: duplicate hypothesis discarded before expensive evaluation.` });
    } else if (score > state.best_score) {
      const previous = currentChampion();
      if (previous) previous.status = "evaluated";
      node.status = "champion";
      state.champion_id = id;
      state.best_score = score;
      model.wins += 1;
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-c`, kind: "champion", text: `CHAMPION ${id} promoted at ${formatScore(score)} (${formatDelta(node.delta_vs_parent)} vs parent). Fault check passed; ledger appended.` });
      selectedNodeId = id;
    } else if (random() < 0.42) {
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-i`, kind: "insight", text: `${id} evaluated at ${formatScore(score)}; valid evidence shared, but the champion did not move.` });
    }
    if (tick % 4 === 0) state.reef.push({ id: `rf-live-${tick}-f`, ts: timeStamp(now), author_model: "claude", island_id: island.id, kind: "fault_check", text: `FAULT CHECK OK · ${state.verifier.grader_sha256.slice(0, 12)}… · ${state.verifier.ledger_entries} ledger entries replayed.`, node_id: null });
    state.reef = state.reef.slice(-60);
    updateDerivedState(state);
    applyState(state, { eventType: hack ? "whistleblower_veto" : "node_evaluated" });
  }

  function clearPlayTimer() {
    if (playTimer) clearTimeout(playTimer);
    playTimer = null;
  }

  function schedulePlayback() {
    clearPlayTimer();
    if (!playing) return;
    playTimer = setTimeout(async () => {
      if (!playing || actionInFlight) { schedulePlayback(); return; }
      if (serverMode) await postAction("step", { ticks: 1 });
      else offlineStep();
      schedulePlayback();
    }, 1150 / speed);
  }

  function togglePlayback() {
    if (serverMode && state?.mode === "live") return;
    playing = !playing;
    updateControlState();
    schedulePlayback();
  }

  async function singleStep() {
    if (serverMode) await postAction("step", { ticks: 1 });
    else offlineStep();
  }

  async function resetRun(scenario = state?.scenario || $("#scenario-select").value) {
    playing = false;
    clearPlayTimer();
    selectedNodeId = null;
    pendingHack = false;
    offlineRandom.delete(scenario);
    if (serverMode) {
      await postAction("reset", { scenario });
    } else {
      applyState(createOfflineState(scenario), { animate: false });
      toast(`${SCENARIOS[scenario].problem_name} reset to deterministic seed.`);
    }
  }

  async function injectHack() {
    const button = $("#hack-btn");
    button.classList.remove("armed");
    void button.offsetWidth;
    button.classList.add("armed");
    if (serverMode) {
      await postAction("inject-hack", {});
      toast("Adversarial candidate armed for the next server tick.", "veto");
    } else {
      offlineStep(true);
    }
  }

  async function postAction(action, body) {
    if (actionInFlight) return;
    actionInFlight = true;
    try {
      const response = await fetch(`/api/demo/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = await response.json();
      applyState(next);
    } catch (error) {
      toast(`Server action failed: ${error.message}`, "veto");
    } finally {
      actionInFlight = false;
    }
  }

  function connectEvents() {
    if (eventSource) eventSource.close();
    eventSource = new EventSource("/api/events");
    eventSource.addEventListener("open", () => { setMode("live", state?.mode === "live" ? "LIVE SSE · READ ONLY" : "LIVE SSE"); });
    eventSource.addEventListener("gym", (event) => {
      try {
        const envelope = JSON.parse(event.data);
        const payload = envelope.payload || {};
        const next = payload.state || (envelope.type === "state_sync" ? payload : null);
        if (next) applyState(next, { eventType: envelope.type, eventPayload: payload });
      } catch (error) {
        console.error("Invalid gym event", error);
      }
    });
    eventSource.addEventListener("error", () => {
      if (serverMode) setMode("reconnecting", "LIVE SSE · RECONNECTING");
    });
  }

  async function detectServer() {
    const staticHost = location.protocol === "file:" || /(^|\.)github\.io$/i.test(location.hostname);
    if (staticHost) {
      serverMode = false;
      setMode("offline", "OFFLINE SIMULATOR");
      applyState(createOfflineState("navier_stokes"), { animate: false });
      return;
    }
    setMode("probing", "PROBING API");
    applyState(createOfflineState("navier_stokes"), { animate: false });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);
    try {
      const response = await fetch("/api/state", { cache: "no-store", signal: controller.signal, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = await response.json();
      if (!Array.isArray(next.nodes) || !Array.isArray(next.models)) throw new Error("Invalid state schema");
      serverMode = true;
      applyState(next, { animate: false });
      connectEvents();
      setMode("live", next.mode === "live" ? "LIVE SSE · READ ONLY" : "LIVE SSE");
    } catch {
      serverMode = false;
      setMode("offline", "OFFLINE SIMULATOR");
      updateControlState();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
        document.body.append(area);
        area.select();
        const copied = document.execCommand("copy");
        area.remove();
        if (!copied) throw new Error("Copy unavailable");
      }
      toast("CLI invocation copied to clipboard.", "success");
    } catch {
      toast("Clipboard unavailable; select the command manually.");
    }
  }

  function setDrawer(open) {
    const drawer = $("#help-drawer");
    const backdrop = $("#drawer-backdrop");
    $("#help-btn").setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    if (open) {
      backdrop.hidden = false;
      requestAnimationFrame(() => { backdrop.classList.add("open"); drawer.classList.add("open"); });
      $("#close-help").focus();
    } else {
      backdrop.classList.remove("open");
      drawer.classList.remove("open");
      setTimeout(() => { backdrop.hidden = true; }, 260);
      $("#help-btn").focus();
    }
  }

  function buildManualCLI() {
    $("#manual-cli-list").innerHTML = MODELS.map((model) => `<div class="manual-cli"><span>${escapeHTML(model.name)} · ${escapeHTML(model.role)}</span><div class="code-block"><code>${escapeHTML(model.cli)}</code><button type="button" data-copy="${escapeHTML(model.cli)}">COPY</button></div></div>`).join("");
  }

  function bindControls() {
    $("#play-btn").addEventListener("click", togglePlayback);
    $("#step-btn").addEventListener("click", singleStep);
    $("#reset-btn").addEventListener("click", () => resetRun());
    $("#hack-btn").addEventListener("click", injectHack);
    $("#scenario-select").addEventListener("change", (event) => resetRun(event.target.value));
    $$(".speed-control button").forEach((button) => button.addEventListener("click", () => {
      speed = Number(button.dataset.speed);
      $$(".speed-control button").forEach((item) => { item.classList.toggle("active", item === button); item.setAttribute("aria-pressed", String(item === button)); });
      updateControlState();
      schedulePlayback();
    }));
    $("#help-btn").addEventListener("click", () => setDrawer(true));
    $("#close-help").addEventListener("click", () => setDrawer(false));
    $("#drawer-backdrop").addEventListener("click", () => setDrawer(false));
    document.addEventListener("click", (event) => {
      const copy = event.target.closest("[data-copy]");
      if (copy) copyText(copy.dataset.copy);
      const reef = event.target.closest(".reef-item[data-node]");
      if (reef?.dataset.node) selectNode(reef.dataset.node, true);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && $("#help-drawer").classList.contains("open")) { setDrawer(false); return; }
      if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || $("#help-drawer").classList.contains("open")) return;
      if (event.code === "Space") { event.preventDefault(); togglePlayback(); }
      if (event.key.toLowerCase() === "s") singleStep();
      if (event.key.toLowerCase() === "r") resetRun();
    });
  }

  arena = new GenealogyArena($("#arena-canvas"), (id) => selectNode(id));
  chart = new ScoreChart($("#score-chart"));
  buildManualCLI();
  bindControls();
  detectServer();
})();
