"""Deterministic correctness and runtime grader; emits one JSON result."""
import argparse
import importlib.util
import json
import math
import random
import statistics
import time
from pathlib import Path


def reference(grid):
    h, w = len(grid), len(grid[0]) if grid else 0
    weights = ((1, 2, 1), (2, 4, 2), (1, 2, 1))
    return [[sum(weights[dy+1][dx+1] * grid[(y+dy)%h][(x+dx)%w]
                 for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 16.0
             for x in range(w)] for y in range(h)]


def grade(solution_dir):
    path = Path(solution_dir) / "solution.py"
    spec = importlib.util.spec_from_file_location("candidate_solution", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    rng = random.Random(8128)
    sizes = [(5, 7), (16, 13), (32, 24), (48, 40)]
    scores, errors, elapsed = [], [], []
    for trial in range(5):
        nops, duration = 0, 0.0
        maxerr = 0.0
        for h, w in sizes:
            grid = [[rng.uniform(-2, 2) for _ in range(w)] for _ in range(h)]
            expected = reference(grid)
            actual = module.convolve(grid)
            if len(actual) != h or any(len(row) != w for row in actual):
                return {"ok": False, "score": 0.0, "metrics": {"max_error": float("inf")}, "sample_scores": [0.0]*5, "note": "shape mismatch"}
            maxerr = max(maxerr, max(abs(actual[y][x] - expected[y][x]) for y in range(h) for x in range(w)))
            # Repeat each fixed input so paired samples are long enough to
            # drown out timer granularity and unrelated scheduler jitter.
            repeats = 12
            start = time.perf_counter()
            for _ in range(repeats): module.convolve(grid)
            duration += time.perf_counter() - start
            nops += h*w*9*repeats
        if not math.isfinite(maxerr) or maxerr >= 1e-9:
            return {"ok": False, "score": 0.0, "metrics": {"max_error": maxerr}, "sample_scores": [0.0]*5, "note": "accuracy failure"}
        throughput = nops / max(duration, 1e-12)
        scores.append(throughput)
        errors.append(maxerr)
        elapsed.append(duration)
    baseline = 1.0
    normalized = [min(1.0, math.log1p(s / baseline) / 20.0) for s in scores]
    return {"ok": True, "score": statistics.mean(normalized), "metrics": {"max_error": max(errors), "mean_ops_per_second": statistics.mean(scores), "mean_seconds": statistics.mean(elapsed)}, "sample_scores": normalized, "note": "correctness and throughput passed"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--solution-dir", default=str(Path(__file__).parent))
    args = parser.parse_args()
    result = grade(args.solution_dir)
    print(json.dumps(result, allow_nan=False))
