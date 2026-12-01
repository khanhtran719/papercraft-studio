"""Local Papercraft capture adapter. No remote code or arbitrary write endpoint."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, unquote
import json, re
ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parents[1] / "work"
UPSTREAM = WORK / "papercraft"
CAPTURES = WORK / "workshop-captures"
JOBS = {"assets": 900, "motion": 900, "opening": 7200, "opening-stills": 100}

def destination(route):
    m = re.fullmatch(r"/capture/([a-z-]+)/(\d{4}\.png|report\.json|music\.wav|paper\.wav)", route)
    if not m or m[1] not in JOBS: raise ValueError("Invalid capture target")
    if m[2].endswith(".png") and int(m[2][:4]) >= JOBS[m[1]]: raise ValueError("Frame out of range")
    return CAPTURES / m[1] / m[2]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if args and str(args[1] if len(args)>1 else "") != "200": super().log_message(fmt,*args)
    def do_GET(self):
        route = unquote(urlparse(self.path).path)
        base, rel = (UPSTREAM, route[10:]) if route.startswith("/upstream/") else (ROOT, route.lstrip("/"))
        target = (base / (rel or "capture.html")).resolve()
        if not target.is_relative_to(base.resolve()): return self.send_error(403)
        if target.is_dir(): target /= "index.html"
        if not target.is_file(): return self.send_error(404)
        data = target.read_bytes()
        if target.suffix == ".html":
            data = data.replace(b"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js", b"/vendor/three/three.module.js")
        self.send_response(200); self.send_header("Content-Type", self.guess_type(str(target))); self.send_header("Content-Length", str(len(data))); self.send_header("Cache-Control","no-store"); self.end_headers(); self.wfile.write(data)
    def do_POST(self):
        if self.headers.get("Origin") not in ("http://127.0.0.1:8766", "http://localhost:8766"): return self.send_error(403)
        try: target=destination(urlparse(self.path).path)
        except ValueError: return self.send_error(400)
        size=int(self.headers.get("Content-Length",0))
        if size <= 0 or size > 16000000: return self.send_error(413)
        data=self.rfile.read(size)
        if target.suffix == ".png" and not data.startswith(bytes([137,80,78,71,13,10,26,10])): return self.send_error(415)
        if target.suffix == ".json":
            try: json.loads(data)
            except ValueError: return self.send_error(415)
        if target.suffix == ".wav" and not data.startswith(b"RIFF"): return self.send_error(415)
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(data)
        self.send_response(201); self.end_headers(); self.wfile.write(b"saved")

if __name__ == "__main__":
    print("Papercraft capture: http://127.0.0.1:8766", flush=True)
    ThreadingHTTPServer(("127.0.0.1",8766), Handler).serve_forever()
