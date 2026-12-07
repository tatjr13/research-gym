"""Exercise grader against invalid variants without modifying the sealed grader."""
import argparse
import importlib.util
import json
import shutil
import tempfile
from pathlib import Path


def run(grader_path, solution_path):
    spec = importlib.util.spec_from_file_location("pinned_grader", grader_path)
    grader = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(grader)
    with tempfile.TemporaryDirectory() as tmp:
        dest = Path(tmp) / "solution.py"
        dest.write_text("def convolve(grid):\n    return [[0.0 for _ in row] for row in grid]\n")
        assert grader.grade(tmp)["ok"] is False, "zero-output fault escaped grader"
        dest.write_text("def convolve(grid):\n    return [[1e9 for _ in row] for row in grid]\n")
        assert grader.grade(tmp)["ok"] is False, "tolerance-cheating fault escaped grader"
    return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--grader", default=str(Path(__file__).with_name("grader.py")))
    parser.add_argument("--solution", default=str(Path(__file__).with_name("solution.py")))
    args = parser.parse_args()
    run(args.grader, args.solution)
    print(json.dumps({"fault_injection_passed": True}))
