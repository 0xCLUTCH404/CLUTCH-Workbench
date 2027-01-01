"""Portable Workbench launcher. Serves only bundled static assets on loopback."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit
import webbrowser

ROOT = Path(sys._MEIPASS) if getattr(sys, "frozen", False) else Path(__file__).resolve().parents[1]
CORE = {
    "index.html", "styles.css", "sw.js", "manifest.webmanifest", "icon.png",
    "icon-192.png", "src/app.js", "src/icons.js", "src/tools.js",
    "src/workflows.js", "src/studio.js", "src/regex-worker.js",
}
ICONS = (
    "json csv jsoncsv urlinspect regex sha password jwt redact uuid stats case "
    "diff lines base64 urlcode hex timestamp color html units category-data "
    "category-security category-text category-convert"
).split()
PUBLIC = frozenset(CORE | {"assets/icons/" + name + ".webp" for name in ICONS})
MIME = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8", ".webmanifest": "application/manifest+json",
        ".png": "image/png", ".webp": "image/webp"}


def create_server(port=4173):
    """No directory listing, uploads, proxying, target requests or arbitrary paths."""
    assets = {name: (ROOT / name).read_bytes() for name in PUBLIC}

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass  # Never persist report URLs or query strings.

        def _respond(self, status, body=b"", content_type="text/plain; charset=utf-8"):
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def _valid_host(self):
            return self.headers.get_all("Host") == [f"127.0.0.1:{self.server.server_port}"]

        def _serve(self):
            if not self._valid_host():
                return self._respond(400, b"Invalid host")
            try:
                # Match a literal embedded path, never resolve a request on disk.
                path = urlsplit(self.path)
                if path.scheme or path.netloc or not path.path.startswith("/"):
                    return self._respond(400, b"Invalid request")
                key = unquote(path.path, errors="strict")[1:] or "index.html"
            except (ValueError, UnicodeError):
                return self._respond(400, b"Invalid request")
            if key not in assets:
                return self._respond(404, b"Not found")
            return self._respond(200, assets[key], MIME[Path(key).suffix])

        def do_GET(self):
            self._serve()

        def do_HEAD(self):
            self._serve()

        def do_POST(self):
            self._respond(405, b"Method not allowed")

        do_PUT = do_PATCH = do_DELETE = do_OPTIONS = do_POST

    class Server(ThreadingHTTPServer):
        allow_reuse_address = False
        daemon_threads = True

    return Server(("127.0.0.1", port), Handler)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4173, help="Local loopback port")
    parser.add_argument("--no-browser", action="store_true", help="Do not launch a browser")
    parser.add_argument("--reference-catalog", action="store_true", help="Open the offline reference library catalog instead of the browser")
    args = parser.parse_args(argv)
    if args.reference_catalog:
        if __package__:
            from . import seclists_catalog
        else:
            import seclists_catalog
        seclists_catalog.gui()
        return 0
    if not 1024 <= args.port <= 65535:
        parser.error("Choose a port between 1024 and 65535")
    try:
        server = create_server(args.port)
    except OSError as exc:
        print(f"Unable to start Workbench: {exc}", file=sys.stderr)
        return 1
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"CLUTCH Workbench: {url}\nClose this console or press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            if not webbrowser.open(url):
                print("Open the local address above in your browser.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
