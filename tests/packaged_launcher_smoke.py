"""Run the actual packaged executable; validate the real local asset endpoint."""
import os
import socket
import subprocess
import sys
import time
from urllib.request import urlopen


def main():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    command = [sys.argv[1], "--no-browser", "--port", str(port)]
    with subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT) as proc:
        try:
            base = f"http://127.0.0.1:{port}/"
            deadline = time.monotonic() + 40
            while time.monotonic() < deadline:
                if proc.poll() is not None:
                    raise RuntimeError("Packaged launcher closed before becoming ready")
                try:
                    with urlopen(base, timeout=1) as response:
                        assert b"CLUTCH Workbench" in response.read()
                    break
                except OSError:
                    time.sleep(.25)
            else:
                raise RuntimeError("Packaged launcher did not start")
            for path in ("src/app.js", "src/studio.js", "src/regex-worker.js", "sw.js", "assets/icons/sha.webp"):
                with urlopen(base + path, timeout=5) as response:
                    assert response.status == 200 and response.read(), path
            print("Packaged Workbench served its local assets successfully")
        finally:
            if os.name == "nt" and proc.poll() is None:
                # A PyInstaller one-file program has a bootloader and child;
                # stop only the process tree that this test started.
                subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                               capture_output=True, check=False)
            else:
                proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=5)


if __name__ == "__main__":
    main()
