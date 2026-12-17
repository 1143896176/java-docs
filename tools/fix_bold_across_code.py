# -*- coding: utf-8 -*-
r"""
收尾：最后一类未渲染加粗（dist 实测 27 处）

分类与对策
----------
A. 加粗跨行内代码 —— `**` 不能跨越反引号配对：
       + 非空桶用**`synchronized`锁住桶的头节点**。
       → 整段包 <strong>，反引号原样保留

B. 加粗内含未转义的 *  —— 星号被当成强调标记提前闭合：
       **SELECT \* FROM t WHERE id = 1;**   （dist 里剩 **select \\**）
       → 内容里的 * 转义成 \*

C. 加粗内含 <...> 尖括号  —— 被当成 HTML 标签吃掉：
       **<if>**   → dist 里是 **&lt;if&gt;**
       → 内容里的 < > 转义成 &lt; &gt;

D. 闭合 ** 内侧带空格：
       **三个级别和各级别的出现次数  **决定
       → 收掉空格

判据全部来自 dist 构建产物，代码围栏内不动。不带 --apply 时只预演。
"""
import argparse
import html as htmllib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS = ROOT / "docs"
DIST = DOCS / ".vitepress" / "dist"

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")


def strip_page(html_text: str) -> str:
    body = re.sub(r"<pre[^>]*>.*?</pre>", "", html_text, flags=re.S)
    body = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", body, flags=re.S)
    body = re.sub(r"</?code[^>]*>", "", body, flags=re.S)
    return body


def plain(frag: str) -> str:
    """HTML 片段 → 用于比对的纯文本骨架。"""
    s = re.sub(r"<[^>]+>", "", frag)
    s = htmllib.unescape(s)
    return re.sub(r"[\s`*]+", "", s)


def collect_failed(html_text: str) -> set:
    out = set()
    for m in re.finditer(r"\*\*(?:(?!\*\*).){1,160}?\*\*", strip_page(html_text), flags=re.S):
        p = plain(m.group(0))
        if p:
            out.add(p)
    return out


def sig(s: str) -> str:
    return re.sub(r"[\s`*]+", "", s)


def fix_line(line: str, failed: set) -> str:
    """
    在一行里找 ** ... ** 配对，命中 failed 的整段包 <strong>。
    只处理「内部反引号成对」的情况，避免把半截代码包进去。
    """
    def repl(m):
        inner = m.group(1)
        if not inner.strip() or "**" in inner:
            return m.group(0)
        if sig(inner) not in failed:
            return m.group(0)
        # 反引号必须成对，否则会把代码块切断
        if inner.count("`") % 2:
            return m.group(0)
        body = inner.strip()
        # 内容里的裸 * 与尖括号转义，避免再次被解析
        body = re.sub(r"(?<!\\)\*", r"\*", body) if body.count("*") else body
        body = body.replace("<", "&lt;").replace(">", "&gt;")
        return f"<strong>{body}</strong>"

    return re.sub(r"\*\*([^\n]*?)\*\*", repl, line)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    if not DIST.exists():
        print(f"未找到 {DIST}，先构建", file=sys.stderr)
        return 1

    files_changed = 0
    lines_changed = 0
    samples = 0

    for f in sorted(DOCS.glob("*.md")):
        page = DIST / (f.stem + ".html")
        if not page.exists():
            continue
        failed = collect_failed(page.read_text(encoding="utf-8", errors="replace"))
        if not failed:
            continue

        lines = f.read_text(encoding="utf-8").split("\n")
        in_block = False
        touched = 0
        for i, line in enumerate(lines):
            if FENCE.match(line):
                in_block = not in_block
                continue
            if in_block or "**" not in line:
                continue
            if line.count("**") % 2 == 1:
                continue

            new = fix_line(line, failed)
            if new != line:
                lines[i] = new
                touched += 1
                if args.show and samples < args.show:
                    samples += 1
                    print(f"\n[{f.name}:{i + 1}]")
                    print(f"  OLD : {line}")
                    print(f"  NEW : {new}")
        if touched:
            files_changed += 1
            lines_changed += touched
            print(f"  {'*' if args.apply else '-'} {f.name}: {touched} 行")
            if args.apply:
                f.write_text("\n".join(lines), encoding="utf-8")

    tag = "已写入" if args.apply else "预演（未写盘）"
    print(f"\n{tag}: {files_changed} 个文件, {lines_changed} 行")


if __name__ == "__main__":
    main()
