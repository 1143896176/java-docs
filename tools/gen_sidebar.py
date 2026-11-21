# -*- coding: utf-8 -*-
"""
根据 manifest.py + docs/*.md 生成 .vitepress/sidebar.js
sidebar 结构按 manifest 的分类（"/" 前缀）分组
"""
import json
import re
from pathlib import Path
from manifest import DOCS as DOC_LIST

ROOT = Path(__file__).parent.parent
DOCS = ROOT / "docs"


def slugify(name: str) -> str:
    stem = name.strip()
    stem = re.sub(r"\s+", "-", stem)
    stem = re.sub(r'[\\/:*?"<>|]', "-", stem)
    return stem


def build_sidebar():
    # 按顶级分类分组
    groups = {}
    for doc_rel, _url in DOC_LIST:
        parts = doc_rel.split("/")
        if len(parts) == 1:
            group = "其他"
            title = parts[0]
        else:
            group = parts[0]
            title = parts[1]
        groups.setdefault(group, []).append((title, doc_rel))

    # 生成 sidebar 配置
    sidebar_items = []
    for group, items in groups.items():
        children = []
        for title, doc_rel in items:
            slug = slugify(doc_rel)
            children.append({
                "text": title,
                "link": f"/{slug}",
            })
        sidebar_items.append({
            "text": group,
            "collapsed": False,
            "items": children,
        })
    return sidebar_items


def main():
    sidebar = build_sidebar()
    out_dir = ROOT / "docs" / ".vitepress"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / "sidebar.json"
    out.write_text(json.dumps(sidebar, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"sidebar 生成: {len(sidebar)} 组, {sum(len(g['items']) for g in sidebar)} 条 → {out}")


if __name__ == "__main__":
    main()
