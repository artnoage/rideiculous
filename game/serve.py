"""Local game server: python3 serve.py [port] [address]. No caching, so a reload always gets the newest version."""
import functools, http.server, pathlib, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer((sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8871), functools.partial(H, directory=str(pathlib.Path(__file__).parent))).serve_forever()
