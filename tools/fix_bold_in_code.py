# -*- coding: utf-8 -*-
"""
去掉行内代码中残留的加粗标记：`**X**` → `X`

背景
----
语雀导出的 markdown 里，「代码字体 + 加粗」的文本会产生嵌套写法：

    1. `**Environment**`**是 SpringBoot 框架提供的环境对象。**

本意是「Environment 加粗 + 等宽字体」，但 markdown-it 先解析行内代码，
`**Environment**` 里的星号被当成字面量原样保留，页面上直接显示
`**Environment**`（带灰色背景）。

还有第二种更常见的形式——加粗区间把行内代码整段包住：

    **只有用 **`volatile`**、**`synchronized`** 时才会同步。**

这里行内代码里的 ** 是 `**` 开区间 + `` `volatile` `` + `**` 闭区间的接缝，
代码本身不带星号。处理时需要把包住代码的那对 `**` 一并去掉，
否则去掉星号后反而会留下孤立的 `**`。

处理规则
--------
1. `**`X`**`   → `X`      （加粗 + 代码 → 纯代码）
2. `**X**`     → `X`      （代码内夹星号 → 纯代码）

代码块（``` 围栏内）不做任何改动。脚本幂等，可重复执行。
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS_DIR = ROOT / "docs"

# 1. **`X`**  →  `X`
BOLD_CODE = re.compile(r"\*\*(`[^`\n]+`)\*\*")
# 2. `**X**`  →  `X`
CODE_BOLD = re.compile(r"`\*\*([^*`\n]+)\*\*`")


def fix_inline(line: str) -> tuple[str, int]:
    hits = 0

    def r1(m):
        nonlocal hits
        hits += 1
        return m.group(1)

    def r2(m):
        nonlocal hits
        hits += 1
        return "`" + m.group(1) + "`"

    line = BOLD_CODE.sub(r1, line)
    line = CODE_BOLD.sub(r2, line)
    return line, hits


def process_md(text: str) -> tuple[str, int]:
    out = []
    in_block = False
    hits = 0
    for line in text.split("\n"):
        if line.startswith("```"):
            in_block = not in_block
            out.append(line)
            continue
        if in_block:
            out.append(line)
            continue
        fixed, h = fix_inline(line)
        hits += h
        out.append(fixed)
    return "\n".join(out), hits


def main():
    total = 0
    changed = 0
    for f in sorted(DOCS_DIR.glob("*.md")):
        if f.name == "index.md":
            continue
        original = f.read_text(encoding="utf-8")
        fixed, hits = process_md(original)
        if fixed != original:
            f.write_text(fixed, encoding="utf-8")
            changed += 1
            total += hits
            print(f"  ~ {f.name}: {hits} 处")
    print(f"\n完成: {changed} 个文件, 共处理 {total} 处")


if __name__ == "__main__":
    main()
