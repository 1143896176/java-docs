# -*- coding: utf-8 -*-
"""以 dist 渲染结果为判据，修复「** 未渲染成 <strong>」的行。

流程：
1. 读 dist/*.html，剥 pre/code/script，找出未被渲染的裸 **片段**。
2. 同时在源 md 里找同样文本的行，按骨架匹配回填。
3. 只把这些行的对应加粗段改成 <strong>。
"""
import sys, re, glob, html, os

sys.stdout.reconfigure(encoding="utf-8")

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")
INLINE = re.compile(r"`[^`\n]+`")
IMAGE = re.compile(r"!\[[^\]]*\]\([^)]*\)")
BOLD = re.compile(r"\*\*((?:[^*`\n]|`[^`\n]+`)+)\*\*")


def norm(s):
    return re.sub(r"[\s*]+", "", s)


def fail_in_page(html_text):
    """返回该页未渲染的 ** 片段（去空白后的骨架）。"""
    s = re.sub(r"<pre[\s\S]*?</pre>", "", html_text)
    s = re.sub(r"<code[\s\S]*?</code>", "", s)
    s = re.sub(r"<script[\s\S]*?</script>", "", s)
    s = html.unescape(s)
    out = []
    for m in re.finditer(r"\*\*((?:[^*<>]){1,200}?)\*\*", s):
        seg = m.group(0)
        if len(seg) > 240:
            continue
        out.append(norm(seg))
    return out


def clean_line(line, fails):
    if line.count("**") % 2 != 0:
        return line
    imgs = []
    work = IMAGE.sub(lambda m: (imgs.append(m.group(0)), "\x00%d\x00" % (len(imgs) - 1))[1], line)
    changed = [False]

    def repl(m):
        seg = m.group(0)
        if norm(seg) not in fails:
            return seg
        inner = m.group(1)
        body = inner.strip()
        if not body or body.startswith("*") or body.endswith("*"):
            return seg
        if "<strong>" in body or "</strong>" in body:
            return seg
        changed[0] = True
        lead = inner[: len(inner) - len(inner.lstrip(" "))]
        trail = inner[len(inner.rstrip(" ")):]
        return lead + "<strong>" + body + "</strong>" + trail

    out = BOLD.sub(repl, work)
    if not changed[0] or out == work:
        return line
    if imgs:
        out = re.sub(r"\x00(\d+)\x00", lambda m: imgs[int(m.group(1))], out)
    return out


def main():
    apply = "--apply" in sys.argv
    show = int(sys.argv[sys.argv.index("--show") + 1]) if "--show" in sys.argv else 0
    tf = tl = n = 0
    for md in sorted(glob.glob("docs/*.md")):
        base = os.path.basename(md)[:-3]
        hp = "docs/.vitepress/dist/%s.html" % base
        if not os.path.exists(hp):
            continue
        fails = set(fail_in_page(open(hp, encoding="utf-8").read()))
        if not fails:
            continue
        lines = open(md, encoding="utf-8").read().split("\n")
        inb = False
        ch = False
        for i, L in enumerate(lines):
            if FENCE.match(L):
                inb = not inb
                continue
            if inb or "**" not in L:
                continue
            new = clean_line(L, fails)
            if new != L:
                lines[i] = new
                ch = True
                tl += 1
                if show and n < show:
                    n += 1
                    print("[%s:%d]" % (base, i + 1))
                    print("  O: " + L[:190])
                    print("  N: " + new[:190])
                    print()
        if ch:
            tf += 1
            if apply:
                open(md, "w", encoding="utf-8").write("\n".join(lines))
    print("%s: %d 个文件, %d 行" % ("已写入" if apply else "预演（未写盘）", tf, tl))


if __name__ == "__main__":
    main()
