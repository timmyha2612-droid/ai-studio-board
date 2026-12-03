#!/usr/bin/env python3
"""The board's project helper (Tim, 2 Dec 2026: "save work to the project").

Run it on the Mac from the board folder (or double-click "Start board.command"):
    python3 tools/board_server.py [folder] [port]
It serves the board at http://localhost:8765/ (the launcher picks the next free port when another board has that one) and keeps the board's work in the project folder, so every browser that
opens the board on this Mac (the local copy or the GitHub Pages copy) sees the same thing, and Claude can read it:
  state/<project key>.json     shot lengths, camera keyframes per shot, picks, kept acting takes (GET / PUT /api/state/<key>)
  render/acting/<name>.mp4     kept acting takes (POST /act/<name>.mp4|webm)
  render/mp4/<name>.mp4        Render MP4 board clips (POST /mp4/<name>.mp4)
Local only: it listens on 127.0.0.1 and answers only the board's own pages.
"""
import json, os, re, sys, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.realpath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8765   # 8765 unless the launcher found it taken by another board
ORIGINS = {f"http://localhost:{PORT}", f"http://127.0.0.1:{PORT}", "https://timmyha2612-droid.github.io"}
MAX_STATE, MAX_VIDEO = 20_000_000, 500_000_000


def unique(path):
    base, ext = os.path.splitext(path); k = 1
    while os.path.exists(path): k += 1; path = f"{base}-{k}{ext}"
    return path


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        o = self.headers.get("Origin")
        if o in ORIGINS:
            self.send_header("Access-Control-Allow-Origin", o)
            self.send_header("Access-Control-Allow-Methods", "GET, PUT, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Vary", "Origin")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def reply(self, code, body=b"", ctype="text/plain"):
        if isinstance(body, str): body = body.encode()
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)

    def allowed(self):   # pages from elsewhere get nothing (a browser always sends Origin on these calls)
        o = self.headers.get("Origin")
        return o is None or o in ORIGINS

    def body(self, limit):
        n = int(self.headers.get("Content-Length", 0))
        if n <= 0 or n > limit: return None
        return self.rfile.read(n)

    def do_OPTIONS(self):
        self.send_response(204 if self.allowed() else 403); self.send_header("Content-Length", "0"); self.end_headers()

    def do_GET(self):
        if self.path == "/api/ping":
            return self.reply(200, json.dumps({"ok": True, "helper": "board", "root": ROOT}), "application/json")
        m = re.fullmatch(r"/api/state/([A-Za-z0-9_\-]{1,60})", self.path)
        if m:
            if not self.allowed(): return self.reply(403)
            p = os.path.join(ROOT, "state", m.group(1) + ".json")
            if not os.path.exists(p): return self.reply(404, "{}", "application/json")
            with open(p, "rb") as f: return self.reply(200, f.read(), "application/json")
        return super().do_GET()

    def do_PUT(self):
        m = re.fullmatch(r"/api/state/([A-Za-z0-9_\-]{1,60})", self.path)
        if not m or not self.allowed(): return self.reply(403 if m else 404)
        raw = self.body(MAX_STATE)
        try: new = json.loads(raw)
        except Exception: return self.reply(400, "bad json")
        if not isinstance(new, dict) or not isinstance(new.get("data"), dict): return self.reply(400, "bad state")
        p = os.path.join(ROOT, "state", m.group(1) + ".json"); os.makedirs(os.path.dirname(p), exist_ok=True)
        old = {}
        if os.path.exists(p):
            try:
                with open(p) as f: old = json.load(f)
            except Exception: old = {}
        data = dict(old.get("data") or {}); data.update(new["data"])   # a page sends only the parts it has; the rest is kept
        out = {"stamp": new.get("stamp") or int(time.time() * 1000), "data": data}
        tmp = p + ".tmp"
        with open(tmp, "w") as f: json.dump(out, f, indent=1)
        os.replace(tmp, p)
        return self.reply(200, json.dumps({"ok": True, "stamp": out["stamp"]}), "application/json")

    def do_POST(self):
        m = re.fullmatch(r"/(mp4|act)/([A-Za-z0-9_\-]{1,80})\.(mp4|webm)", self.path)
        if not m or not self.allowed() or (m.group(1) == "mp4" and m.group(3) != "mp4"): return self.reply(400)
        raw = self.body(MAX_VIDEO)
        if raw is None: return self.reply(400)
        folder = os.path.join(ROOT, "render", "mp4" if m.group(1) == "mp4" else "acting"); os.makedirs(folder, exist_ok=True)
        path = unique(os.path.join(folder, f"{m.group(2)}.{m.group(3)}"))
        with open(path, "wb") as f: f.write(raw)
        return self.reply(200, os.path.relpath(path, ROOT))

    def log_message(self, fmt, *a):
        if self.command in ("PUT", "POST"): sys.stderr.write("%s %s\n" % (self.command, self.path))


if __name__ == "__main__":
    print(f"Board: http://localhost:{PORT}/index.html?edit   (project folder: {ROOT})")
    print("Keep this window open while you work. Ctrl+C stops it.")
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
