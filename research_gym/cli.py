"""Command line interface for Research Gym."""
from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import webbrowser
from pathlib import Path

from .adapters import detect_installed_clis
from .engine import DemoSimulator, GymEngine, SCENARIOS
from .models import HashChainedLedger
from .server import create_server


def _dump(value): print(json.dumps(value, indent=2, sort_keys=True))


def cmd_init(args):
    target = Path(args.directory).resolve(); target.mkdir(parents=True, exist_ok=True)
    path = target / "gym.json"
    if not path.exists():
        path.write_text(json.dumps({"name": target.name, "solution": "solution.py", "grader": "grader.py", "islands": [{"id": "isl-main", "name": "Main", "paradigm": "General search"}], "models": []}, indent=2) + "\n")
    _dump({"gym": str(path), "installed_clis": detect_installed_clis()})
    return 0


def cmd_run(args):
    engine = GymEngine(args.gym, mock=args.mock)
    state = engine.run(args.ticks)
    _dump(state)
    return 0


def cmd_demo(args):
    if args.real_kernel:
        path = Path(__file__).resolve().parent.parent / "examples" / "optimize_kernel" / "gym.json"
        engine = GymEngine(path, mock=True)
        _dump(engine.run(args.ticks)); return 0
    sim = DemoSimulator(args.scenario)
    states = []
    for _ in range(args.ticks): states.append(sim.step())
    _dump(states[-1] if states else sim.state.to_dict())
    return 0


def cmd_serve(args):
    simulator = DemoSimulator(args.scenario)
    server = create_server(host=args.host, port=args.port, simulator=simulator, state_dir=args.state_dir)
    actual_port = server.server_address[1]
    url = f"http://{args.host}:{actual_port}/"
    print(f"Research Gym serving at {url}", flush=True)
    if args.open: webbrowser.open(url)
    try: server.serve_forever(poll_interval=.25)
    except KeyboardInterrupt: pass
    finally: server.shutdown(); server.server_close()
    return 0


def cmd_status(args):
    root = Path(args.state_dir)
    try: state = json.loads((root / "state.json").read_text())
    except (OSError, ValueError): state = None
    ledger = HashChainedLedger(root / "ledger.jsonl")
    valid, message = ledger.verify_chain()
    _dump({"state": state, "installed_clis": detect_installed_clis(), "ledger_valid": valid, "ledger_message": message})
    return 0 if valid else 1


def cmd_verify(args):
    valid, message = HashChainedLedger(Path(args.state_dir) / "ledger.jsonl").verify_chain()
    _dump({"valid": valid, "message": message})
    return 0 if valid else 1


def build_parser():
    parser = argparse.ArgumentParser(prog="research-gym")
    sub = parser.add_subparsers(dest="command", required=True)
    init = sub.add_parser("init"); init.add_argument("directory"); init.set_defaults(func=cmd_init)
    run = sub.add_parser("run"); run.add_argument("--gym", required=True); run.add_argument("--ticks", type=int, default=1)
    mode = run.add_mutually_exclusive_group(); mode.add_argument("--live-clis", action="store_true"); mode.add_argument("--mock", action="store_true")
    run.add_argument("--port", type=int, default=0); run.set_defaults(func=cmd_run)
    demo = sub.add_parser("demo"); demo.add_argument("--scenario", choices=SCENARIOS, default="navier_stokes")
    demo.add_argument("--ticks", type=int, default=8); demo.add_argument("--real-kernel", action="store_true"); demo.set_defaults(func=cmd_demo)
    serve = sub.add_parser("serve"); serve.add_argument("--port", type=int, default=8765); serve.add_argument("--host", default="127.0.0.1")
    serve.add_argument("--scenario", choices=SCENARIOS, default="navier_stokes"); serve.add_argument("--state-dir")
    serve.add_argument("--open", action="store_true"); serve.set_defaults(func=cmd_serve)
    status = sub.add_parser("status"); status.add_argument("--state-dir", default=".rgym_state"); status.set_defaults(func=cmd_status)
    verify = sub.add_parser("verify-ledger"); verify.add_argument("--state-dir", default=".rgym_state"); verify.set_defaults(func=cmd_verify)
    return parser


def main(argv=None):
    args = build_parser().parse_args(argv)
    try: return args.func(args)
    except (OSError, RuntimeError, ValueError, KeyError) as exc:
        print(f"research-gym: {exc}", file=sys.stderr); return 1


if __name__ == "__main__": raise SystemExit(main())
