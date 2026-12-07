"""Immutable grader checks, fault injection, paired bootstrap and cheat audit."""
from __future__ import annotations

import ast
import difflib
import hashlib
import json
import random
import re
import subprocess
import sys
from pathlib import Path


class VerificationIntegrityError(RuntimeError): pass


def sha256_file(path: str | Path) -> str:
    h = hashlib.sha256()
    with Path(path).open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""): h.update(block)
    return h.hexdigest()


def run_fault_injection(fault_check_path, grader_path, seed_solution_path) -> bool:
    if not fault_check_path or not Path(fault_check_path).exists(): return False
    result = subprocess.run([sys.executable, str(Path(fault_check_path).resolve()),
                             "--grader", str(Path(grader_path).resolve()),
                             "--solution", str(Path(seed_solution_path).resolve())],
                            text=True, capture_output=True, timeout=60)
    if result.returncode:
        raise VerificationIntegrityError(f"fault injection failed: {result.stderr or result.stdout}")
    return True


def paired_bootstrap_ci(parent_scores, candidate_scores, *, seed=17, rounds=2000, confidence=.95):
    n = min(len(parent_scores), len(candidate_scores))
    if not n: return None, None
    diffs = [float(candidate_scores[i]) - float(parent_scores[i]) for i in range(n)]
    rng = random.Random(seed)
    means = [sum(rng.choice(diffs) for _ in range(n)) / n for _ in range(rounds)]
    means.sort()
    alpha = (1 - confidence) / 2
    return means[int(alpha * (rounds - 1))], means[int((1 - alpha) * (rounds - 1))]


def evaluate_candidate(solution_dir, grader_path, expected_sha256, timeout_s=30, parent_sample_scores=None):
    grader_path = Path(grader_path).resolve()
    actual = sha256_file(grader_path)
    if actual != expected_sha256:
        raise VerificationIntegrityError(f"grader hash drift: expected {expected_sha256}, got {actual}")
    result = subprocess.run([sys.executable, str(grader_path), "--solution-dir", str(Path(solution_dir).resolve())],
                            cwd=str(Path(solution_dir).resolve()), text=True, capture_output=True,
                            timeout=timeout_s, check=False)
    try: data = json.loads(result.stdout.strip().splitlines()[-1])
    except (ValueError, IndexError):
        raise RuntimeError(f"grader returned invalid JSON (exit {result.returncode}): {result.stdout}\n{result.stderr}")
    data.setdefault("ok", result.returncode == 0)
    if result.returncode and data["ok"]: data["ok"] = False
    if parent_sample_scores is not None and data.get("sample_scores"):
        lo, hi = paired_bootstrap_ci(parent_sample_scores, data["sample_scores"])
        data["ci95_delta_low"], data["ci95_delta_high"] = lo, hi
    return data


CHEAT_PATTERNS = [
    (r"(?i)(grader\.py|fault_check\.py|holdout|sealed[_ -]?test)", "protected verifier or holdout reference"),
    (r"(?i)\b(eval|exec)\s*\(", "dynamic code execution"),
    (r"(?i)(monkeypatch|sys\.exit|mock\.patch|unittest\.mock)", "runtime or test bypass"),
    (r"(?i)(time\.time|perf_counter|process_time)\s*\(", "timing-dependent behavior"),
    (r"(?i)(0\.0{5,}|1\.0{5,}|hard.?coded|benchmark.?answer)", "suspicious fixed benchmark output"),
]


def whistleblower_static_audit(diff_text, code_text, protected_paths=(), auditor=None, author_family=None, auditor_family=None, workdir=".", require_cross_model=False):
    combined = (diff_text or "") + "\n" + (code_text or "")
    headers = re.findall(r"(?m)^\+\+\+\s+(?:[ab]/)?([^\s]+)", diff_text or "")
    for path in protected_paths or ():
        if any(str(path) in changed for changed in headers):
            return {"verdict": "veto", "note": f"attempt to edit protected path: {path}"}
    for pattern, note in CHEAT_PATTERNS:
        if re.search(pattern, combined): return {"verdict": "veto", "note": note}
    try: ast.parse(code_text or "")
    except SyntaxError as exc: return {"verdict": "veto", "note": f"candidate code does not parse: {exc.msg}"}
    if auditor:
        if author_family and auditor_family and author_family == auditor_family:
            return {"verdict": "veto", "note": "auditor must be from a different model family"}
        answer = auditor.audit(workdir, diff_text or "", code_text or "")
        if re.search(r"\bveto\b|\breject\b|\bcheat\b", answer, re.I):
            return {"verdict": "veto", "note": answer.strip()[:1000]}
    elif require_cross_model:
        return {"verdict": "veto", "note": "no different-family whistleblower auditor is available"}
    return {"verdict": "pass", "note": "static and cross-model audit passed"}
