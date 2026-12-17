# -*- coding: utf-8 -*-
r"""
清理 raw 无配对、需要定向处理的 **** 残留（41 处）

这批行在 raw 里被语雀改写过，骨架对不上，无法用 <font> 边界重建。
按形态分四类，各自用确定规则处理：

    A 行首孤立 ****（提示块残留）      → 删除
    B ******（= ** + ****）           → **
    C 表格空单元格 | **** |          → |  |
    D 加粗区间被 **** 切断            → 合并为一段

E 类（正则量词、URL 等 8 处）不在此脚本内，人工处理。

不带 --apply 时只预演。
"""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS = ROOT / "docs"

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")

# C：表格里只有一个 **** 的单元格 → 空格
TABLE_EMPTY = re.compile(r"\|\s*\*{4}\s*(?=\|)")
# C2：表格首列是正则量词 `*`：| ***** | → | `*` |
TABLE_STAR_QUANT = re.compile(r"\|\s*\*{5}\s*\|")
# B：****** → **（六星号收缩成两星号）
SIX_STAR = re.compile(r"\*{6}")
# A：行首（含列表前缀后的）孤立 ****
LEAD_STAR = re.compile(r"^(\s*(?:[-+*>]\s+|\d+\.\s+)?)\*{4}(?!\*)")
# D：**A****B** 或 **A ****B** → **AB**；两侧都在加粗内
INNER_JOIN = re.compile(r"\*{4}")
# 合并后加粗尾部多出的空格：`。 **` → `。**`
TRAIL_GAP = re.compile(r"(?<=\S) \*\*$")


# E：形态特殊、骨架对不上 raw 的行，用完整行精确映射
EXACT = {
    # 加粗标题 + 两个行内代码，语雀把 ** 插进了反引号里
    "1. **之前的代码是这样写的：**** `@Component`+**`@ConfigurationProperties(prefix = \"app\")`":
        '1. **之前的代码是这样写的：** `@Component` + `@ConfigurationProperties(prefix = "app")`',
    # markdown 自动链接把 **** 吞进了 URL
    "**当请求路径是**[**http://localhost:8080/****](http://localhost:8080/**)**，根据控制器方法优先原则，会先去找合适的控制器方法，如果没有合适的控制器方法，静态资源处理才会生效，则自动去类路径下的以下4个位置查找：**":
        "**当请求路径是** [**http://localhost:8080/**](http://localhost:8080/)**，根据控制器方法优先原则，会先去找合适的控制器方法，如果没有合适的控制器方法，静态资源处理才会生效，则自动去类路径下的以下4个位置查找：**",
    # 正则字面量里的 *，语雀把它和随后的 .test 连在一起了
    "| `test()` | `boolean` | 快速验证字符串是否匹配模式 | `/\\d+/****.test(\"abc123\")`→ `true`**只要字符串中含有数字结构就是 true**":
        "| `test()` | `boolean` | 快速验证字符串是否匹配模式 | `/\\d+/.test(\"abc123\")` → `true`，**只要字符串中含有数字结构就是 true** |",
    "`/^\\d+$/****.test(\"abc123\")`→ `false`**要求字符串整体都是数字** |":
        "| `/^\\d+$/.test(\"abc123\")` → `false`，**要求字符串整体都是数字** |",
}


def fix_line(line: str) -> str:
    out = line

    # E：精确映射优先
    if out in EXACT:
        return EXACT[out]

    # C：表格空单元格
    out = TABLE_EMPTY.sub("| ", out)
    if out != line:
        return out

    # C2：表格首列的正则量词 *
    out2 = TABLE_STAR_QUANT.sub("| `*` |", out)
    if out2 != out:
        return out2

    # B：六星号
    if "******" in out:
        out = SIX_STAR.sub("**", out)

    # A：行首孤立四星号
    out = LEAD_STAR.sub(r"\1", out)

    # D：剩下的 **** 视为加粗接缝，直接合并
    if "****" in out:
        # 只处理「两侧都不在行内代码内」的情况
        segments = re.split(r"(`[^`\n]*`)", out)
        for i, seg in enumerate(segments):
            if i % 2 == 1:
                continue  # 行内代码，跳过
            segments[i] = INNER_JOIN.sub("", seg)
        out = "".join(segments)
        # 接缝处若留下 `。 **` 这种空格，收回到星号内
        out = TRAIL_GAP.sub("**", out)

    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    files_changed = 0
    lines_changed = 0
    samples = 0

    for f in sorted(DOCS.glob("*.md")):
        lines = f.read_text(encoding="utf-8").split("\n")
        in_block = False
        touched = 0
        for i, line in enumerate(lines):
            if FENCE.match(line):
                in_block = not in_block
                continue
            if in_block or "****" not in line:
                continue
            new = fix_line(line)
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
