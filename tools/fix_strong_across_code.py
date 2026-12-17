# -*- coding: utf-8 -*-
"""把「加粗跨行内代码」改成 <strong> 包裹，绕过 markdown 配对限制。

处理形态：**A`code`B**  ->  <strong>A`code`B</strong>
"""
import re
import sys
import glob

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")
INLINE = re.compile(r"`[^`\n]+`")
IMAGE = re.compile(r"!\[[^\]]*\]\([^)]*\)")

# 加粗段：** ... ** ，内部允许行内代码，不允许再出现 * 或反引号以外的 **
BOLD_SPAN = re.compile(r"\*\*((?:[^*`]|`[^`\n]+`)+)\*\*")


def clean_line(line: str) -> str:
    # 图片先挖掉
    imgs = []

    def stash(m):
        imgs.append(m.group(0))
        return "\x00%d\x00" % (len(imgs) - 1)

    work = IMAGE.sub(stash, line)

    def repl(m):
        inner = m.group(1)
        if "`" not in inner:
            return m.group(0)          # 不含代码，交给 markdown 自己处理
        body = inner.strip()
        if not body:
            return m.group(0)
        if body.startswith("*") or body.endswith("*"):
            return m.group(0)
        if "*" in body.replace("`", ""):
            return m.group(0)
        # 首尾空白挪到标签外侧
        lead = inner[: len(inner) - len(inner.lstrip())]
        trail = inner[len(inner.rstrip()):]
        return lead + "<strong>" + inner.strip() + "</strong>" + trail

    out = BOLD_SPAN.sub(repl, work)
    if out == work:
        return line
    if imgs:
        out = re.sub(r"\x00(\d+)\x00", lambda m: imgs[int(m.group(1))], out)
    return out


def main():
    apply = "--apply" in sys.argv
    show = 0
    if "--show" in sys.argv:
        show = int(sys.argv[sys.argv.index("--show") + 1])

    total_files = 0
    total_lines = 0
    n = 0
    for f in sorted(glob.glob("docs/*.md")):
        lines = open(f, encoding="utf-8").read().split("\n")
        inb = False
        changed = False
        for i, L in enumerate(lines):
            if FENCE.match(L):
                inb = not inb
                continue
            if inb:
                continue
            if "**" not in L or "`" not in L:
                continue
            new = clean_line(L)
            if new != L:
                lines[i] = new
                changed = True
                total_lines += 1
                if show and n < show:
                    n += 1
                    print("[%s:%d]" % (f.replace("\\", "/").split("/")[-1], i + 1))
                    print("  OLD: " + L[:200])
                    print("  NEW: " + new[:200])
                    print()
        if changed:
            total_files += 1
            if apply:
                open(f, "w", encoding="utf-8").write("\n".join(lines))

    act = "已写入" if apply else "预演（未写盘）"
    print("%s: %d 个文件, %d 行" % (act, total_files, total_lines))


if __name__ == "__main__":
    main()
