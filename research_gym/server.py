"""Threaded stdlib HTTP + SSE server for live state and demo controls."""
from __future__ import annotations

import json
import mimetypes
import queue
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

from .engine import DemoSimulator


class GymHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def create_server(host="127.0.0.1", port=8765, *, simulator=None, state_dir=None, repo_root=None):
    repo_root = Path(repo_root or Path(__file__).resolve().parent.parent)
    web_root = repo_root / "web"
    assets_root = repo_root / "assets"
    clients: set[queue.Queue] = set()
    lock = threading.Lock()
    simulator = simulator or DemoSimulator()

    def broadcast(event):
        with lock:
            for q in tuple(clients):
                try: q.put_nowait(event)
                except queue.Full:
                    try: q.get_nowait(); q.put_nowait(event)
                    except queue.Empty: pass

    simulator.event_callback = broadcast

    state_file = Path(state_dir) / "state.json" if state_dir else None

    def current_state():
        if state_file and state_file.is_file():
            try: return json.loads(state_file.read_text(encoding="utf-8"))
            except (OSError, ValueError): pass
        return simulator.state.to_dict()

    class Handler(BaseHTTPRequestHandler):
        server_version = "ResearchGym/0.1"

        def log_message(self, fmt, *args): pass

        def _json(self, obj, status=200):
            body = json.dumps(obj, separators=(",", ":")).encode()
            self.send_response(status); self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store"); self.send_header("Content-Length", str(len(body)))
            self.end_headers(); self.wfile.write(body)

        def _body(self):
            length = min(int(self.headers.get("Content-Length", "0")), 1_000_000)
            return json.loads(self.rfile.read(length) or b"{}")

        def do_GET(self):
            parsed = urlparse(self.path); path = unquote(parsed.path)
            if path == "/api/state":
                return self._json(current_state())
            if path == "/api/events":
                q = queue.Queue(maxsize=32)
                with lock: clients.add(q)
                self.send_response(200); self.send_header("Content-Type", "text/event-stream; charset=utf-8")
                self.send_header("Cache-Control", "no-cache"); self.send_header("Connection", "keep-alive")
                self.send_header("X-Accel-Buffering", "no"); self.end_headers()
                initial = {"type": "state_sync", "payload": {"state": current_state()}}
                try: last_mtime = state_file.stat().st_mtime_ns if state_file and state_file.exists() else None
                except OSError: last_mtime = None
                try:
                    self.wfile.write(f"event: gym\ndata: {json.dumps(initial, separators=(',', ':'))}\n\n".encode()); self.wfile.flush()
                    while True:
                        try: event = q.get(timeout=1 if state_file else 15)
                        except queue.Empty:
                            if state_file:
                                try: mtime = state_file.stat().st_mtime_ns if state_file.exists() else None
                                except OSError: mtime = None
                                if mtime != last_mtime:
                                    last_mtime = mtime
                                    event = {"type": "state_sync", "ts": "", "payload": {"state": current_state()}}
                                else: continue
                            else:
                                self.wfile.write(b": keepalive\n\n"); self.wfile.flush(); continue
                        self.wfile.write(f"event: gym\ndata: {json.dumps(event, separators=(',', ':'))}\n\n".encode()); self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError, OSError):
                    pass
                finally:
                    with lock: clients.discard(q)
                return
            root, rel = (assets_root, path[len("/assets/"):]) if path.startswith("/assets/") else (web_root, path.lstrip("/") or "index.html")
            target = (root / rel).resolve()
            try: target.relative_to(root.resolve())
            except ValueError: return self._json({"error": "forbidden"}, 403)
            if not target.is_file(): return self._json({"error": "not found"}, 404)
            body = target.read_bytes(); content_type = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
            self.send_response(200); self.send_header("Content-Type", content_type); self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-cache"); self.end_headers(); self.wfile.write(body)

        def do_POST(self):
            try: data = self._body()
            except (ValueError, UnicodeDecodeError): return self._json({"error": "invalid JSON"}, 400)
            try:
                if self.path == "/api/demo/step": result = simulator.step(data.get("ticks", 1))
                elif self.path == "/api/demo/reset": result = simulator.reset(data.get("scenario", simulator.scenario))
                elif self.path == "/api/demo/inject-hack": result = simulator.inject_hack()
                else: return self._json({"error": "not found"}, 404)
                return self._json(result)
            except (ValueError, TypeError) as exc: return self._json({"error": str(exc)}, 400)

    server = GymHTTPServer((host, port), Handler)
    server.gym_simulator = simulator
    server.event_clients = clients
    return server


def serve(**kwargs):
    server = create_server(**kwargs)
    thread = threading.Thread(target=server.serve_forever, name="research-gym-http", daemon=True)
    thread.start()
    return server, thread
