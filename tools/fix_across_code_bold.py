# -*- coding: utf-8 -*-
r"""
收尾：语雀把「加粗的行内代码」导出成 **`X`** 之外的畸形形态

典型形态（反引号与 ** 交错，markdown 无法配对）：
    **`response`**      ← 这个是对的
    **`PrintWriter**`   ← 反引号在 ** 里侧、** 在反引号里侧，错乱
    **`Document**`, `**Element**`  ← 两个标识符的星号错位

统一目标：一个标识符就是一份代码、一段加粗 →

    **`PrintWriter`**

规则
----
只在「dist 里这段确实没渲染成 <strong>」的前提下动手；对每个畸形片段按
“把内部反引号搬回正常位置”处理：

    **`A**`  /  `**A`**  /  **A`**`   →   **`A`**

不动表格外的正文结构，不动代码围栏。
不带 --apply 时只预演。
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

# 畸形加粗代码：** 与 ` 直接相邻交错，中间是「不含 * 与反引号」的标识符
PATTERNS = [
    # **`A**`   →  **`A`**
    (re.compile(r"\*\*`([^`*\n]+?)\*\*`"), r"**`\1`**"),
    # `**A`**   →  **`A`**
    (re.compile(r"`\*\*([^`*\n]+?)`\*\*"), r"**`\1`**"),
    # **`A``B**` / 同类交错：**`A**`, `**B**`  → **`A`**, **`B`**
    (re.compile(r"\*\*`([^`*\n]+?)\*\*`\s*[,、，]\s*`\*\*([^`*\n]+?)\*\*`"), r"**`\1`**、**`\2`**"),
]


def strip_page(t: str) -> str:
    t = re.sub(r"<pre[^>]*>.*?</pre>", "", t, flags=re.S)
    t = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", t, flags=re.S)
    return re.sub(r"</?code[^>]*>", "", t, flags=re.S)


def norm(s: str) -> str:
    s = re.sub(r"<[^>]+>", "", s)
    s = htmllib.unescape(s)
    return re.sub(r"[\s`*]+", "", s)


def collect_failed(page: Path) -> set:
    out = set()
    for m in re.finditer(r"\*\*(?:(?!\*\*).){1,160}?\*\*", strip_page(page.read_text(encoding="utf-8", errors="replace")), flags=re.S):
        n = norm(m.group(0))
        if n:
            out.add(n)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    if not DIST.exists():
        print(f"未找到 {DIST}，先构建", file=sys.stderr)
        return 1

    files_changed = lines_changed = 0
    samples = 0

    for f in sorted(DOCS.glob("*.md")):
        page = DIST / (f.stem + ".html")
        if not page.exists():
            continue
        failed = collect_failed(page)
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

            new = line
            for pat, rep in PATTERNS:
                def one(m, rep=rep):
                    # 修复后的标识符必须在 dist 失败集合里
                    ident = re.sub(r"[\s`*]+", "", m.group(1))
                    if ident and ident in failed:
                        return m.expand(rep)
                    return m.group(0)

                cand = pat.sub(one, new)
                # 修完不能冒出 **** 这种连续星号，否则说明配对本来就更乱，放弃
                if "****" not in cand:
                    new = cand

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
