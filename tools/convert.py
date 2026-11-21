# -*- coding: utf-8 -*-
"""
语雀文档批量转 Markdown
输入：raw/<章节号>-<标题>.html  （保存的是 div.ne-viewer-body 的 outerHTML）
输出：docs/<章节号>-<标题>.md
依赖：beautifulsoup4, markdownify
"""
import os
import re
import sys
import json
from pathlib import Path
from urllib.parse import urlparse, unquote

from bs4 import BeautifulSoup, NavigableString
from markdownify import markdownify as mdify, MarkdownConverter

ROOT = Path(__file__).parent
RAW_DIR = ROOT / "raw"
DOCS_DIR = ROOT / "docs"
IMG_DIR = ROOT / "public" / "images"

DOCS_DIR.mkdir(parents=True, exist_ok=True)
IMG_DIR.mkdir(parents=True, exist_ok=True)


def slugify(name: str) -> str:
    stem = name.strip()
    stem = re.sub(r"\s+", "-", stem)
    stem = re.sub(r'[\\/:*?"<>|]', "-", stem)
    return stem


def extract_title(html: str, fallback: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    h1 = soup.find("h1")
    if h1 and h1.get_text(strip=True):
        return h1.get_text(strip=True)
    h2 = soup.find("h2")
    if h2 and h2.get_text(strip=True):
        return h2.get_text(strip=True)
    return fallback


# 自定义转换器：处理语雀特有的 class 节点
class YuqueConverter(MarkdownConverter):
    def convert_div(self, el, text, convert_as_inline):
        # 语雀用 div 嵌套很多，直接透传内部文本
        return text

    def convert_span(self, el, text, convert_as_inline):
        return text

    def convert_pre(self, el, text, convert_as_inline):
        # 语雀代码块：pre > code
        code_el = el.find("code")
        code_text = code_el.get_text() if code_el else el.get_text()
        # 尝试从 class 提取语言
        lang = ""
        cls = ""
        if code_el:
            cls = " ".join(code_el.get("class", []) or [])
        if not cls:
            cls = " ".join(el.get("class", []) or [])
        m = re.search(r"language-(\w+)|hljs\s+(\w+)", cls)
        if m:
            lang = m.group(1) or m.group(2)
        # 如果 code 文本本身以 ``` 开头（被双重包裹），直接返回
        if code_text.strip().startswith("```"):
            return code_text.strip() + "\n"
        return f"\n```{lang}\n{code_text.rstrip()}\n```\n"

    def convert_code(self, el, text, convert_as_inline):
        # 行内代码
        if el.find_parent("pre"):
            return text  # pre 里的 code 由 convert_pre 处理
        return f"`{text}`"


def convert_html_to_md(html: str, title: str, img_dir: Path, md_path: Path) -> str:
    soup = BeautifulSoup(html, "lxml")
    body = soup.find("div", class_="ne-viewer-body") or soup.body or soup
    # 移除噪声
    for sel in [
        "script", "style", "a.header-anchor",
        "div.line-numbers-wrapper", "div.copy-button",
        "div.ne-toc", "div.toc-container",
    ]:
        for n in body.select(sel):
            n.decompose()

    # 处理图片：下载远程图片到 public/images/
    seen = {}
    for img in body.find_all("img"):
        src = img.get("src") or img.get("data-src") or ""
        if not src:
            continue
        if src.startswith("data:"):
            continue  # 保留 data URL
        # 远程图（语雀 CDN）
        if src.startswith(("http://", "https://")):
            try:
                import hashlib
                import urllib.request
                url = src.split("?")[0]
                ext = os.path.splitext(urlparse(url).path)[1] or ".png"
                if ext not in [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp"]:
                    ext = ".png"
                key = hashlib.md5(url.encode()).hexdigest()[:16] + ext
                local = img_dir / key
                if not local.exists():
                    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Referer": "https://www.yuque.com/"})
                    with urllib.request.urlopen(req, timeout=15) as r, open(local, "wb") as f:
                        f.write(r.read())
                # 改写 src
                img["src"] = f"/images/{key}"
            except Exception as e:
                print(f"  [warn] img download failed {src[:60]}: {e}", file=sys.stderr)

    # 用自定义转换器
    converter = YuqueConverter(heading_style="ATX", bullets="-", code_language="")
    md = converter.convert(str(body))
    # 去除多余空行
    md = re.sub(r"\n{4,}", "\n\n\n", md)
    md = md.strip() + "\n"

    # 标题
    if not md.lstrip().startswith("# "):
        md = f"# {title}\n\n{md}"
    else:
        # 替换首个 h1
        md = re.sub(r"^# .+\n", f"# {title}\n", md, count=1)

    return md


def main():
    files = sorted(RAW_DIR.glob("*.html"))
    if not files:
        print("raw 目录没有 .html 文件")
        sys.exit(1)
    print(f"共 {len(files)} 个 HTML")
    ok = 0
    fail = 0
    for f in files:
        title = f.stem  # 文件名即章节标题
        try:
            html = f.read_text(encoding="utf-8")
            # 如果是完整页面 JSON 抓取（含 title 提示），从内部提取
            md = convert_html_to_md(html, title, IMG_DIR, DOCS_DIR / f"{f.stem}.md")
            out = DOCS_DIR / f"{slugify(f.stem)}.md"
            out.write_text(md, encoding="utf-8")
            print(f"  ✓ {out.name}  ({len(md)} chars)")
            ok += 1
        except Exception as e:
            print(f"  ✗ {f.name}: {e}", file=sys.stderr)
            fail += 1
    print(f"\n完成: ok={ok}, fail={fail}")


if __name__ == "__main__":
    main()
