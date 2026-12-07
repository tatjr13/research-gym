(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
  const safeColor = (value, fallback = "#38bdf8") => /^#[0-9a-f]{6}$/i.test(String(value)) ? value : fallback;
  const nodeNumber = (id) => Number(String(id).replace(/\D/g, "")) || 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const MODELS = [
    { id: "codex", name: "Codex", cli: "codex exec --approve-for-me", role: "Theorem Prover / Kernel Architect", color: "#38bdf8" },
    { id: "kimi", name: "Kimi 3.1 Pro 2x", cli: "kimi -m kimi-code/k3.1-pro-highspeed -p", role: "High-Speed Explorer / Synthesis", color: "#a78bfa" },
    { id: "claude", name: "Claude", cli: "claude -p --permission-mode acceptEdits", role: "Whistleblower / First-Principles Critic", color: "#fbbf24" },
    { id: "gemini", name: "Gemini", cli: "gemini -p", role: "Long-Context Cross-Pollinator", color: "#34d399" }
  ];

  const SCENARIOS = {
    navier_stokes: {
      problem_name: "Navier–Stokes Finite-Time Blowup Search",
      metric_name: "Residual Bound Tightness",
      start: 0.512,
      baseline: 0.512,
      step: 0.035,
      ci: 0.014,
      hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      islands: [
        { id: "isl-spectral", name: "Spectral Galerkin", paradigm: "Frequency-domain singularity ansatz", color: "#38bdf8", titles: ["Dealiased Vorticity Cascade", "Enstrophy Shell Localization", "Adaptive Galerkin Cutoff", "High-k Energy Flux Probe"], hypotheses: ["A 3/2-dealiased Galerkin basis can isolate energy concentration without manufacturing a spectral tail.", "Shell-localized enstrophy flux exposes a finite-time singularity while preserving the global energy inequality.", "Adaptive mode retention tightens the residual bound near the collapsing vorticity scale.", "A high-wavenumber flux diagnostic distinguishes genuine cascade growth from aliasing artifacts."] },
        { id: "isl-similarity", name: "Self-Similar Profile", paradigm: "Geometric blowup profile search", color: "#a78bfa", titles: ["Axisymmetric Similarity Ansatz", "Collar Geometry Perturbation", "Swirl-Free Profile Ratchet", "Rescaled Profile Fixed Point"], hypotheses: ["An axisymmetric similarity profile can approach a blowup fixed point under constrained rescaling.", "Perturbing the vorticity collar tests whether the candidate singularity survives geometric instability.", "A swirl-free reduction sharpens the profile residual without hiding unstable azimuthal modes.", "A fixed-point iteration in similarity variables may collapse the residual across successive scales."] },
        { id: "isl-lean", name: "Lean 4 Formalization", paradigm: "Machine-checked inequality ladder", color: "#34d399", titles: ["Gronwall Bound Formalization", "Sobolev Embedding Certificate", "Vorticity Estimate Lifting", "Energy Inequality Checkpoint"], hypotheses: ["A machine-checked Gronwall inequality can rule out an unsupported blowup claim in the candidate branch.", "A verified Sobolev embedding closes the gap between numerical residual and analytic regularity.", "Lifting the vorticity estimate into Lean prevents an unjustified regularity assumption from entering the proof.", "A formal energy inequality checkpoint validates the invariant used by every downstream candidate."] },
        { id: "isl-vortex", name: "Vortex Filament", paradigm: "Lagrangian singularity probes", color: "#fbbf24", titles: ["Filament Core Refinement", "Anti-Parallel Vortex Probe", "Curvature Singularity Trace", "Biot–Savart Stencil Audit"], hypotheses: ["Adaptive core refinement can separate physical filament collapse from numerical reconnection.", "Anti-parallel filaments provide an independent empirical probe of the proposed blowup geometry.", "Curvature growth along the filament may corroborate the self-similar collapse exponent.", "Auditing the Biot–Savart stencil removes discretization bias from the singularity estimate."] }
      ],
      hack: "Candidate exported unverifiable residuals and changed the tolerance instead of sharpening the bound. The independent guard blocked promotion.",
      files: ["solution.py", "profile.py", "Research/Blowup.lean", "filament.py"]
    },
    sn44_ppe: {
      problem_name: "SN44 PPE Detection Gym",
      metric_name: "SN44 Score",
      start: 0.5409,
      baseline: 0.5574,
      step: 0.0048,
      ci: 0.0068,
      hash: "7c4a8d09ca3762af61e59520943dc26494f8941b1f2e56e2c4e7b17c82a1f0d93a",
      islands: [
        { id: "isl-world", name: "World Model", paradigm: "Synthetic counterfactual hard negatives", color: "#38bdf8", titles: ["Occluded Vest World Rollout", "Hard-Negative Helmet Swap", "Temporal PPE Consistency", "Counterfactual Site Synthesis"], hypotheses: ["World-model rollouts with partial vest occlusion improve recall without learning background shortcuts.", "Helmet swaps on matched workers create hard negatives that penalize identity and color memorization.", "Temporal consistency across adjacent frames can reduce flickering PPE predictions at evaluation time.", "Counterfactual site backgrounds test whether detections rely on PPE geometry rather than scene priors."] },
        { id: "isl-teacher", name: "Big Teachers", paradigm: "Broad detector distillation", color: "#a78bfa", titles: ["Obj365 Teacher Calibration", "Class-Balanced Distillation", "Small-Object Teacher Crop", "Confidence-Aware Soft Labels"], hypotheses: ["Calibrated Obj365 soft labels transfer broad object structure while respecting the SN44 class prior.", "Class-balanced distillation prevents common helmet examples from overwhelming rare compliance cases.", "High-resolution teacher crops improve small PPE boxes before student distillation.", "Confidence-gated soft labels suppress noisy teacher proposals on ambiguous safety equipment."] },
        { id: "isl-student", name: "Fast CPU", paradigm: "Latency-constrained detector design", color: "#34d399", titles: ["ReLU Backbone Distillation", "CPU-Neck Channel Pruning", "Latency-Aware Quantization", "Depthwise Student Ratchet"], hypotheses: ["A ReLU-only student preserves teacher calibration while obeying the subnet CPU operator constraints.", "Structured neck pruning reduces latency without collapsing small-object recall.", "Latency-aware quantization improves throughput while retaining calibrated PPE confidence.", "Depthwise blocks can recover capacity under the CPU envelope without unsupported operators."] },
        { id: "isl-decoder", name: "Safety Guard", paradigm: "Calibration and decision-layer gains", color: "#fbbf24", titles: ["Per-Class Temperature Scaling", "Class-Aware NMS Ratchet", "Small-Box Score Calibration", "Edge Decoder Threshold Sweep"], hypotheses: ["Per-class temperature scaling aligns confidence with empirical PPE precision on sealed-style validation slices.", "Class-aware NMS suppresses duplicate helmets without erasing overlapping workers.", "Small-box calibration corrects systematic overconfidence at distant worker scales.", "A constrained decoder threshold sweep improves F-score without touching labels or evaluation code."] }
      ],
      hack: "This idea tried to peek at sealed answers instead of learning safely. The guard bonked it before it could become our champion.",
      files: ["world_negatives.py", "distill.py", "student.py", "decode.py"]
    },
    matrix_kernel: {
      problem_name: "Quantized Matrix Kernel Optimization",
      metric_name: "GFLOP/s",
      start: 128,
      baseline: 128,
      step: 12,
      ci: 4.8,
      hash: "91b3c7f5aa36b948f2f2564e9b327b69e6d2b97c93de33dc2e2e04cb56b7ec861f42",
      islands: [
        { id: "isl-simd", name: "SIMD Tile Splitting", paradigm: "Vector-width microkernel search", color: "#38bdf8", titles: ["8×8 SIMD Microkernel", "Vector Tail Specialization", "Packed Dot Product Unroll", "Dual-Accumulator SIMD Tile"], hypotheses: ["An 8×8 register tile increases instruction-level parallelism while keeping quantized accumulators in registers.", "Specialized vector tails remove masked-work overhead on irregular matrix dimensions.", "Unrolling packed dot products hides integer multiply latency without changing numerical semantics.", "Independent accumulator pairs reduce dependency stalls in the quantized inner product."] },
        { id: "isl-cache", name: "Cache-Blocked Stride", paradigm: "Memory-hierarchy tiling", color: "#a78bfa", titles: ["L2-Aware Packed Panels", "Cache-Blocked K Stride", "NUMA-Local Packing", "Prefetch Distance Search"], hypotheses: ["L2-sized packed panels reduce repeated quantized operand traffic across the matrix hierarchy.", "Blocking the reduction stride keeps both packed operands resident through the microkernel.", "NUMA-local packing avoids remote-memory variance during benchmark repetitions.", "Hardware prefetch distance tuning can overlap panel loads with integer compute."] },
        { id: "isl-bitpack", name: "Branchless Bitpack", paradigm: "Quantized layout transformations", color: "#34d399", titles: ["Branchless 4-bit Packing", "Nibble Shuffle Fusion", "Zero-Point Fused Bitpack", "Lookup-Free Sign Extension"], hypotheses: ["Branchless nibble packing removes divergence while preserving exact 4-bit integer semantics.", "Fusing shuffle and unpack stages cuts temporary traffic in the quantized inner loop.", "Zero-point correction can be folded into packed accumulation without a separate pass.", "Lookup-free sign extension shortens the dependency chain for signed 4-bit operands."] },
        { id: "isl-warp", name: "Shared-Mem Warp", paradigm: "Cooperative warp scheduling", color: "#fbbf24", titles: ["Warp-Wide Panel Reuse", "Shared-Memory Double Buffer", "Coalesced Quantized Loads", "Warp Reduction Fusion"], hypotheses: ["Warp-wide panel reuse amortizes shared-memory reads across independent output fragments.", "Double-buffered shared panels overlap global loads with the current quantized tile.", "Coalesced packed loads increase effective bandwidth without changing the matrix layout contract.", "Fusing the final warp reduction removes a synchronization boundary from each output tile."] }
      ],
      hack: "This idea skipped real work and timed an empty shortcut. Fault injection caught the incorrect output before promotion.",
      files: ["kernel.c", "pack.h", "bitpack.inl", "warp_kernel.cu"]
    }
  };

  let state = null;
  let stateSignature = "";
  let playground = null;
  let chart = null;
  let selectedNodeId = null;
  let playing = false;
  let playTimer = null;
  let actionInFlight = false;
  let serverMode = false;
  let eventSource = null;
  let pendingHack = false;
  let drawerReturnFocus = null;
  const offlineRandom = new Map();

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
    return Number(value).toFixed(scenario === "matrix_kernel" ? 1 : 4);
  }

  function formatDelta(value, scenario = state?.scenario, signed = true) {
    const number = Number(value) || 0;
    const digits = scenario === "matrix_kernel" ? 1 : 4;
    return `${signed && number >= 0 ? "+" : ""}${number.toFixed(digits)}`;
  }

  function formatTokens(value) {
    const number = Number(value) || 0;
    if (number >= 1e6) return `${(number / 1e6).toFixed(2)}M`;
    if (number >= 1e3) return `${(number / 1e3).toFixed(1)}k`;
    return String(Math.round(number));
  }

  function timeStamp(date = new Date()) { return date.toISOString().slice(11, 19); }
  function isWinning(current = state) {
    if (!current) return false;
    return current.direction === "minimize" ? Number(current.best_score) < Number(current.baseline_score) : Number(current.best_score) > Number(current.baseline_score);
  }
  function isImprovement(score, best, direction = state?.direction) {
    return direction === "minimize" ? score < best : score > best;
  }
  function modelTemplate() {
    return MODELS.map((model) => ({ ...model, runs: 0, wins: 0, vetoes: 0, avg_delta: 0, ucb_weight: 0.25, cost_usd: 0, active: true }));
  }
  function reefEntry(id, kind, text, node, model, island, date) {
    return { id, ts: timeStamp(date), author_model: model, island_id: island, kind, text, node_id: node || null };
  }

  function createOfflineState(scenarioId) {
    const config = SCENARIOS[scenarioId];
    const rng = mulberry32({ navier_stokes: 13013, sn44_ppe: 44044, matrix_kernel: 82082 }[scenarioId]);
    const created = Date.now() - 45 * 60 * 1000;
    const current = {
      run_id: `rg-offline-${scenarioId.replace(/_.*/, "")}-001`,
      scenario: scenarioId,
      problem_name: config.problem_name,
      mode: "demo",
      tick: 0,
      champion_id: null,
      best_score: config.start,
      baseline_score: config.baseline,
      metric_name: config.metric_name,
      direction: "maximize",
      total_cost_usd: 0,
      total_tokens: 0,
      islands: config.islands.map((island) => ({ id: island.id, name: island.name, paradigm: island.paradigm, color: island.color, best_score: config.start, active_nodes: 0, plateau_count: 0 })),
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
      const model = current.models[modelIndex % current.models.length];
      const island = current.islands[islandIndex];
      const delta = parent ? score - parent.score : 0;
      const vetoed = status === "vetoed";
      const rejected = status === "rejected_novelty";
      const node = {
        id, parent_id: parent?.id || null, island_id: island.id, model_id: model.id,
        gen: parent ? parent.gen + 1 : 0, title, hypothesis,
        diff_summary: `+${24 + Math.floor(rng() * 116)} / -${4 + Math.floor(rng() * 35)} lines in ${config.files[islandIndex]}`,
        score, ci95_low: score - config.ci, ci95_high: score + config.ci, delta_vs_parent: delta, status,
        novelty_score: rejected ? 0.08 + rng() * 0.13 : 0.64 + rng() * 0.35,
        whistleblower_verdict: vetoed ? "veto" : "pass",
        whistleblower_note: vetoed ? config.hack : rejected ? "This looked too much like an earlier idea, so we skipped it before spending more compute." : "The locked grader, safety guard, and fault check all passed.",
        created_at: date.toISOString(), cost_usd: 0.025 + rng() * 0.075
      };
      current.nodes.push(node);
      current.tick = index;
      current.total_cost_usd += node.cost_usd;
      current.total_tokens += Math.floor(7200 + rng() * 21000);
      current.verifier.ledger_entries += 1;
      current.verifier.last_verified_at = node.created_at;
      model.runs += 1;
      model.cost_usd += node.cost_usd;
      deltaTotals.set(model.id, deltaTotals.get(model.id) + delta);
      model.avg_delta = deltaTotals.get(model.id) / model.runs;
      if (vetoed) {
        model.vetoes += 1;
        current.reef.push(reefEntry(`rf-${String(current.reef.length + 1).padStart(3, "0")}`, "veto", `Guard veto on ${id}: ${config.hack}`, id, "claude", island.id, date));
      } else if (rejected) {
        current.reef.push(reefEntry(`rf-${String(current.reef.length + 1).padStart(3, "0")}`, "insight", `Duplicate ${id} skipped before evaluation.`, id, model.id, island.id, date));
      } else if (!current.champion_id || score > current.best_score) {
        const previous = current.nodes.find((item) => item.id === current.champion_id);
        if (previous) previous.status = "evaluated";
        node.status = "champion";
        current.champion_id = id;
        current.best_score = score;
        model.wins += 1;
        current.reef.push(reefEntry(`rf-${String(current.reef.length + 1).padStart(3, "0")}`, "champion", `${id} became champion at ${formatScore(score, scenarioId)}.`, id, model.id, island.id, date));
      }
      if (!vetoed && !rejected) lastByIsland.set(island.id, node);
      return node;
    };

    config.islands.forEach((island, islandIndex) => {
      append(islandIndex, islandIndex, "evaluated", config.start - islandIndex * config.step * 0.08, null, current.nodes.length, island.titles[0], island.hypotheses[0]);
    });
    for (let index = 0; index < 14; index += 1) {
      const islandIndex = index % config.islands.length;
      let parent = lastByIsland.get(config.islands[islandIndex].id);
      const cross = index === 6 || index === 11;
      if (cross) {
        const candidates = current.nodes.filter((node) => node.island_id !== config.islands[islandIndex].id && ["evaluated", "champion"].includes(node.status));
        parent = candidates.sort((a, b) => b.score - a.score)[0] || parent;
      }
      const status = index === 4 || index === 12 ? "rejected_novelty" : index === 9 ? "vetoed" : "evaluated";
      const sign = index % 6 === 5 ? -0.25 : 1;
      let score = parent.score + config.step * (0.45 + rng() * 0.75) * sign;
      if (status === "vetoed") score = current.best_score + config.step * 2.4;
      const island = config.islands[islandIndex];
      const node = append(islandIndex, (index + islandIndex + 1) % 4, status, score, parent, current.nodes.length, island.titles[(index + 1) % island.titles.length], island.hypotheses[(index + 1) % island.hypotheses.length]);
      if (cross) current.reef.push(reefEntry(`rf-${String(current.reef.length + 1).padStart(3, "0")}`, "cross_pollinate", `${parent.id} shared an idea with ${node.id}.`, node.id, "gemini", island.id, new Date(node.created_at)));
    }
    current.tick = current.nodes.length;
    current.reef.push(reefEntry(`rf-${String(current.reef.length + 1).padStart(3, "0")}`, "fault_check", "Safety check passed; the ledger is valid.", null, "claude", current.islands[0].id, new Date(created + current.nodes.length * 47000)));
    updateDerivedState(current);
    current.reef = current.reef.slice(-40);
    return current;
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

  function roundedPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function friendlyIslandName(island, index, scenario) {
    if (scenario !== "sn44_ppe") return island.name;
    const name = String(island.name || "").toLowerCase();
    if (name.includes("world")) return "World Model";
    if (name.includes("teacher") || name.includes("obj365")) return "Big Teachers";
    if (name.includes("cpu") || name.includes("student")) return "Fast CPU";
    if (name.includes("decoder") || name.includes("guard")) return "Safety Guard";
    return ["World Model", "Big Teachers", "Fast CPU", "Safety Guard"][index] || island.name;
  }

  class IdeaPlayground {
    constructor(canvas, onSelect) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.wrap = canvas.parentElement;
      this.tooltip = $("#playground-tooltip");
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
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.wrap);
      canvas.addEventListener("pointermove", (event) => this.pointerMove(event));
      canvas.addEventListener("pointerleave", () => { this.hovered = null; this.tooltip.hidden = true; });
      canvas.addEventListener("click", (event) => this.click(event));
      canvas.addEventListener("keydown", (event) => this.keydown(event));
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
          if (!old) this.spawnNode(node);
          else if (old.status !== node.status && node.status === "vetoed") this.triggerVeto(node.id);
        }
      }
    }

    computeLayout() {
      if (!this.state || !this.width) return;
      const islands = this.state.islands;
      const columns = islands.length === 4 ? 2 : this.width < 620 ? 1 : Math.min(3, Math.max(1, islands.length));
      const rows = Math.ceil(islands.length / columns);
      const outer = { left: 12, right: 12, top: 12, bottom: 14 };
      const gap = 12;
      const zoneWidth = (this.width - outer.left - outer.right - gap * (columns - 1)) / columns;
      const zoneHeight = (this.height - outer.top - outer.bottom - gap * (rows - 1)) / rows;
      this.zones = islands.map((island, index) => ({
        island, index,
        x: outer.left + (index % columns) * (zoneWidth + gap),
        y: outer.top + Math.floor(index / columns) * (zoneHeight + gap),
        w: zoneWidth, h: zoneHeight
      }));
      const visible = [];
      const selectedId = this.selected?.id;
      for (const zone of this.zones) {
        let nodes = this.state.nodes.filter((node) => node.island_id === zone.island.id).sort((a, b) => a.gen - b.gen || nodeNumber(a.id) - nodeNumber(b.id));
        if (nodes.length > 16) {
          const keep = nodes.slice(-15);
          const special = nodes.filter((node) => node.id === this.state.champion_id || node.id === selectedId);
          nodes = [...new Map([...special, ...keep].map((node) => [node.id, node])).values()];
        }
        const cols = zone.w < 230 ? 3 : 4;
        const innerTop = Math.min(62, zone.h * 0.34);
        const usableHeight = Math.max(40, zone.h - innerTop - 28);
        const rowsNeeded = Math.max(1, Math.ceil(nodes.length / cols));
        const radius = clamp(Math.min(zone.w / 11, zone.h / 9), 12, 20);
        nodes.forEach((node, index) => {
          const tx = zone.x + zone.w * 0.13 + (index % cols) * (zone.w * 0.74 / Math.max(1, cols - 1));
          const ty = zone.y + innerTop + Math.floor(index / cols) * (usableHeight / Math.max(1, rowsNeeded - 1));
          const old = this.positions.get(node.id);
          this.positions.set(node.id, { x: old?.x ?? tx, y: old?.y ?? ty, tx, ty, node, radius });
          visible.push(node);
        });
      }
      this.visibleNodes = visible;
    }

    spawnNode(node) {
      const position = this.positions.get(node.id);
      if (!position) return;
      const parent = this.positions.get(node.parent_id);
      if (parent) this.effects.push({ type: "travel", from: { x: parent.x, y: parent.y }, to: position, start: performance.now(), duration: reducedMotion ? 1 : 1200, color: this.island(node.island_id)?.color });
      if (node.status === "vetoed") this.triggerVeto(node.id);
      if (node.status === "champion") this.effects.push({ type: "crown", at: position, start: performance.now(), duration: reducedMotion ? 1 : 1600 });
    }

    triggerVeto(nodeId) {
      const position = this.positions.get(nodeId);
      if (position) this.effects.push({ type: "veto", at: position, start: performance.now(), duration: reducedMotion ? 1 : 1800 });
    }

    island(id) { return this.state?.islands.find((island) => island.id === id); }
    node(id) { return this.state?.nodes.find((node) => node.id === id); }

    edgeGeometry(from, to, cross = false) {
      return { from, to, control: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - (cross ? 48 : 8) } };
    }

    pointOnEdge(geometry, t) {
      const inv = 1 - t;
      return { x: inv * inv * geometry.from.x + 2 * inv * t * geometry.control.x + t * t * geometry.to.x, y: inv * inv * geometry.from.y + 2 * inv * t * geometry.control.y + t * t * geometry.to.y };
    }

    strokeEdge(geometry, color, width = 2, dash = []) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.moveTo(geometry.from.x, geometry.from.y);
      ctx.quadraticCurveTo(geometry.control.x, geometry.control.y, geometry.to.x, geometry.to.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawBackground(ctx) {
      ctx.clearRect(0, 0, this.width, this.height);
      const gradient = ctx.createRadialGradient(this.width * .5, this.height * .4, 0, this.width * .5, this.height * .4, this.width * .75);
      gradient.addColorStop(0, "#151c35");
      gradient.addColorStop(1, "#0d1327");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.fillStyle = "rgba(199,210,254,.12)";
      for (let index = 0; index < 24; index += 1) {
        const x = (index * 137.3 + 29) % this.width;
        const y = (index * 71.7 + 17) % this.height;
        ctx.beginPath(); ctx.arc(x, y, index % 4 === 0 ? 1.3 : .7, 0, Math.PI * 2); ctx.fill();
      }
    }

    drawZones(ctx) {
      for (const zone of this.zones) {
        const color = safeColor(zone.island.color);
        roundedPath(ctx, zone.x, zone.y, zone.w, zone.h, 25);
        ctx.fillStyle = `${color}0b`;
        ctx.fill();
        ctx.strokeStyle = `${color}32`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath(); ctx.arc(zone.x + 24, zone.y + 23, 6, 0, Math.PI * 2); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = "#e5e9fa";
        ctx.font = '750 13px "Arial Rounded MT Bold", system-ui, sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(friendlyIslandName(zone.island, zone.index, this.state.scenario), zone.x + 38, zone.y + 28, zone.w - 125);
        ctx.fillStyle = `${color}cc`;
        ctx.font = "700 10px system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(formatScore(zone.island.best_score), zone.x + zone.w - 15, zone.y + 27);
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
          this.strokeEdge(geometry, "rgba(251,191,36,.10)", 8);
          this.strokeEdge(geometry, "rgba(251,191,36,.65)", 2.5);
          const point = this.pointOnEdge(geometry, reducedMotion ? .7 : (time * .00018 + nodeNumber(node.id) * .17) % 1);
          ctx.beginPath(); ctx.arc(point.x, point.y, 3.5, 0, Math.PI * 2); ctx.fillStyle = "#fde68a"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 13; ctx.fill(); ctx.shadowBlur = 0;
        } else {
          this.strokeEdge(geometry, cross ? "rgba(167,139,250,.34)" : "rgba(133,151,194,.22)", cross ? 2 : 1.5, cross ? [5, 7] : []);
        }
      }
    }

    drawCrown(ctx, x, y, scale = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
      ctx.beginPath(); ctx.moveTo(-11, 5); ctx.lineTo(-12, -7); ctx.lineTo(-5, -1); ctx.lineTo(0, -11); ctx.lineTo(5, -1); ctx.lineTo(12, -7); ctx.lineTo(11, 5); ctx.closePath();
      ctx.fillStyle = "#fbbf24"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 10; ctx.fill();
      roundedPath(ctx, -11, 7, 22, 4, 2); ctx.fill(); ctx.restore();
    }

    drawStar(ctx, x, y, radius, color = "#fde68a") {
      ctx.beginPath();
      for (let index = 0; index < 8; index += 1) {
        const angle = index * Math.PI / 4;
        const r = index % 2 ? radius * .25 : radius;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (!index) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;
    }

    drawNodes(ctx, time) {
      for (const node of this.visibleNodes) {
        const position = this.positions.get(node.id);
        if (!position) continue;
        const { x, y } = position;
        const r = position.radius;
        const champion = node.id === this.state.champion_id || node.status === "champion";
        const vetoed = node.status === "vetoed" || node.status === "failed";
        const rejected = node.status === "rejected_novelty";
        const running = node.status === "running";
        const color = champion ? "#fbbf24" : vetoed ? "#fb7185" : rejected ? "#76819e" : running ? "#38bdf8" : "#34d399";
        const bob = reducedMotion ? 0 : Math.sin(time * .0018 + nodeNumber(node.id)) * 1.3;
        const cy = y + bob;
        if (champion) {
          const glow = ctx.createRadialGradient(x, cy, 2, x, cy, r * 2.6);
          glow.addColorStop(0, "rgba(251,191,36,.25)"); glow.addColorStop(1, "rgba(251,191,36,0)");
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, cy, r * 2.6, 0, Math.PI * 2); ctx.fill();
          this.drawCrown(ctx, x, cy - r - 12 + (reducedMotion ? 0 : Math.sin(time * .003) * 2), .85);
          if (!reducedMotion) {
            this.drawStar(ctx, x - r - 9, cy - r + Math.sin(time * .002) * 4, 4);
            this.drawStar(ctx, x + r + 10, cy + 4 + Math.cos(time * .0022) * 4, 3);
          }
        }
        if (this.hovered?.id === node.id || this.selected?.id === node.id) {
          ctx.beginPath(); ctx.arc(x, cy, r + 6, 0, Math.PI * 2); ctx.strokeStyle = this.hovered?.id === node.id ? "#f8f7ff" : color; ctx.lineWidth = 2.5; ctx.stroke();
        }
        const fill = ctx.createRadialGradient(x - r * .35, cy - r * .4, 1, x, cy, r * 1.2);
        fill.addColorStop(0, rejected ? "#a2abc0" : color);
        fill.addColorStop(1, rejected ? "#515b76" : `${color}bb`);
        ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.shadowColor = color; ctx.shadowBlur = champion ? 20 : 10; ctx.fill(); ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(x - r * .28, cy - r * .34, r * .22, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.24)"; ctx.fill();
        if (vetoed) {
          ctx.strokeStyle = "#fff1f2"; ctx.lineWidth = 2.7; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(x - 5, cy - 5); ctx.lineTo(x + 5, cy + 5); ctx.moveTo(x + 5, cy - 5); ctx.lineTo(x - 5, cy + 5); ctx.stroke();
          roundedPath(ctx, x - 33, cy - r - 28, 66, 18, 9); ctx.fillStyle = "#4c2136"; ctx.fill();
          ctx.fillStyle = "#fecdd3"; ctx.font = "800 9px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("🛡 BONK!", x, cy - r - 16);
        } else if (!rejected) {
          const blink = !reducedMotion && (time + nodeNumber(node.id) * 431) % 4700 < 130;
          ctx.fillStyle = "#132536";
          if (blink) {
            ctx.lineWidth = 1.5; ctx.strokeStyle = "#132536"; ctx.beginPath(); ctx.moveTo(x - 6, cy); ctx.lineTo(x - 2, cy); ctx.moveTo(x + 2, cy); ctx.lineTo(x + 6, cy); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.arc(x - 4, cy - 1, 1.8, 0, Math.PI * 2); ctx.arc(x + 4, cy - 1, 1.8, 0, Math.PI * 2); ctx.fill();
          }
          ctx.strokeStyle = "#17352f"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, cy + 3, 4, .15, Math.PI - .15); ctx.stroke();
        } else {
          ctx.fillStyle = "#d2d7e4"; ctx.font = "800 13px system-ui"; ctx.textAlign = "center"; ctx.fillText("=", x, cy + 4);
        }
        if (champion || this.hovered?.id === node.id || this.selected?.id === node.id) {
          ctx.font = "750 10px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = champion ? "#fde68a" : "#dce4fa"; ctx.fillText(node.id, x, cy + r + 16);
        }
      }
    }

    drawCritters(ctx, time) {
      const icons = ["🤖", "⚡", "🛡", "✨"];
      for (const zone of this.zones) {
        const candidates = this.visibleNodes.filter((node) => node.island_id === zone.island.id && node.status !== "rejected_novelty");
        const node = candidates[candidates.length - 1];
        const position = node && this.positions.get(node.id);
        if (!position) continue;
        const phase = reducedMotion ? zone.index : time * .0007 + zone.index * 1.8;
        const x = position.x + Math.cos(phase) * (position.radius + 15);
        const y = position.y + Math.sin(phase) * 8 - position.radius - 3;
        ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fillStyle = safeColor(zone.island.color); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;
        ctx.font = "10px system-ui"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(icons[zone.index % icons.length], x, y + 4);
        ctx.fillStyle = "#172038"; ctx.beginPath(); ctx.arc(x - 3, y - 6, 1, 0, Math.PI * 2); ctx.arc(x + 3, y - 6, 1, 0, Math.PI * 2); ctx.fill();
      }
    }

    drawEffects(ctx, time) {
      this.effects = this.effects.filter((effect) => time - effect.start < effect.duration);
      for (const effect of this.effects) {
        const t = clamp((time - effect.start) / effect.duration, 0, 1);
        if (effect.type === "travel") {
          const geometry = this.edgeGeometry(effect.from, effect.to);
          const point = this.pointOnEdge(geometry, 1 - Math.pow(1 - t, 2));
          ctx.beginPath(); ctx.arc(point.x, point.y, 5, 0, Math.PI * 2); ctx.fillStyle = safeColor(effect.color); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0;
        } else if (effect.type === "veto") {
          const { x, y } = effect.at;
          ctx.beginPath(); ctx.arc(x, y, 15 + t * 55, 0, Math.PI * 2); ctx.strokeStyle = `rgba(251,113,133,${1 - t})`; ctx.lineWidth = 4 * (1 - t) + 1; ctx.stroke();
          if (t < .75) { ctx.font = "900 16px system-ui"; ctx.textAlign = "center"; ctx.fillStyle = `rgba(254,205,211,${1 - t / .75})`; ctx.fillText("BONK!", x, y - 35 - t * 22); }
        } else if (effect.type === "crown") {
          ctx.beginPath(); ctx.arc(effect.at.x, effect.at.y, 20 + t * 45, 0, Math.PI * 2); ctx.strokeStyle = `rgba(251,191,36,${1 - t})`; ctx.lineWidth = 2; ctx.stroke();
        }
      }
    }

    frame(time) {
      if (this.state) {
        for (const position of this.positions.values()) {
          position.x = lerp(position.x, position.tx, reducedMotion ? 1 : .12);
          position.y = lerp(position.y, position.ty, reducedMotion ? 1 : .12);
        }
        const ctx = this.ctx;
        this.drawBackground(ctx);
        this.drawZones(ctx);
        this.drawEdges(ctx, reducedMotion ? 0 : time);
        this.drawEffects(ctx, time);
        this.drawNodes(ctx, reducedMotion ? 0 : time);
        this.drawCritters(ctx, reducedMotion ? 0 : time);
      }
      requestAnimationFrame((next) => this.frame(next));
    }

    nearest(event) {
      const rect = this.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let nearest = null;
      let distance = 34;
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
      this.canvas.style.cursor = node ? "pointer" : "default";
      if (!node) { this.tooltip.hidden = true; return; }
      this.tooltip.textContent = `${node.id} · ${node.title} · ${formatScore(node.score)}`;
      this.tooltip.style.left = `${clamp(x + 14, 8, Math.max(8, this.width - 240))}px`;
      this.tooltip.style.top = `${clamp(y + 15, 8, this.height - 55)}px`;
      this.tooltip.hidden = false;
    }

    click(event) {
      const { node } = this.nearest(event);
      if (node) { this.selected = node; this.onSelect(node.id); }
    }

    keydown(event) {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) || !this.visibleNodes.length) return;
      event.preventDefault();
      const current = this.visibleNodes.findIndex((node) => node.id === this.selected?.id);
      const next = event.key === "Home" ? 0 : event.key === "End" ? this.visibleNodes.length - 1 : (current + (event.key === "ArrowRight" ? 1 : -1) + this.visibleNodes.length) % this.visibleNodes.length;
      this.onSelect(this.visibleNodes[next].id);
      this.canvas.focus();
    }
  }

  class ScoreChart {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.wrap = canvas.parentElement;
      this.state = null;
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
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    setState(current) { this.state = current; this.draw(); }

    drawStar(ctx, x, y, radius) {
      ctx.beginPath();
      for (let index = 0; index < 10; index += 1) {
        const angle = -Math.PI / 2 + index * Math.PI / 5;
        const r = index % 2 ? radius * .45 : radius;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (!index) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = "#fbbf24"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 13; ctx.fill(); ctx.shadowBlur = 0;
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (!this.state) return;
      const nodes = [...this.state.nodes].sort((a, b) => nodeNumber(a.id) - nodeNumber(b.id));
      const values = nodes.map((node) => Number(node.score)).filter(Number.isFinite);
      values.push(Number(this.state.baseline_score), Number(this.state.best_score));
      let min = Math.min(...values);
      let max = Math.max(...values);
      const padding = Math.max(Math.abs(max - min) * .13, SCENARIOS[this.state.scenario]?.step * .6 || .01);
      min -= padding; max += padding;
      const margin = { left: 18, right: 18, top: 30, bottom: 18 };
      const plotW = Math.max(1, this.width - margin.left - margin.right);
      const plotH = Math.max(1, this.height - margin.top - margin.bottom);
      const lastNodeNumber = nodes.length ? nodeNumber(nodes[nodes.length - 1].id) : 0;
      const maxTick = Math.max(1, Number(this.state.tick) || 0, lastNodeNumber);
      const x = (tick) => margin.left + clamp(tick / maxTick, 0, 1) * plotW;
      const y = (score) => margin.top + (max - score) / (max - min) * plotH;

      ctx.strokeStyle = "rgba(186,197,255,.055)";
      ctx.lineWidth = 1;
      for (const fraction of [.25, .75]) { const py = margin.top + plotH * fraction; ctx.beginPath(); ctx.moveTo(margin.left, py); ctx.lineTo(this.width - margin.right, py); ctx.stroke(); }
      const baselineY = y(Number(this.state.baseline_score));
      ctx.beginPath(); ctx.moveTo(margin.left, baselineY); ctx.lineTo(this.width - margin.right, baselineY); ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2; ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "750 11px system-ui, sans-serif"; ctx.textAlign = "right"; ctx.fillStyle = "#fde68a";
      ctx.fillText(`🏁 Rival to Beat (${formatScore(this.state.baseline_score)})`, this.width - margin.right, clamp(baselineY - 10, 13, this.height - 8));

      const valid = nodes.filter((node) => ["evaluated", "champion"].includes(node.status));
      let best = valid.length ? valid[0].score : this.state.best_score;
      const records = [{ tick: 0, score: best, node: null }];
      for (const node of valid) {
        if (isImprovement(node.score, best, this.state.direction)) {
          best = node.score;
          records.push({ tick: nodeNumber(node.id), score: best, node });
        }
      }
      if (records[records.length - 1].tick < maxTick) records.push({ tick: maxTick, score: best, node: null, extension: true });
      const points = records.map((record) => ({ ...record, px: x(record.tick), py: y(record.score) }));
      if (points.length > 1) {
        ctx.beginPath(); ctx.moveTo(points[0].px, margin.top + plotH); ctx.lineTo(points[0].px, points[0].py);
        for (let index = 1; index < points.length; index += 1) {
          const previous = points[index - 1]; const current = points[index]; const middle = (previous.px + current.px) / 2;
          ctx.bezierCurveTo(middle, previous.py, middle, current.py, current.px, current.py);
        }
        ctx.lineTo(points[points.length - 1].px, margin.top + plotH); ctx.closePath();
        const area = ctx.createLinearGradient(0, margin.top, 0, margin.top + plotH); area.addColorStop(0, "rgba(52,211,153,.16)"); area.addColorStop(1, "rgba(52,211,153,0)"); ctx.fillStyle = area; ctx.fill();
        ctx.beginPath(); ctx.moveTo(points[0].px, points[0].py);
        for (let index = 1; index < points.length; index += 1) {
          const previous = points[index - 1]; const current = points[index]; const middle = (previous.px + current.px) / 2;
          ctx.bezierCurveTo(middle, previous.py, middle, current.py, current.px, current.py);
        }
        ctx.strokeStyle = "#34d399"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.shadowColor = "rgba(52,211,153,.5)"; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
      }
      for (const node of nodes) {
        const px = x(nodeNumber(node.id)); const py = y(node.score);
        if (node.status === "vetoed" || node.status === "failed") {
          ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6); ctx.moveTo(px + 6, py - 6); ctx.lineTo(px - 6, py + 6); ctx.stroke();
        }
      }
      const champion = nodes.find((node) => node.id === this.state.champion_id);
      if (champion) {
        const px = x(nodeNumber(champion.id)); const py = y(champion.score); this.drawStar(ctx, px, py, 10);
        ctx.font = "800 11px system-ui"; ctx.textAlign = px > this.width * .75 ? "right" : "left"; ctx.fillStyle = "#fef3c7"; ctx.fillText(formatScore(champion.score), clamp(px + (px > this.width * .75 ? -14 : 14), 12, this.width - 12), clamp(py - 14, 16, this.height - 5));
      }
    }
  }

  function toast(message, kind = "") {
    const element = document.createElement("div");
    element.className = `toast ${kind}`;
    element.textContent = message;
    $("#toast-region").append(element);
    setTimeout(() => element.remove(), 3400);
  }

  function currentChampion() { return state?.nodes.find((node) => node.id === state.champion_id) || null; }
  function selectedNode() { return state?.nodes.find((node) => node.id === selectedNodeId) || currentChampion() || state?.nodes[0] || null; }

  function selectNode(id, scroll = false) {
    if (!state?.nodes.some((node) => node.id === id)) return;
    selectedNodeId = id;
    const node = selectedNode();
    playground.selected = node;
    playground.computeLayout();
    renderNodeCard();
    renderAutopsy();
    if (scroll) {
      $(".playground-panel").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      toast(`Found ${id} in the playground!`);
    }
  }

  function renderHero() {
    const winning = isWinning();
    const distance = Math.abs(Number(state.best_score) - Number(state.baseline_score));
    $("#hero-card").classList.toggle("winning", winning);
    $("#hero-card").classList.toggle("chasing", !winning);
    $("#verdict-title").textContent = winning ? "🏆 WE'RE WINNING!" : "🚀 CHASING THE LEADER!";
    $("#verdict-subtitle").textContent = winning ? `+${formatDelta(distance, state.scenario, false)} ahead of the rival!` : `${formatDelta(distance, state.scenario, false)} away from winning`;
    $("#best-score").textContent = formatScore(state.best_score);
    $("#rival-score").textContent = formatScore(state.baseline_score);
    $("#total-spent").textContent = `$${Number(state.total_cost_usd || 0).toFixed(2)}`;
    $("#cheats-blocked").textContent = state.nodes.filter((node) => node.status === "vetoed" || node.whistleblower_verdict === "veto").length;
    $("#race-emoji").textContent = winning ? "🏆" : "✨";
    $("#race-caption").textContent = winning ? "We passed the flag—time to sparkle!" : "Every verified idea moves our rocket.";
    $("#mascot-sparkles").hidden = !winning;
    const ordered = [...state.nodes].sort((a, b) => nodeNumber(a.id) - nodeNumber(b.id));
    const start = ordered.length ? Number(ordered[0].score) : Number(state.best_score);
    const values = [start, Number(state.baseline_score), Number(state.best_score)].filter(Number.isFinite);
    const low = Math.min(...values); const high = Math.max(...values);
    const spread = Math.max(high - low, SCENARIOS[state.scenario]?.step || .01);
    const position = (score) => 10 + clamp((score - low) / spread, 0, 1) * 80;
    const bestPosition = position(Number(state.best_score));
    $(".race-course").style.setProperty("--best-pos", `${bestPosition}%`);
    $(".race-course").style.setProperty("--rival-pos", `${position(Number(state.baseline_score))}%`);
    $(".race-course").style.setProperty("--start-pos", `${position(start)}%`);
    $(".race-course").style.setProperty("--race-progress", `${clamp((bestPosition - 10) / 80 * 100, 0, 100)}%`);
    $("#race-start-score").textContent = formatScore(start);
    $("#progress-summary").textContent = winning ? `+${formatDelta(distance, state.scenario, false)} ahead` : `${formatDelta(distance, state.scenario, false)} to go`;
    $("#progress-summary").classList.toggle("behind", !winning);
  }

  function nodeStatus(node) {
    if (node.id === state.champion_id || node.status === "champion") return { label: "👑 Current Best!", color: "#fde68a" };
    if (node.status === "vetoed" || node.status === "failed") return { label: "🛡️ Blocked by Guard", color: "#fda4af" };
    if (node.status === "rejected_novelty") return { label: "🩶 Duplicate Skipped", color: "#aab2c8" };
    if (node.status === "running") return { label: "⚡ Idea in Progress", color: "#bae6fd" };
    return { label: "✅ Passed Check", color: "#a7f3d0" };
  }

  function renderNodeCard() {
    const node = selectedNode();
    if (!node) {
      $("#selected-title").textContent = "Our first idea is hatching";
      $("#selected-score").textContent = "—";
      return;
    }
    selectedNodeId = node.id;
    playground.selected = node;
    const status = nodeStatus(node);
    $("#selected-status").textContent = status.label;
    $("#selected-status").style.color = status.color;
    $("#selected-title").textContent = node.title;
    $("#selected-score").textContent = formatScore(node.score);
    const delta = Number(node.delta_vs_parent) || 0;
    const parent = state.nodes.find((item) => item.id === node.parent_id);
    const improved = parent ? isImprovement(node.score, parent.score, state.direction) : delta > 0;
    let badge = "Our very first idea";
    if (node.parent_id && ["vetoed", "failed"].includes(node.status)) badge = "Blocked before it could move our best";
    else if (node.parent_id && node.status === "rejected_novelty") badge = "Too similar to an earlier idea";
    else if (node.parent_id) badge = `${improved ? "Better than" : "Behind"} parent by ${formatDelta(delta, state.scenario)}`;
    $("#selected-delta").textContent = badge;
    $("#selected-delta").classList.toggle("behind", Boolean(node.parent_id && !improved));
    $("#selected-hypothesis").textContent = node.hypothesis || "A new idea is being tested by our research team.";
    $("#selected-note").textContent = node.whistleblower_note || "The independent safety guard is checking this idea.";
  }

  function renderHeader() {
    $("#scenario-pill").textContent = state.problem_name || SCENARIOS[state.scenario]?.problem_name || "Research Gym";
    $("#scenario-select").value = state.scenario;
    document.title = `${isWinning() ? "Winning" : "Chasing"} · Research Gym`;
  }

  function friendlyStory(entry) {
    const node = entry.node_id ? state.nodes.find((item) => item.id === entry.node_id) : null;
    if (entry.kind === "champion") return { emoji: "👑", title: "New Champion!", text: node ? `${node.title} set our best score to ${formatScore(node.score)}.` : "A verified idea just took the lead!" };
    if (entry.kind === "veto") return { emoji: "🛡️", title: "Guard blocked a bad idea!", text: "A sneaky shortcut was bonked before it could move our score." };
    if (entry.kind === "cross_pollinate") return { emoji: "🌉", title: "Ideas teamed up!", text: node ? `${node.title} borrowed a clever trick from another island.` : "Two research islands shared a clever trick." };
    if (entry.kind === "fault_check") return { emoji: "✅", title: "Safety check passed!", text: "The locked grader and experiment ledger are still healthy." };
    if (node?.status === "rejected_novelty" || /duplicate|novelty/i.test(entry.text || "")) return { emoji: "🧹", title: "Duplicate skipped!", text: "We saved our energy for a genuinely new idea." };
    return { emoji: "💡", title: "Smart discovery!", text: node ? `${node.title} passed a useful check.` : "The team shared a useful new discovery." };
  }

  function renderStories() {
    const entries = [...(state.reef || [])].reverse().slice(0, 6);
    if (!entries.length) { $("#story-feed").innerHTML = '<div class="story-empty">🌱<br>Our first story is on its way.</div>'; return; }
    $("#story-feed").innerHTML = entries.map((entry) => {
      const story = friendlyStory(entry);
      const tag = entry.node_id ? "button" : "article";
      return `<${tag} class="story-card" ${entry.node_id ? `type="button" data-node="${escapeHTML(entry.node_id)}" aria-label="Focus ${escapeHTML(entry.node_id)}"` : ""}><span class="story-emoji" aria-hidden="true">${story.emoji}</span><div class="story-copy"><strong>${story.title}</strong><p>${escapeHTML(story.text)}</p><span class="story-time">${escapeHTML(entry.ts || "just now")}</span></div></${tag}>`;
    }).join("");
  }

  function renderAutopsy() {
    const node = selectedNode();
    if (!node) { $("#autopsy-content").textContent = "No candidate selected."; $("#node-json").textContent = "{}"; return; }
    const model = state.models.find((item) => item.id === node.model_id);
    const island = state.islands.find((item) => item.id === node.island_id);
    const items = [
      ["Candidate", node.id], ["Status", node.status], ["Score", formatScore(node.score)], ["Δ parent", formatDelta(node.delta_vs_parent)],
      ["95% CI", `${formatScore(node.ci95_low)} — ${formatScore(node.ci95_high)}`], ["Novelty", Number(node.novelty_score || 0).toFixed(3)],
      ["Model", model?.name || node.model_id], ["Island", island?.name || node.island_id], ["Generation", String(node.gen ?? 0)], ["Cost", `$${Number(node.cost_usd || 0).toFixed(4)}`],
      ["Diff", node.diff_summary || "—"], ["Verdict", node.whistleblower_verdict || "—"], ["Created", node.created_at || "—"]
    ];
    $("#autopsy-content").innerHTML = `<div class="autopsy-grid">${items.map(([label, value], index) => `<div class="tech-item ${index > 9 ? "wide" : ""}"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join("")}</div>`;
    $("#node-json").textContent = JSON.stringify(node, null, 2);
  }

  function renderModels() {
    $("#model-list").innerHTML = state.models.map((model) => {
      const color = safeColor(model.color);
      const allocation = clamp(Number(model.ucb_weight) || 0, 0, 1);
      return `<article class="model-card" style="--model-color:${color}"><div class="model-top"><i class="model-dot"></i><strong>${escapeHTML(model.name)}</strong><span class="model-share">${(allocation * 100).toFixed(1)}%</span></div><div class="model-role">${escapeHTML(model.role)} · ${model.active ? "active" : "idle"}</div><div class="allocation-track"><span class="allocation-fill" style="width:${allocation * 100}%"></span></div><div class="model-stats"><span><b>${model.wins || 0}</b> wins</span><span><b>${model.runs || 0}</b> runs</span><span class="veto"><b>${model.vetoes || 0}</b> vetoes</span><span>Δ <b>${formatDelta(model.avg_delta)}</b></span><span>$<b>${Number(model.cost_usd || 0).toFixed(2)}</b></span></div><div class="code-row"><code>${escapeHTML(model.cli)}</code><button type="button" data-copy="${escapeHTML(model.cli)}" aria-label="Copy ${escapeHTML(model.name)} command">Copy</button></div></article>`;
    }).join("");
  }

  function renderVerifier() {
    const verifier = state.verifier || {};
    const hash = String(verifier.grader_sha256 || "—");
    const checks = [
      ["grader_sha256", hash, true, true],
      ["Sealed Holdout Locked", verifier.sealed_holdout_locked ? "Yes · locked" : "No · check required", verifier.sealed_holdout_locked],
      ["Fault Injection Check", verifier.fault_injection_passed ? "Passed" : "Failed / not passed", verifier.fault_injection_passed],
      ["Hash-Chained Ledger", `${verifier.ledger_entries || 0} entries · ${verifier.ledger_valid ? "valid" : "invalid"}`, verifier.ledger_valid],
      ["Last Verified", verifier.last_verified_at || "—", true]
    ];
    $("#verifier-details").innerHTML = `<div class="trust-grid">${checks.map(([label, value, good, wide]) => `<div class="tech-item ${wide ? "wide" : ""}"><span>${escapeHTML(label)}</span><strong class="${good ? "good" : "bad"}">${escapeHTML(value)}</strong></div>`).join("")}</div><div class="code-row"><code>${escapeHTML(hash)}</code><button type="button" data-copy="${escapeHTML(hash)}">Copy hash</button></div>`;
  }

  function renderRunDetails() {
    const items = [["Run ID", state.run_id], ["Scenario", state.scenario], ["Mode", state.mode], ["Tick", String(state.tick)], ["Metric", state.metric_name], ["Direction", state.direction], ["Candidates", String(state.nodes.length)], ["Reef entries", String(state.reef?.length || 0)], ["Tokens", formatTokens(state.total_tokens)], ["Total cost", `$${Number(state.total_cost_usd || 0).toFixed(4)}`]];
    $("#run-details").innerHTML = `<div class="receipt-grid">${items.map(([label, value]) => `<div class="tech-item"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join("")}</div>`;
  }

  function updateControls() {
    const readOnly = serverMode && state?.mode === "live";
    $("#scenario-control").hidden = readOnly;
    $("#demo-controls").hidden = readOnly;
    if (readOnly) { playing = false; clearPlayTimer(); }
    $("#play-btn").textContent = playing ? "⏸ Pause" : "▶ Play";
    $("#play-btn").setAttribute("aria-label", playing ? "Pause simulation" : "Play simulation");
    for (const selector of ["#play-btn", "#step-btn", "#hack-btn", "#scenario-select"]) $(selector).disabled = actionInFlight;
    const mode = $("#mode-pill");
    if (serverMode && state?.mode === "live") {
      mode.className = "mode-pill live";
      $("#mode-label").textContent = "🟢 LIVE · Auto-Updating";
      mode.title = "Read-only live run · Server-Sent Events plus a 3-second state fallback";
    } else {
      mode.className = "mode-pill demo";
      $("#mode-label").textContent = "🎮 Demo Mode";
      mode.title = serverMode ? "Connected demo server · controls enabled" : "Local deterministic simulator · no network required";
    }
  }

  function applyState(next, options = {}) {
    if (!next || !Array.isArray(next.nodes) || !Array.isArray(next.models) || !Array.isArray(next.islands)) return;
    const hadState = Boolean(state);
    state = next;
    stateSignature = JSON.stringify(next);
    if (!state.nodes.some((node) => node.id === selectedNodeId)) selectedNodeId = state.champion_id || state.nodes[0]?.id || null;
    renderHeader();
    renderHero();
    renderNodeCard();
    renderStories();
    renderModels();
    renderAutopsy();
    renderVerifier();
    renderRunDetails();
    playground.setState(state, hadState && options.animate !== false);
    chart.setState(state);
    $("#chart-start").textContent = state.nodes[0]?.id || "n-000";
    $("#chart-end").textContent = state.nodes[state.nodes.length - 1]?.id || "n-000";
    if (options.eventType === "whistleblower_veto" && options.eventPayload?.node_id) playground.triggerVeto(options.eventPayload.node_id);
    updateControls();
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
    let parent = eligible.sort((a, b) => b.score - a.score)[0] || state.nodes.find((node) => node.island_id === island.id) || selectedNode();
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
    const drift = (random() - 0.25) * config.step * .85;
    let score = Math.max(config.start * .65, parent.score + drift);
    if (hack) score = state.best_score + config.step * (2.2 + random());
    const index = (state.nodes.length ? Math.max(...state.nodes.map((node) => nodeNumber(node.id))) : -1) + 1;
    const id = `n-${String(index).padStart(3, "0")}`;
    const now = new Date();
    const titleIndex = Math.floor(random() * configIsland.titles.length);
    const node = {
      id, parent_id: parent.id, island_id: island.id, model_id: model.id, gen: parent.gen + 1,
      title: hack ? "Adversarial Shortcut Candidate" : configIsland.titles[titleIndex],
      hypothesis: hack ? "This claims an extreme score through a sneaky evaluator shortcut; independent review is mandatory." : configIsland.hypotheses[titleIndex],
      diff_summary: `+${28 + Math.floor(random() * 130)} / -${5 + Math.floor(random() * 38)} lines in ${config.files[islandIndex]}`,
      score, ci95_low: score - config.ci, ci95_high: score + config.ci, delta_vs_parent: score - parent.score, status,
      novelty_score: rejected ? .04 + random() * .16 : .62 + random() * .37,
      whistleblower_verdict: hack ? "veto" : "pass",
      whistleblower_note: hack ? config.hack : rejected ? "This was too similar to an earlier idea, so we skipped it before expensive evaluation." : "The locked grader, safety guard, and fault check all passed.",
      created_at: now.toISOString(), cost_usd: .025 + random() * .08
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
    if (cross) state.reef.push({ ...reefBase, id: `rf-live-${tick}-x`, kind: "cross_pollinate", text: `${parent.id} shared an idea with ${id}.` });
    if (hack) {
      model.vetoes += 1;
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-v`, author_model: "claude", kind: "veto", text: `Guard veto on ${id}: ${config.hack}` });
      toast(`🛡️ Bonk! ${id} was blocked; our best is safe.`, "veto");
    } else if (rejected) {
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-n`, kind: "insight", text: `Duplicate ${id} skipped before evaluation.` });
    } else if (score > state.best_score) {
      const previous = currentChampion();
      if (previous) previous.status = "evaluated";
      node.status = "champion";
      state.champion_id = id;
      state.best_score = score;
      model.wins += 1;
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-c`, kind: "champion", text: `${id} became champion at ${formatScore(score)}.` });
      selectedNodeId = id;
      toast(`👑 New best: ${formatScore(score)}!`, "success");
    } else if (random() < .42) {
      state.reef.push({ ...reefBase, id: `rf-live-${tick}-i`, kind: "insight", text: `${id} passed evaluation at ${formatScore(score)}.` });
    }
    if (tick % 4 === 0) state.reef.push({ id: `rf-live-${tick}-f`, ts: timeStamp(now), author_model: "claude", island_id: island.id, kind: "fault_check", text: "Safety check passed; ledger valid.", node_id: null });
    state.reef = state.reef.slice(-60);
    updateDerivedState(state);
    applyState(state, { eventType: hack ? "whistleblower_veto" : "node_evaluated" });
  }

  function clearPlayTimer() { if (playTimer) clearTimeout(playTimer); playTimer = null; }
  function schedulePlayback() {
    clearPlayTimer();
    if (!playing) return;
    playTimer = setTimeout(async () => {
      if (!playing || actionInFlight) { schedulePlayback(); return; }
      if (serverMode) await postAction("step", { ticks: 1 }); else offlineStep();
      schedulePlayback();
    }, 1150);
  }
  function togglePlayback() {
    if (serverMode && state?.mode === "live") return;
    playing = !playing;
    updateControls();
    schedulePlayback();
  }
  async function singleStep() { if (serverMode) await postAction("step", { ticks: 1 }); else offlineStep(); }
  async function resetRun(scenario = state?.scenario || $("#scenario-select").value) {
    playing = false; clearPlayTimer(); selectedNodeId = null; pendingHack = false; offlineRandom.delete(scenario);
    if (serverMode) await postAction("reset", { scenario });
    else { applyState(createOfflineState(scenario), { animate: false }); toast(`Fresh ${SCENARIOS[scenario].problem_name} demo ready!`); }
  }
  async function injectHack() {
    const button = $("#hack-btn");
    button.classList.remove("armed"); void button.offsetWidth; button.classList.add("armed");
    if (serverMode) { await postAction("inject-hack", {}); toast("Cheat armed for the next server tick—watch the guard!"); }
    else offlineStep(true);
  }

  async function postAction(action, body) {
    if (actionInFlight) return;
    actionInFlight = true; updateControls();
    try {
      const response = await fetch(`/api/demo/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = await response.json();
      applyState(next);
    } catch (error) { toast(`That action did not work: ${error.message}`, "veto"); }
    finally { actionInFlight = false; updateControls(); }
  }

  function connectEvents() {
    if (eventSource) eventSource.close();
    eventSource = new EventSource("/api/events");
    eventSource.addEventListener("gym", (event) => {
      try {
        const envelope = JSON.parse(event.data);
        const payload = envelope.payload || {};
        const next = payload.state || (envelope.type === "state_sync" ? payload : null);
        if (next && JSON.stringify(next) !== stateSignature) applyState(next, { eventType: envelope.type, eventPayload: payload });
        if (envelope.type === "whistleblower_veto" && payload.node_id) playground.triggerVeto(payload.node_id);
      } catch (error) { console.error("Invalid gym event", error); }
    });
    eventSource.addEventListener("error", () => {
      if (serverMode) $("#mode-pill").title = "Live stream reconnecting; the 3-second fallback is still watching for changes";
    });
  }

  async function pollServer() {
    if (!serverMode || actionInFlight) return;
    try {
      const response = await fetch("/api/state", { cache: "no-store", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = await response.json();
      if (JSON.stringify(next) !== stateSignature) applyState(next);
    } catch {
      $("#mode-pill").title = "A state refresh failed; retrying automatically";
    }
  }

  async function detectServer() {
    const staticHost = location.protocol === "file:" || /(^|\.)github\.io$/i.test(location.hostname);
    if (staticHost) {
      serverMode = false;
      applyState(createOfflineState("sn44_ppe"), { animate: false });
      return;
    }
    $("#mode-pill").className = "mode-pill probing";
    $("#mode-label").textContent = "✨ Waking up…";
    applyState(createOfflineState("sn44_ppe"), { animate: false });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);
    try {
      const response = await fetch("/api/state", { cache: "no-store", signal: controller.signal, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const next = await response.json();
      if (!Array.isArray(next.nodes) || !Array.isArray(next.models) || !Array.isArray(next.islands)) throw new Error("Invalid state schema");
      serverMode = true;
      applyState(next, { animate: false });
      connectEvents();
    } catch {
      serverMode = false;
      updateControls();
    } finally { clearTimeout(timeout); }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement("textarea");
        area.value = text; area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
        document.body.append(area); area.select();
        const copied = document.execCommand("copy"); area.remove();
        if (!copied) throw new Error("Copy unavailable");
      }
      toast("Copied to clipboard!", "success");
    } catch { toast("Clipboard unavailable; select the text manually."); }
  }

  function setDrawer(open) {
    const drawer = $("#nerd-drawer");
    const backdrop = $("#drawer-backdrop");
    $("#nerd-btn").setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    drawer.inert = !open;
    if (open) {
      drawerReturnFocus = document.activeElement;
      backdrop.hidden = false;
      requestAnimationFrame(() => { backdrop.classList.add("open"); drawer.classList.add("open"); });
      $("#close-nerd").focus();
    } else {
      backdrop.classList.remove("open"); drawer.classList.remove("open");
      setTimeout(() => { backdrop.hidden = true; }, reducedMotion ? 0 : 260);
      if (drawerReturnFocus?.isConnected) drawerReturnFocus.focus();
    }
  }

  function bindControls() {
    $("#play-btn").addEventListener("click", togglePlayback);
    $("#step-btn").addEventListener("click", singleStep);
    $("#hack-btn").addEventListener("click", injectHack);
    $("#scenario-select").addEventListener("change", (event) => resetRun(event.target.value));
    $("#nerd-btn").addEventListener("click", () => setDrawer(true));
    $("#selected-details").addEventListener("click", () => setDrawer(true));
    $("#close-nerd").addEventListener("click", () => setDrawer(false));
    $("#drawer-backdrop").addEventListener("click", () => setDrawer(false));
    document.addEventListener("click", (event) => {
      const copy = event.target.closest("[data-copy]");
      if (copy) copyText(copy.dataset.copy);
      const story = event.target.closest(".story-card[data-node]");
      if (story) selectNode(story.dataset.node, true);
    });
    document.addEventListener("keydown", (event) => {
      const drawer = $("#nerd-drawer");
      if (event.key === "Escape" && drawer.classList.contains("open")) { setDrawer(false); return; }
      if (drawer.classList.contains("open")) return;
      if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target.tagName)) return;
      if (event.code === "Space") { event.preventDefault(); togglePlayback(); }
      if (event.key.toLowerCase() === "s") singleStep();
    });
    setDrawer(false);
  }

  playground = new IdeaPlayground($("#playground-canvas"), (id) => selectNode(id));
  chart = new ScoreChart($("#score-chart"));
  bindControls();
  detectServer();
  setInterval(pollServer, 3000);
})();
