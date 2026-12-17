# -*- coding: utf-8 -*-
r"""
收尾：处理剩余「加粗跨行内代码」与「加粗内侧多余空格」两类不渲染问题

问题
----
1. 加粗区间内含行内代码，** 被反引号切断：

       （**`i-ep-` 是 `unplugin-icons` 的约定前缀。**固定写法）

   markdown 的 ** 不能跨越 ` 配对，整段不渲染。

2. 加粗内侧多了空格：

       由  **三个级别和各级别的出现次数  **决定的

   ** 没有紧贴文字，不构成强调。

3. 加粗里又套了一层加粗（语雀里是「整段加粗 + 其中某词红色加粗」）：

       **…默认使用的是**Lettuce**）**

   markdown 不支持嵌套，四个 ** 只会配成两对，之后的星号变成字面量。

解法
----
三类都用 HTML <strong> 绕过 markdown 规则，并顺手去掉内侧空格：

    （<strong>`i-ep-` 是 `unplugin-icons` 的约定前缀。</strong>固定写法）
    由 <strong>三个级别和各级别的出现次数</strong>决定的
    <strong>…默认使用的是</strong>Lettuce<strong>）</strong>

判据来自真实构建产物：只改 dist 中确认没渲染成 <strong> 的片段。
代码围栏内不动。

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
# 允许内部含行内代码的加粗候选：** ... ** 里可以出现反引号
LOOSE_BOLD = re.compile(r"\*\*(?=\S|[^\n]{0,0})([^\n]*?)\*\*")
INLINE_CODE = re.compile(r"`+[^`\n]*?`+")


def collect_failed(html_text: str) -> list[str]:
    """从构建产物里取出没渲染成 <strong> 的裸加粗片段（去掉标签后比对）。"""
    body = re.sub(r"<pre[^>]*>.*?</pre>", "", html_text, flags=re.S)
    out = []
    for m in re.finditer(r"\*\*(?:(?!\*\*).){1,120}?\*\*", body, flags=re.S):
        frag = m.group(0)
        # 去掉内部标签与实体，得到纯文本形态，便于在源文件里查找
        plain = re.sub(r"<[^>]+>", "", frag)
        plain = htmllib.unescape(plain)
        plain = re.sub(r"\s+", "", plain)
        if plain.strip("*"):
            out.append(plain)
    return out


def norm(s: str) -> str:
    return re.sub(r"\s+", "", re.sub(r"<[^>]+>", "", s))


def nest_fix(line: str) -> str:
    """
    拉平「加粗套加粗」，改写成相邻的 HTML <strong> 段。

        A**B**C**D**E  →  A<strong>B</strong>C<strong>D</strong>E

    只在这个前提下动手：
      * ** 数量为偶数、能完整配对；
      * 至少有一个加粗段「首尾紧邻星号」（parts 落空），
        这是嵌套才有的形态 —— 普通的 `**A**与**B**` 段落之间
        不会出现空 parts，不能动。

    markdown 不支持嵌套，这种结构只会被配成两对，多出来的星号
    就以字面量显示在页面上。
    """
    if line.count("**") % 2 or "**" not in line:
        return line

    parts = line.split("**")
    if len(parts) < 5:
        return line

    # 加粗段落在奇数下标；下标为偶数的 parts 是「段间文字」，
    # 内部又出现空串即说明相邻两个 ** 直接相连（嵌套特征）
    def is_gap(i):
        return i % 2 == 0 and i != 0 and i != len(parts) - 1

    if not any(is_gap(i) and not parts[i].strip() for i in range(len(parts))):
        return line

    out = []
    for i, part in enumerate(parts):
        if is_gap(i):
            out.append(part)
            continue
        if i % 2 == 1 and part.strip():
            # 加粗段：先剥掉内侧空格
            body = part.strip()
            lead = part[: len(part) - len(part.lstrip())]
            trail = part[len(part.rstrip()):]
            out.append(lead + f"<strong>{body}</strong>" + trail)
        else:
            # 非加粗段，或空加粗段（还原星号）
            out.append(part if i % 2 == 0 else "**" + part + "**")
    return "".join(out)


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
        failed = collect_failed(page.read_text(encoding="utf-8"))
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

            # 星号配对本身有问题的行（奇数个 **）不归本脚本管，整行跳过
            if line.count("**") % 2 == 1:
                continue

            # 先处理「加粗套加粗」，拉平后再走下面两类
            flat = nest_fix(line)
            if flat != line:
                lines[i] = flat
                touched += 1
                if args.show and samples < args.show:
                    samples += 1
                    print(f"\n[{f.name}:{i + 1}] 嵌套加粗")
                    print(f"  OLD : {line}")
                    print(f"  NEW : {flat}")
                continue

            # 先把行内代码挖出来占位，避免改到反引号内部
            holes = []

            def stash(m):
                holes.append(m.group(0))
                return f"\x00{len(holes) - 1}\x00"

            masked = INLINE_CODE.sub(stash, line)

            def repl(m):
                inner = m.group(1)
                if not inner.strip():
                    return m.group(0)
                # 嵌套加粗（内层还有 **）交给 nest_fix，这里不碰
                if "**" in inner:
                    return m.group(0)
                body = inner.strip()
                # 纯标点加粗（如 **）** ）换成 <strong> 反而更乱，跳过
                if not re.search(r"[0-9A-Za-z\u4e00-\u9fff]", body):
                    return m.group(0)
                # 内侧去空格后再比对
                if norm(inner) in {x.strip("*") for x in failed}:
                    return f"<strong>{body}</strong>"
                return m.group(0)

            new = LOOSE_BOLD.sub(repl, masked)
            for k, h in enumerate(holes):
                new = new.replace(f"\x00{k}\x00", h)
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
