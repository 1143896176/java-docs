# -*- coding: utf-8 -*-
"""
批量抓取语雀 markdown
用法: python fetch_all.py
依赖: 无（纯 stdlib urllib）
"""
import urllib.request
import urllib.parse
import time
import sys
import re
from pathlib import Path
from manifest import DOCS

ROOT = Path(__file__).parent.parent
RAW = ROOT / "raw"


def slugify(name: str) -> str:
    stem = name.strip()
    stem = re.sub(r"\s+", "-", stem)
    stem = re.sub(r'[\\/:*?"<>|]', "-", stem)
    return stem


def fetch_one(url: str) -> str:
    # 从 singleDoc URL 提取 ns + slug
    # https://www.yuque.com/dujubin/java/na23g2vnz7cgzzdi?singleDoc
    m = re.match(r"https?://www\.yuque\.com/([^/]+)/([^/]+)/([\w-]+)", url)
    if not m:
        raise ValueError(f"无法解析 URL: {url}")
    ns = f"{m.group(1)}/{m.group(2)}"
    slug = m.group(3)
    md_url = f"https://www.yuque.com/{ns}/{slug}/markdown?plain=true&linebreak=false&anchor=false"
    req = urllib.request.Request(md_url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120",
        "Accept": "text/plain,*/*;q=0.8",
        "Referer": f"https://www.yuque.com/{ns}/{slug}",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    ok = 0
    fail = 0
    skip = 0
    for path, url in DOCS:
        safe = slugify(path)
        out = RAW / f"{safe}.md"
        if out.exists() and out.stat().st_size > 100:
            print(f"  = {out.name}  (exists, {out.stat().st_size} bytes)")
            skip += 1
            continue
        try:
            md = fetch_one(url)
            if not md or len(md) < 100:
                raise ValueError(f"内容过短: {len(md)}")
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(md, encoding="utf-8")
            print(f"  + {out.name}  ({len(md)} chars)")
            ok += 1
            time.sleep(0.5)  # 礼貌延迟
        except Exception as e:
            print(f"  x {path}: {e}", file=sys.stderr)
            fail += 1
    print(f"\n抓取完成: ok={ok}, skip={skip}, fail={fail}")


if __name__ == "__main__":
    main()
