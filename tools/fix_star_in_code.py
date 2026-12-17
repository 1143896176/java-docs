# -*- coding: utf-8 -*-
r"""
收尾：加粗标记落进行内代码内部（`` `**X**` `` / `` `**A**`, `**B**` ``）

问题
----
语雀里选中的是一段「加粗文字」，其中某个词又被设成行内代码，导出时
星号与反引号的位置互相穿插：

    `**ShardingSphere**`        →  页面上显示 **ShardingSphere**（星号是字面量）
    **`A**`, `**B**`            →  左右两段星号各缺一半
    **`A**`                     →  反引号里多一个星号

markdown 里 `**` 必须整体落在反引号外侧才生效：

    **`ShardingSphere`**

规则
----
1.  `` **`A**`, `**B**` ``     →  `` **`A`**、**`B`** ``   （成对交错）
2.  `` `**X**` ``              →  `` **`X`** ``
3.  `` **`X**` ``              →  `` **`X`** ``
4.  `` `**X`** ``              →  `` **`X`** ``

判据来自构建产物：只处理 dist 中 <code> 元素里确实带着星号的那些标识符。
代码围栏内不动。不带 --apply 时只预演。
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

RULES = [
    # **`A**`, `**B**`  →  **`A`**、**`B`**
    (re.compile(r"\*\*`([^`*\n]+?)\*\*`\s*[,、，]\s*`\*\*([^`*\n]+?)\*\*`"), r"**`\1`**、**`\2`**"),
    # `**X**`  →  **`X`**
    (re.compile(r"`\*\*([^`*\n]+?)\*\*`"), r"**`\1`**"),
    # **`X**`  →  **`X`**
    (re.compile(r"\*\*`([^`*\n]+?)\*\*`"), r"**`\1`**"),
    # `**X`**  →  **`X`**
    (re.compile(r"`\*\*([^`*\n]+?)`\*\*"), r"**`\1`**"),
]


def strip_page(t: str) -> str:
    t = re.sub(r"<pre[^>]*>.*?</pre>", "", t, flags=re.S)
    t = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", t, flags=re.S)
    return t


def visible_bad(page: Path) -> set:
    """
    dist 中 <code> 元素里带着星号的标识符（页面上真的看得见 ** ）。

    只保留「星号紧贴标识符两端」的形态，即 `**X**` / `**X` / `X**`；
    像 `/user/detail/**` 这种 URL 通配符不算。
    """
    t = strip_page(page.read_text(encoding="utf-8", errors="replace"))
    out = set()
    for m in re.finditer(r"<code>([^<]{1,120})</code>", t):
        inner = htmllib.unescape(m.group(1))
        if "**" not in inner:
            continue
        # 两端星号都去掉后取标识符
        core = inner.strip()
        core = re.sub(r"^\*{1,4}", "", core)
        core = re.sub(r"\*{1,4}$", "", core)
        core = core.strip()
        if not core or "**" in core:
            continue
        # 必须是「左侧或右侧本来就贴星号」，且星号不是路径通配
        if inner.strip() != core and "/" in core and core.endswith("/"):
            continue
        out.add(core)
        out.add(re.sub(r"[\s`*]+", "", core))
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
        bad = visible_bad(page)
        if not bad:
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
            for pat, rep in RULES:
                def one(m, rep=rep):
                    ident = re.sub(r"[\s`*]+", "", m.group(1))
                    if ident and ident in bad:
                        return m.expand(rep)
                    return m.group(0)

                cand = pat.sub(one, new)
                if "****" in cand:
                    continue
                # 反引号数量必须保持不变，否则说明把代码块切断了
                if cand.count("`") != new.count("`"):
                    continue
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
