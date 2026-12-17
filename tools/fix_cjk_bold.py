# -*- coding: utf-8 -*-
r"""
修复「闭合星号前是中文标点 / 空格时加粗不渲染」的问题

问题
----
CommonMark 要求强调的闭合 ** 左侧满足 flanking 条件。语雀导出的写法如：

    **加载：**将 class 字节码文件加载到内存
    | **时间段** | **安排 ** |

闭合的 ** 前是中文标点或空格时，markdown-it 判定不成立，星号原样输出。

解法
----
不信「看起来像坏的就是坏的」，而是**拿真实渲染结果做判据**：
先在 dist/*.html 里找出确实没被渲染的裸 **...**，再回到 docs 源文件把
对应的那段换成 HTML 的 <strong>，彻底绕开 flanking 规则。

只替换确认失败的片段，不碰任何已正确渲染的加粗。

用法
----
    python tools/fix_cjk_bold.py            # 预演
    python tools/fix_cjk_bold.py --apply    # 写盘
前置条件：docs/.vitepress/dist 是当前源文件构建出来的产物。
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
INLINE_CODE = re.compile(r"(`+)[^`\n]*?\1")
# dist 里残留的裸加粗（未被渲染）
RAW_BOLD_HTML = re.compile(r"\*\*([^*<>]{1,80}?)\*\*")


def collect_failed(html_text: str) -> set[str]:
    """从渲染结果里收集「没被渲染成 <strong>」的加粗原文。"""
    body = re.sub(r"<pre[^>]*>.*?</pre>", "", html_text, flags=re.S)
    body = re.sub(r"<code[^>]*>.*?</code>", "", body, flags=re.S)
    out = set()
    for m in RAW_BOLD_HTML.finditer(body):
        inner = htmllib.unescape(m.group(1))
        if inner.strip():
            out.add(m.group(0))
    return out


def fix_line(line: str, failed: set[str]) -> str:
    holes = []

    def stash(m):
        holes.append(m.group(0))
        return f"\x00{len(holes) - 1}\x00"

    masked = INLINE_CODE.sub(stash, line)

    def repl(m):
        if m.group(0) in failed or htmllib.escape(m.group(0)) in failed:
            return f"<strong>{m.group(1)}</strong>"
        return m.group(0)

    out = INLINE_CODE.sub(lambda m: m.group(0), masked)
    out = RAW_BOLD_HTML.sub(repl, masked)

    for i, h in enumerate(holes):
        out = out.replace(f"\x00{i}\x00", h)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    if not DIST.exists():
        print(f"未找到构建产物 {DIST}，先跑 vitepress build docs", file=sys.stderr)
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
