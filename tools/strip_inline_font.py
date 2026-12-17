# -*- coding: utf-8 -*-
r"""
清理行内代码里残留的 <font> 标签

问题
----
语雀的「带背景色的行内代码」导出成：

    `<font style="color:rgb(15,17,21);background-color:rgb(235,238,242);"><clinit>()</font>`

转换脚本只处理了代码块附近的标签，行内代码里的 font 全都留了下来，
页面上会显示成一长串 style 属性。

解法
----
只在行内代码（反引号对之间）内剥掉 <font ...> / </font>，保留其内容；
代码围栏内不动，代码外若出现则跳过并报告（本仓库实测为 0）。

    `<font style="..."><E></font>`  →  `<E>`

不带 --apply 时只预演。
"""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS = ROOT / "docs"

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")
INLINE = re.compile(r"(`+)[^`\n]+\1")
FONT = re.compile(r"</?font[^>]*>", re.I)


def clean_inline(line: str) -> str:
    def fix(m):
        return FONT.sub("", m.group(0))

    return INLINE.sub(fix, line)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    files_changed = 0
    lines_changed = 0
    samples = 0
    leftovers = []

    for f in sorted(DOCS.glob("*.md")):
        text = f.read_text(encoding="utf-8")
        lines = text.split("\n")
        in_block = False
        touched = 0
        for i, line in enumerate(lines):
            m = FENCE.match(line)
            if m:
                in_block = not in_block
                continue
            if in_block or "<font" not in line.lower():
                continue
            new = clean_inline(line)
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
            else:
                for i, line in enumerate(lines):
                    if "<font" in line.lower():
                        leftovers.append((f.name, i + 1, line[:120]))

    tag = "已写入" if args.apply else "预演（未写盘）"
    print(f"\n{tag}: {files_changed} 个文件, {lines_changed} 行")
    if leftovers:
        print(f"注意：{len(leftovers)} 处仍含 <font>（非行内代码内，需人工确认）")
        for name, ln, snippet in leftovers[:10]:
            print(f"  {name}:{ln}  {snippet}")


if __name__ == "__main__":
    main()
