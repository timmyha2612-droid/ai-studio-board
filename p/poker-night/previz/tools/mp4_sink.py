# Receives board MP4s from the previz page's "Render MP4" button: POST /mp4/<name>.mp4 -> render/mp4/<name>.mp4
# Local only (127.0.0.1), only from the board page's origin, only plain file names, never overwrites (adds -2, -3 ...).
import os, re, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "render", "mp4")
os.makedirs(OUT, exist_ok=True)

class H(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "http://localhost:8765")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()
    def do_POST(self):
        # /mp4/<name>.mp4 -> render/mp4 (board clips); /act/<name>.mp4|webm -> render/acting (webcam acting takes, acttake.js)
        m = re.fullmatch(r"/(mp4|act)/([A-Za-z0-9_\-]{1,80})\.(mp4|webm)", self.path)
        n = int(self.headers.get("Content-Length", 0))
        if not m or n <= 0 or n > 500_000_000 or (m.group(1) == "mp4" and m.group(3) != "mp4"):
            self.send_response(400); self._cors(); self.end_headers(); return
        body = self.rfile.read(n)
        out = OUT if m.group(1) == "mp4" else os.path.join(OUT, "..", "acting")
        os.makedirs(out, exist_ok=True)
        base, ext, k = m.group(2), m.group(3), 1
        path = os.path.join(out, f"{base}.{ext}")
        while os.path.exists(path): k += 1; path = os.path.join(out, f"{base}-{k}.{ext}")
        with open(path, "wb") as f: f.write(body)
        self.send_response(200); self._cors(); self.send_header("Content-Type", "text/plain"); self.end_headers()
        self.wfile.write(os.path.relpath(path, os.path.join(OUT, "..", "..")).encode())
    def log_message(self, *a): pass

HTTPServer(("127.0.0.1", 8768), H).serve_forever()
