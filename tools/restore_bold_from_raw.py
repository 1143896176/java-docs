# -*- coding: utf-8 -*-
r"""
从 raw/ 原始文件重建被 <font> 剥离破坏的加粗标记

问题
----
语雀富文本里「同一段加粗文字被拆成多段不同颜色的 font」时导出为：

    **<font color="#000">A</font>****<font color="#F00">B</font>**

「加粗 A 的收尾」+「加粗 B 的起始」两个 ** 挨在一起。转换脚本剥掉 <font>
后得到 **A****B**，页面上第一个 ** 无法闭合，星号以字面量显示。

解法
----
不去猜星号游程怎么切（那需要启发式打分，实测不收敛），而是直接按 <font>
标签把 raw 行切成「标签 / 文本」序列，从左到右扫描：

    遇到 **  → 翻转加粗状态
    遇到标签 → 丢弃
    遇到文本 → 按当前状态归入加粗/非加粗段

这样 **<font>A</font>****<font>B</font>** 天然解析成
`**`开 → A(粗) → `**`闭 → `**`开 → B(粗) → `**`闭，
四星号就是「闭+开」，两段同状态相邻自动合并 → **AB**。
无需任何启发式判断。

效果：
    **<font>A</font>****<font>B</font>**   → **AB**
    用** ****<font>X</font>**** **或      → 用 **X** 或
    **<font>*</font>**                   → **\***
    **<font>**</font>**\t匹配目录层级    → **\*\***\t匹配目录层级
    **<font>?</font>****\t**匹配**单字符 → **?**\t**匹配**单字符
    ****（纯星号行）                      → ---

只处理 docs 中「含 **** 且 raw 有同骨架行」的行；代码围栏内不动。
不带 --apply 时只预演。
"""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS = ROOT / "docs"
RAW = ROOT / "raw"

FONT = re.compile(r"</?font[^>]*>", re.I)
FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")
# 纯星号分隔线：>==3 颗，允许前后空白
RULE_ONLY = re.compile(r"^(\s*)\*{3,}\s*$")


def skel(line: str) -> str:
    """去掉全部星号与空白，得到用于跨版本比对的骨架。"""
    return re.sub(r"[\s*]+", "", FONT.sub("", line))


def raw_file(name: str):
    for cand in (RAW / name, RAW / (name[:-3] + ".md.disabled")):
        if cand.exists():
            return cand
    return None


def esc_md(text: str) -> str:
    """加粗内容含 * 时转义，避免破坏 **...** 配对。"""
    return text.replace("*", r"\*")


# 语雀「加粗 + 行内代码」的导出形态，反引号在加粗标记外侧：
#     `**<font ...>final</font>**`   →   **`final`**
#     **`**<font ...>final</font>**`** → **`final`**
# 不先归一化，** 会落在反引号和 <font> 之间，状态机切出满屏碎片。
CODE_BOLD_OUT = re.compile(r"`\*\*(<font[^>]*>)?([^`*<>]+?)(</font>)?\*\*`", re.I)
WRAP_OUT = re.compile(r"\*\*`" + CODE_BOLD_OUT.pattern + r"`\*\*", re.I)


def normalize_code_bold(raw_line: str) -> str:
    """把「反引号在外、加粗在内」的语雀形态翻成标准的 **`X`**。"""
    prev = None
    line = raw_line
    while line != prev:
        prev = line
        line = WRAP_OUT.sub(lambda m: f"**`{m.group(2)}`**", line)
        line = CODE_BOLD_OUT.sub(
            lambda m: f"**`{m.group(2)}`**" if m.group(1) or m.group(3) else m.group(0),
            line,
        )
    return line


# 被加粗包裹的「全星号 font 块」：**<font ...>**</font>**
# 语雀把通配符 `*` / `**` 整体加粗时就是这种形态，font 内的星号是正文内容，
# 不能当成加粗边界，否则后面的 ** 会错位。
STAR_FONT = re.compile(r"<font[^>]*>(\*+)</font>", re.I)


def star_font_spans(raw_line: str):
    """返回「font 内文本全是星号」的区间 [(start, end, 星号), ...]。"""
    spans = []
    for m in FONT.finditer(raw_line):
        if m.group(0).startswith("</"):
            continue
        sm = STAR_FONT.match(raw_line, m.start())
        if sm:
            spans.append((m.start(), sm.end(), sm.group(1)))
    return spans


def parse_line(raw_line: str, bold_in: bool):
    """
    把 raw 行按加粗区间切段。

    返回 (segs, bold_out)：
        segs     —— [(是否加粗, 原始文本), ...]
        bold_out —— 离开本行时加粗是否仍未闭合（跨行加粗）
    """
    segs, buf, bold, pos, n = [], [], bold_in, 0, len(raw_line)
    star_spans = star_font_spans(raw_line)

    def flush():
        if buf:
            segs.append((bold, "".join(buf)))
            del buf[:]

    while pos < n:
        # font 内全星号：整块跳过标签，星号按正文收进当前段
        hit = next((s for s in star_spans if s[0] == pos), None)
        if hit:
            start, end, stars = hit
            buf.append(stars)
            pos = end
            continue
        m = FONT.match(raw_line, pos)
        if m:
            pos = m.end()
            continue
        if raw_line.startswith("**", pos):
            flush()
            bold = not bold
            pos += 2
            continue
        buf.append(raw_line[pos])
        pos += 1
    flush()
    return segs, bold


def merge(segs):
    """合并相邻同状态段，并把加粗段首尾空白移到星号外。"""
    res = []
    i = 0
    while i < len(segs):
        b, t = segs[i]
        if not b:
            if t:
                res.append((False, t))
            i += 1
            continue
        acc = ""
        j = i
        while j < len(segs) and segs[j][0]:
            acc += segs[j][1]
            j += 1
        body = acc.strip()
        if body:
            res.append((False, acc[: len(acc) - len(acc.lstrip())]))
            res.append((True, body))
            res.append((False, acc[len(acc.rstrip()):]))
        elif acc:
            res.append((False, acc))
        i = j

    out = []
    for b, t in res:
        if not t:
            continue
        if out and out[-1][0] == b:
            out[-1] = (b, out[-1][1] + t)
        else:
            out.append((b, t))
    return out


def render(segs) -> str:
    return "".join("**" + esc_md(t) + "**" if b else t for b, t in segs)


def normalize(raw_lines, idx: int) -> str:
    """从 raw 的 idx 行起推演（处理跨行加粗），返回 docs 该行应替换成的文本。"""
    line0 = normalize_code_bold(raw_lines[idx])
    segs0, bold = parse_line(line0, False)
    if not bold:
        return render(merge(segs0))

    # 跨行：把后续行接上，让本行开着的加粗能在后面某行闭合
    segs = list(segs0)
    for k in range(idx + 1, min(idx + 30, len(raw_lines))):
        part, bold = parse_line(normalize_code_bold(raw_lines[k]), bold)
        segs.extend(part)
        if not bold:
            break
    else:
        # 30 行内都不闭合，说明配对错行，退回单行结果
        return render(merge(segs0))

    # 只保留第一行的内容（跨行部分由后续行各自处理）
    return render(merge(segs0))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0, help="打印前 N 条替换样例")
    ap.add_argument("--only", default="", help="只处理文件名含该子串的文档")
    ap.add_argument(
        "--all",
        action="store_true",
        help="处理所有能在 raw 配到 <font> 骨架的行（默认只处理含 **** 的行）",
    )
    args = ap.parse_args()

    total_files = 0
    total_lines = 0
    samples = 0
    files = sorted(DOCS.glob("*.md"))
    if args.only:
        files = [f for f in files if args.only in f.name]

    for f in files:
        if f.name == "index.md":
            continue
        rp = raw_file(f.name)
        if rp is None:
            continue
        raw_lines = rp.read_text(encoding="utf-8", errors="replace").split("\n")
        doc_lines = f.read_text(encoding="utf-8", errors="replace").split("\n")

        skel_pool = {}
        for idx, r in enumerate(raw_lines):
            if "<font" not in r.lower():
                continue
            skel_pool.setdefault(skel(r), idx)

        out = []
        in_block = False
        changed_here = 0
        for lineno, line in enumerate(doc_lines, 1):
            m = FENCE.match(line)
            if m:
                in_block = not in_block
                out.append(line)
                continue
            if in_block:
                out.append(line)
                continue

            # 规则 A：纯星号分隔线 → ---
            rm = RULE_ONLY.match(line)
            if rm:
                newline = rm.group(1) + "---"
                changed_here += 1
                out.append(newline)
                if args.show and samples < args.show:
                    samples += 1
                    print(f"\n[{f.name}:{lineno}] 分隔线")
                    print(f"  OLD : {line!r}")
                    print(f"  NEW : {newline!r}")
                continue

            if not args.all and "****" not in line:
                out.append(line)
                continue
            idx = skel_pool.get(skel(line))
            if idx is None:
                out.append(line)
                continue

            newline = normalize(raw_lines, idx)
            if newline and newline != line:
                changed_here += 1
                out.append(newline)
                if args.show and samples < args.show:
                    samples += 1
                    print(f"\n[{f.name}:{lineno}]")
                    print(f"  OLD : {line}")
                    print(f"  NEW : {newline}")
            else:
                out.append(line)

        if changed_here:
            total_files += 1
            total_lines += changed_here
            print(f"  {'*' if args.apply else '-'} {f.name}: {changed_here} 行")
            if args.apply:
                f.write_text("\n".join(out), encoding="utf-8")

    tag = "已写入" if args.apply else "预演（未写盘）"
    print(f"\n{tag}: {total_files} 个文件, {total_lines} 行")


if __name__ == "__main__":
    main()
