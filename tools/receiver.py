# -*- coding: utf-8 -*-
"""
本地接收服务器：浏览器把抓到的 HTML POST 到 http://localhost:7788/save?path=xxx
保存到 raw/<path>.html
"""
import http.server
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).parent.parent
RAW = ROOT / "raw"
RAW.mkdir(parents=True, exist_ok=True)

class Handler(http.server.BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/save":
            self.send_response(404); self.end_headers(); return
        qs = urllib.parse.parse_qs(parsed.query)
        path = qs.get("path", ["untitled"])[0]
        # 安全：去掉 .. 等
        safe = path.replace("..", "").replace("\\", "/").strip("/")
        target = RAW / f"{safe}.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        length = int(self.headers.get("Content-Length", 0))
        data = self.rfile.read(length)
        target.write_bytes(data)
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()
        self.wfile.write(f'{{"ok":true,"path":"{target.name}","size":{len(data)}}}'.encode())

    def log_message(self, fmt, *args):
        # 简化日志
        pass

if __name__ == "__main__":
    srv = http.server.HTTPServer(("127.0.0.1", 7788), Handler)
    print("receiver listening on http://127.0.0.1:7788")
    srv.serve_forever()
