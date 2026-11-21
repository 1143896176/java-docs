# -*- coding: utf-8 -*-
"""
把 raw/*.md 转成 VitePress docs/ 下的 .md
- 下载远程图片到 public/images/
- 改写图片路径为 /images/<hash>.<ext>
- 清理语雀特有标签（<font>, <ne-...> 等）
- 在 frontmatter 加 title
"""
import re
import os
import sys
import hashlib
import urllib.request
import urllib.parse
from pathlib import Path

from manifest import DOCS as DOC_LIST

ROOT = Path(__file__).parent.parent
RAW = ROOT / "raw"
DOCS_DIR = ROOT / "docs"
IMG_DIR = ROOT / "public" / "images"

DOCS_DIR.mkdir(parents=True, exist_ok=True)
IMG_DIR.mkdir(parents=True, exist_ok=True)


def slugify(name: str) -> str:
    stem = name.strip()
    stem = re.sub(r"\s+", "-", stem)
    stem = re.sub(r'[\\/:*?"<>|]', "-", stem)
    return stem


# 语雀 markdown 里常见的内联 HTML 清理
def clean_html(md: str) -> str:
    # 1. <font style="color:#XXX;">text</font> → text（保留文字）
    md = re.sub(r'<font[^>]*>([^<]*)</font>', r'\1', md, flags=re.IGNORECASE)
    # 2. <br> / <br/> → 换行
    md = re.sub(r'<br\s*/?>', '\n', md, flags=re.IGNORECASE)
    # 3. <span ...>text</span> → text
    md = re.sub(r'<span[^>]*>([^<]*)</span>', r'\1', md, flags=re.IGNORECASE)
    # 4. <a href="url">text</a> → [text](url)
    md = re.sub(r'<a\s+[^>]*href="([^"]+)"[^>]*>([^<]*)</a>', r'[\2](\1)', md, flags=re.IGNORECASE)
    # 5. 去掉其他裸 HTML 标签（<div>, <ne-...> 等）但保留内容
    md = re.sub(r'</?(?:div|ne-\w+|p|section|article|header|footer|main|figure|figcaption|blockquote)[^>]*>', '', md, flags=re.IGNORECASE)
    # 6. 处理代码块内的转义（语雀有时把 ``` 拆开）
    md = re.sub(r'```plain\b', '```text', md)
    return md


def download_image(url: str) -> str | None:
    """下载图片，返回本地相对路径 /images/<hash>.<ext>"""
    if not url.startswith(("http://", "https://")):
        return None
    try:
        clean_url = url.split("?")[0]
        ext = os.path.splitext(urllib.parse.urlparse(clean_url).path)[1] or ".png"
        if ext.lower() not in [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp"]:
            ext = ".png"
        key = hashlib.md5(url.encode()).hexdigest()[:16] + ext
        local = IMG_DIR / key
        if not local.exists():
            req = urllib.request.Request(clean_url, headers={
                "User-Agent": "Mozilla/5.0",
                "Referer": "https://www.yuque.com/",
            })
            with urllib.request.urlopen(req, timeout=20) as r:
                data = r.read()
                if len(data) < 100:
                    return None
                local.write_bytes(data)
        return f"/images/{key}"
    except Exception as e:
        print(f"    [warn] img fail {url[:60]}: {e}", file=sys.stderr)
        return None


def process_images(md: str) -> str:
    """处理 markdown 中的图片引用 ![alt](url)"""
    def repl(m):
        alt = m.group(1)
        url = m.group(2)
        # 跳过 data URL
        if url.startswith("data:"):
            return m.group(0)
        local = download_image(url)
        if local:
            return f"![{alt}]({local})"
        # 失败保留原 URL
        return m.group(0)
    # 标准 markdown 图片 ![alt](url)
    md = re.sub(r'!\[([^\]]*)\]\(([^)]+)\)', repl, md)
    return md


def extract_first_h1(md: str, fallback: str) -> str:
    m = re.search(r'^#\s+(.+)$', md, flags=re.MULTILINE)
    if m:
        return m.group(1).strip()
    return fallback


def make_frontmatter(title: str) -> str:
    # 转义双引号
    t = title.replace('"', '\\"')
    return f'---\ntitle: "{t}"\n---\n\n'


def process_one(raw_path: Path, doc_rel: str) -> tuple[bool, str]:
    """raw_path: raw/xxx.md 文件; doc_rel: 原始分类/标题（如 '01-JavaSE/01-初识Java'）"""
    md = raw_path.read_text(encoding="utf-8")
    # 清理 HTML
    md = clean_html(md)
    # 处理图片
    md = process_images(md)
    # 标题：用 manifest 里的分类标题最后一层（如 "01-初识Java"）
    title = doc_rel.split("/")[-1]
    # 加 frontmatter
    fm = make_frontmatter(title)
    out = fm + md.rstrip() + "\n"

    # 输出路径：保持分类目录结构
    safe = slugify(doc_rel)
    out_path = DOCS_DIR / f"{safe}.md"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(out, encoding="utf-8")
    return True, out_path.name


def main():
    # 遍历 raw/*.md，根据文件名还原分类
    raw_files = sorted(RAW.glob("*.md"))
    if not raw_files:
        print("raw/ 下没有 .md 文件")
        sys.exit(1)
    print(f"共 {len(raw_files)} 个 markdown")

    # 建立 raw 文件名 → DOCS 项的映射
    name_to_doc = {slugify(p): (p, u) for p, u in DOC_LIST}

    ok = 0
    fail = 0
    for rf in raw_files:
        stem = rf.stem  # 已 slugify 的名字
        doc_entry = name_to_doc.get(stem)
        if doc_entry:
            doc_rel = doc_entry[0]
        else:
            # 用文件名回推
            doc_rel = stem.replace("-", "/", 1).replace("-", "/")
        try:
            success, name = process_one(rf, doc_rel)
            if success:
                print(f"  + {name}  ({rf.stat().st_size} -> {len(open(rf.with_suffix('.md'),'r',encoding='utf-8').read())})")
                ok += 1
        except Exception as e:
            print(f"  x {rf.name}: {e}", file=sys.stderr)
            fail += 1
    print(f"\n转换完成: ok={ok}, fail={fail}")


if __name__ == "__main__":
    main()
