# -*- coding: utf-8 -*-
r"""
收尾：把行内代码里的星号搬到反引号外侧

语雀导出时，同一段文字既「加粗」又「行内代码」，星号与反引号会互相穿插。
markdown 只认 ** 在反引号外侧的写法，其余全部以字面量显示：

    `**X**`         ->  **`X`**
    `**X`**         ->  **`X`**
    **`X**`         ->  **`X`**
    **`**X**`       ->  **`X`**
    `**A`、`**B**`  ->  **`A`**、**`B`**

做法：只处理「整段代码就是一个被星号包裹的标识符」的行内代码——
代码内部去掉星号后不含任何星号，即 code 形如 `**X**` / `**X` / `X**` / `**X`。
星号本来就在反引号外侧（这一对 ** 已完整）的情况由别的脚本处理，这里不动。

代码围栏内不动。不带 --apply 时只预演。
"""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS = ROOT / "docs"

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")
IMAGE = re.compile(r"!\[[^\]]*\]\([^)]*\)")
INLINE = re.compile(r"`[^`\n]+`")
WORD = re.compile(r"[0-9A-Za-z\u4e00-\u9fff]")


def allow(body: str) -> bool:
    """body 是否是可以加粗的正常文本（排除通配符/路径等本来就该保留星号的内容）。"""
    if not body.strip():
        return False
    # 纯由反斜杠、星号、点、斜杠、空格组成：`\*`、`/`、`.` 之类
    if re.fullmatch(r"[\\*./ ]+", body):
        return False
    # 正则/路径通配符语义：出现 \* 或 /** 或 */，星号是语法的组成部分
    if "\\*" in body or "/**" in body or "*/" in body:
        return False
    # 以星号结尾（如 delete* 、service.* ）：通配写法
    if body.endswith("*"):
        return False
    # 结尾是反斜杠：原本是 \*（转义星号），星号被当成 trail 剥走了，必须保留
    if body.endswith("\\"):
        return False
    # 结尾是 / ：路径通配（/user/detail/** ），星号是 Ant 风格通配符
    if body.endswith("/"):
        return False
    return True


def _fix_once(line: str):
    """尝试修复一处；返回新行或 None。"""
    # 整行 ** 数为奇数说明有跨行加粗或结构异常，配对关系不可靠，一律不碰
    if line.count("**") % 2 != 0:
        return None
    imgs = []

    def stash(m):
        imgs.append(m.group(0))
        return "\x00%d\x00" % (len(imgs) - 1)

    work = IMAGE.sub(stash, line)
    n = len(work)

    for m in INLINE.finditer(work):
        cc, ce = m.start(), m.end() - 1
        inner = work[cc + 1:ce]
        if "*" not in inner:
            continue
        lead = len(inner) - len(inner.lstrip("*"))
        trail = len(inner) - len(inner.rstrip("*"))
        if lead + trail == 0 or lead + trail == len(inner):
            continue
        body = inner[lead:len(inner) - trail]
        if "*" in body or not allow(body):
            continue

        # 外侧紧邻的星号视为同一对加粗标记的一部分，直接吸收
        ls = cc
        while ls > 0 and work[ls - 1] == "*":
            ls -= 1
        rs = ce + 1
        while rs < n and work[rs] == "*":
            rs += 1
        have_left = cc - ls
        have_right = rs - ce - 1
        need_left = 2 - have_left
        need_right = 2 - have_right
        if need_left < 0 or need_right < 0:
            continue
        if need_left > lead or need_right > trail:
            continue
        # 取走星号后，外侧剩余星号必须仍是偶数（否则会留下落单的 **）
        if (have_left - need_left) % 2 != 0 or (have_right - need_right) % 2 != 0:
            continue

        # 左侧：吃掉全部外侧星号（它们与 body 的 lead 星号合成一对）
        a = ls
        if a > 0 and (work[a - 1] in "*`_\\" or WORD.match(work[a - 1])):
            continue
        # 若左侧这对 ** 已经和前面的文本闭合（**前面**，且前面不是空白），
        # 说明它属于另一段加粗，不能拿来给本段代码当开标记。
        if have_left:
            prev = work.rfind("**", 0, a)
            seg = work[prev + 2:a] if prev >= 0 else work[:a]
            if seg.strip() and not seg[-1:].isspace():
                continue
        # 右侧：外侧星号够用时吃掉 need_right 颗，富余的留给后面的内容
        keep_right = max(0, have_right - need_right)
        b = ce + 1 + keep_right
        if b < n and (work[b] in "*`" or WORD.match(work[b])):
            continue
        cand = work[:a] + "**`" + body + "`**" + work[b:]
        if "****" in cand:
            continue
        if imgs:
            cand = re.sub(r"\x00(\d+)\x00", lambda mm: imgs[int(mm.group(1))], cand)
        return cand
    return None


def clean_line(line: str) -> str:
    """反复修复，直到本行不再变化（一行里可能有多处同类问题）。

    最后做一次整体校验：结果必须「** 为偶数、无 ****、反引号内无星号」，
    否则整行回退不动，绝不写出比原文更糟的内容。
    """
    cur = line
    for _ in range(20):
        nxt = _fix_once(cur)
        if nxt is None or nxt == cur:
            break
        cur = nxt
    if cur == line:
        return line
    if cur.count("**") % 2 != 0 or "****" in cur:
        return line
    for m in INLINE.finditer(cur):
        if "*" in m.group(0)[1:-1]:
            return line
    return cur


# 这些行结构过于特殊（多个加粗段与代码段交错），自动处理容易产生歧义，
# 由人工单独修，脚本跳过。
SKIP = {
    ("21-美年大健康项目-项目-1.md", 393),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    files_changed = lines_changed = 0
    samples = 0

    for f in sorted(DOCS.glob("*.md")):
        lines = f.read_text(encoding="utf-8").split("\n")
        in_block = False
        touched = 0
        for i, line in enumerate(lines):
            if FENCE.match(line):
                in_block = not in_block
                continue
            if in_block or "**" not in line or "`" not in line:
                continue
            if (f.name, i + 1) in SKIP:
                continue
            new = clean_line(line)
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
