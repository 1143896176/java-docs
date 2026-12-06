# -*- coding: utf-8 -*-
"""
修复 docs/*.md 中非代码区域的裸 Vue/HTML 标签，转义为 &lt;tag&gt;
避免 VitePress 把它们当 Vue SFC 模板解析。
只处理代码块(```...```)和行内代码(`...`)之外的内容。
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
DOCS_DIR = ROOT / "docs"

# 需要转义的标签（Vue 保留 + 易导致 SFC 解析失败）
VUE_TAGS = [
    "template", "script", "style", "Suspense", "Teleport", "Transition",
    "TransitionGroup", "KeepAlive", "slot", "router-link", "router-view",
    "component", "async-component",
]


def escape_inline_html(text: str) -> str:
    """转义所有 <xxx> 形式的尖括号内容（包括泛型、XML 标签、HTML 标签、CDATA、注释）
    以及代码块外的 < 比较运算符（如 O(1) < O(n)）
    """
    # 先处理 CDATA 和 HTML 注释 <![CDATA[...]]> 和 <!--...-->
    text = re.sub(r'<!\[CDATA\[', '&lt;![CDATA[', text)
    text = re.sub(r']]>', ']]&gt;', text)
    text = re.sub(r'<!--', '&lt;!--', text)
    text = re.sub(r'-->', '--&gt;', text)
    # 处理 XML 声明 <?xml ... ?> 和 PHP 风格 <?php ... ?> 等
    text = re.sub(r'<\?(\w+)', '&lt;?\\1', text)
    text = re.sub(r'\?>', '?&gt;', text)
    # 处理 <!DOCTYPE ...> 声明
    text = re.sub(r'<!DOCTYPE', '&lt;!DOCTYPE', text, flags=re.IGNORECASE)

    # 匹配 <word...> 或 </word...>，word 是字母/中文/下划线开头
    def repl_open(m):
        return "&lt;" + m.group(1) + m.group(2) + "&gt;"
    pattern = r'<(/?)([\w\u4e00-\u9fff]+[^<>]*?)>'
    text = re.sub(pattern, repl_open, text)

    # 处理裸 < 后跟字母但无 > 闭合的情况（如 "O(1) < O(n)" 里的 <）
    # 这类 < 不是标签开头，但 Vue 编译器会把 <O 当标签
    # 转义 < 后跟字母/数字/空格+字母的模式（比较运算符）
    text = re.sub(r'<(?=\s*[A-Za-z\d(])', '&lt;', text)

    return text


def process_md(text: str) -> str:
    lines = text.split("\n")
    out = []
    in_block = False
    for line in lines:
        if line.startswith("```"):
            in_block = not in_block
            out.append(line)
            continue
        if in_block:
            # 代码块内：转义会触发 Vue SFC 编译器报错的特殊序列
            # VitePress 在 markdown-it 渲染前就把整个 md 当 Vue SFC 解析，
            # 所以代码块内的 <tag> 也会被当 HTML 标签，必须转义
            # <?xml ... ?> 等 XML/PHP 处理指令
            line = re.sub(r'<\?(\w+)', '&lt;?\\1', line)
            line = line.replace('?>', '?&gt;')
            # <!DOCTYPE 声明
            line = re.sub(r'<!DOCTYPE', '&lt;!DOCTYPE', line, flags=re.IGNORECASE)
            # <!-- 注释 -->
            line = line.replace('<!--', '&lt;!--')
            line = line.replace('-->', '--&gt;')
            # <![CDATA[ ]]>
            line = line.replace('<![CDATA[', '&lt;![CDATA[')
            line = line.replace(']]>', ']]&gt;')
            # <word...> 形式的尖括号（Java 泛型 <String>、XML 标签 <mapper>、比较 < n 等）
            line = re.sub(r'<(/?)([\w\u4e00-\u9fff]+[^<>]*?)>', '&lt;\\1\\2&gt;', line)
            # 裸 < 后跟字母（如 O(1) < O(n)）
            line = re.sub(r'<(?=\s*[A-Za-z\d(])', '&lt;', line)
            out.append(line)
            continue
        # 代码块外：保护行内代码 `xxx`，其他部分转义
        parts = re.split(r"(`[^`]+`)", line)
        new_parts = []
        for i, p in enumerate(parts):
            if i % 2 == 1:  # 行内代码
                new_parts.append(p)
            else:
                p = escape_inline_html(p)
                # 转义 Vue 插值 {{ }} → HTML 实体（不用 \{\{ 因为 Vue 编译器不认反斜杠转义）
                p = p.replace("{{", "&#123;&#123;").replace("}}", "&#125;&#125;")
                new_parts.append(p)
        out.append("".join(new_parts))
    return "\n".join(out)


def main():
    files = sorted(DOCS_DIR.glob("*.md"))
    changed = 0
    for f in files:
        if f.name == "index.md":
            continue
        original = f.read_text(encoding="utf-8")
        fixed = process_md(original)
        if fixed != original:
            f.write_text(fixed, encoding="utf-8")
            changed += 1
            print(f"  ~ {f.name}")
    print(f"\n修复完成: {changed}/{len(files)} 个文件被改写")


if __name__ == "__main__":
    main()
