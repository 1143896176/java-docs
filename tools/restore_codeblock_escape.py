# -*- coding: utf-8 -*-
"""
一次性修复：还原被旧版 fix_html_tags.py 误转义的代码块内容。

背景：旧版 fix_html_tags.py 会对代码块内的
    <?xml  ->  &lt;?xml
    ?>     ->  ?&gt;
    <!DOCTYPE -> &lt;!DOCTYPE
做转义，导致 VitePress 页面直接显示成实体的字面量（&lt;?xml ... ?&gt;），
且 ?> 的替换误伤了代码块内的 Java 泛型通配符 <?>。

本脚本仅处理代码块（``` ... ```）内的上述三类序列；代码块外的内容一律不动
（正文中的 <?&gt; 是 markdown-it 防止把 <?> 当 HTML 处理指令所需的，显示正确）。

操作幂等：还原后不再匹配这些模式，可重复执行。
"""
from pathlib import Path
import re

ROOT = Path(__file__).parent.parent
DOCS_DIR = ROOT / "docs"


def restore(text: str) -> str:
    out = []
    in_block = False
    for line in text.split("\n"):
        if line.startswith("```"):
            in_block = not in_block
            out.append(line)
            continue
        if in_block:
            line = re.sub(r"&lt;\?(\w+)", r"<?\1", line)
            line = line.replace("?&gt;", "?>")
            line = re.sub(r"&lt;!DOCTYPE", "<!DOCTYPE", line, flags=re.IGNORECASE)
        out.append(line)
    return "\n".join(out)


def main():
    changed = 0
    for f in sorted(DOCS_DIR.glob("*.md")):
        if f.name == "index.md":
            continue
        original = f.read_text(encoding="utf-8")
        fixed = restore(original)
        if fixed != original:
            f.write_text(fixed, encoding="utf-8")
            changed += 1
            print(f"  ~ {f.name}")
    print(f"\n还原完成: {changed}/{len(list(DOCS_DIR.glob('*.md')))} 个文件被改写")


if __name__ == "__main__":
    main()
