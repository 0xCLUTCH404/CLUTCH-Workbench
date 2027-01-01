"""Portable launcher static allowlist and loopback regression checks."""
import http.client
import re
import threading
import unittest
from unittest.mock import patch
from scripts.windows_launcher import PUBLIC, ROOT, create_server, main


class LauncherTests(unittest.TestCase):
    def setUp(self):
        self.server = create_server(0)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.thread.join, 2)
        self.addCleanup(self.server.shutdown)

    def request(self, method, path, headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=5)
        try:
            conn.request(method, path, headers=headers or {})
            resp = conn.getresponse()
            return resp.status, resp.read(), dict(resp.getheaders())
        finally:
            conn.close()

    def test_assets_and_manifest(self):
        self.assertEqual(self.server.server_address[0], "127.0.0.1")
        self.assertEqual(self.request("GET", "/")[1], (ROOT / "index.html").read_bytes())
        for asset in PUBLIC:
            status, body, headers = self.request("GET", "/" + asset + "?v=test")
            self.assertEqual(status, 200, asset)
            self.assertEqual(body, (ROOT / asset).read_bytes(), asset)
            self.assertEqual(headers["X-Content-Type-Options"], "nosniff")
        sw = (ROOT / "sw.js").read_text()
        required = {p.split("?")[0][2:] or "index.html" for p in re.findall(r"'(\./[^']*)'", sw)}
        self.assertLessEqual(required, PUBLIC)
        self.assertEqual(self.request("HEAD", "/src/studio.js")[1], b"")

    def test_no_arbitrary_paths_or_upload(self):
        for path in ("/README.md", "/../README.md", "/%2e%2e/README.md", "/.git/config", "/assets/"):
            self.assertEqual(self.request("GET", path)[0], 404, path)
        self.assertEqual(self.request("GET", "/", {"Host": "example.test"})[0], 400)
        self.assertEqual(self.request("POST", "/")[0], 405)


class CatalogLauncherTests(unittest.TestCase):
    @patch("scripts.windows_launcher.create_server")
    @patch("scripts.seclists_catalog.gui")
    def test_reference_catalog_never_starts_http_server(self, gui, server):
        self.assertEqual(main(["--reference-catalog"]), 0)
        gui.assert_called_once_with()
        server.assert_not_called()


if __name__ == "__main__":
    unittest.main()
