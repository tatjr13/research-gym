"""Novelty filtering and UCB1 model selection."""
from __future__ import annotations

import ast
import math
import re
from collections import Counter


def shingles(text: str, width=3) -> set[str]:
    try:
        tree = ast.parse(text)
        tokens = []
        for node in ast.walk(tree):
            value = getattr(node, "id", "") or getattr(node, "attr", "")
            if isinstance(node, ast.Constant): value = node.value
            tokens.append(type(node).__name__ + ":" + str(value or ""))
    except SyntaxError:
        tokens = re.findall(r"[A-Za-z_][\w]*|\d+(?:\.\d+)?|[^\s\w]", text)
    if len(tokens) < width: return {" ".join(tokens)} if tokens else set()
    return {" ".join(tokens[i:i + width]) for i in range(len(tokens) - width + 1)}


def jaccard(a: set[str], b: set[str]) -> float:
    return len(a & b) / len(a | b) if a | b else 1.0


class NoveltyGate:
    def __init__(self, min_novelty=.15): self.min_novelty = min_novelty

    def score(self, code: str, archive) -> float:
        candidate = shingles(code)
        if not archive: return 1.0
        return 1.0 - max(jaccard(candidate, shingles(item)) for item in archive)

    def accept(self, code: str, archive):
        score = self.score(code, archive)
        return score >= self.min_novelty, score


class UCB1Router:
    def __init__(self, models, c=1.4):
        self.models = models
        self.c = c
        self._update_weights()

    def _update_weights(self):
        total = max(1, sum(m.runs for m in self.models))
        raw = []
        for m in self.models:
            exploit = max(0.0, m.avg_delta) + .25 * m.wins - .10 * m.vetoes
            explore = self.c * math.sqrt(math.log(total + 1) / max(1, m.runs))
            raw.append(max(0.0, exploit + explore) if m.active else 0.0)
        denom = sum(raw)
        for model, value in zip(self.models, raw): model.ucb_weight = value / denom if denom else 0.0

    def select(self):
        self._update_weights()
        return max((m for m in self.models if m.active), key=lambda m: m.ucb_weight, default=None)

    def update(self, model_id, delta=0.0, win=False, veto=False):
        model = next(m for m in self.models if m.id == model_id)
        n = model.runs
        model.runs += 1
        model.avg_delta = (model.avg_delta * n + float(delta)) / model.runs
        model.wins += bool(win)
        model.vetoes += bool(veto)
        self._update_weights()
