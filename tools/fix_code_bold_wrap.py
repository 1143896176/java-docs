# -*- coding: utf-8 -*-
"""处理「加粗 + 行内代码」被拆散的行，统一改成 <strong> + 干净的 `code`。

识别特征：一行里存在 `` `**X**` ``（代码内完整加粗）或 `` `**X`** `` 等交错形态。
策略：
  1. 剥掉所有行内代码内部的星号（得到干净 code）。
  2. 剩余文本里的 ** 两两配对，改成 <strong>...</strong>；
     若 ** 数为奇数，整行跳过（结构歧义）。
  3. 若结果中出现 **** 或反引号内仍有星号，回退。
"""
import sys, re, glob

sys.stdout.reconfigure(encoding="utf-8")

FENCE = re.compile(r"^\s{0,3}(`{3,}|~{3,})")
IMAGE = re.compile(r"!\[[^\]]*\]\([^)]*\)")
CODE = re.compile(r"`([^`\n]+)`")

SYMBOLIC = re.compile(r"^[\\*<>=~/.\-\s]+$")


def strip_code_stars(body):
    """剥掉代码内容「两端」的加粗星号，返回 (clean_body, had)。

    只有形如 **X** / **X / X** 且 X 为非空、非通配符内容时才剥。
    中间的星号（如 select * 、/a/** 、\\* ）一律不动。
    """
    if "*" not in body:
        return body, False
    lead = len(body) - len(body.lstrip("*"))
    trail = len(body) - len(body.rstrip("*"))
    if lead == 0 and trail == 0:
        return body, False          # 星号在中间，不动
    if lead + trail >= len(body):
        return body, False          # 全是星号，不动
    core = body[lead:len(body) - trail]
    if "*" in core:
        return body, False          # 中间还有星号，不动
    if not core.strip():
        return body, False
    # 星号与内容之间夹着空格（如 select * ）不是加粗
    if lead and body[lead - 1:lead] == " ":
        return body, False
    if trail and body[len(body) - trail - 1:len(body) - trail] == " ":
        return body, False
    if body[lead:lead + 1] == " " or body[len(body) - trail - 1:len(body) - trail] == " ":
        return body, False
    # 通配/路径/转义语义
    if core.startswith("/") or core.endswith("/"):
        return body, False
    if core.endswith("\\") or core.startswith("\\"):
        return body, False
    if SYMBOLIC.match(core):
        return body, False
    if "." in core and ("*" in body.replace(core, "") or "/" in core):
        return body, False
    return core, True


def clean_line(line):
    # 必须有「代码内含星号」才处理
    has = False
    for m in CODE.finditer(line):
        if "*" in m.group(1):
            has = True
            break
    if not has:
        return line

    imgs = []
    work = IMAGE.sub(lambda m: (imgs.append(m.group(0)), "\x00%d\x00" % (len(imgs) - 1))[1], line)

    # 第一步：剥代码内星号
    stripped = [False]

    def c_repl(m):
        body, had = strip_code_stars(m.group(1))
        if had:
            stripped[0] = True
        return "`" + body + "`"

    work2 = CODE.sub(c_repl, work)
    if not stripped[0]:
        return line

    # 第二步：** 配对成 <strong>
    if work2.count("**") % 2 != 0:
        return line

    out = []
    pos = 0
    open_tag = False
    for m in re.finditer(r"\*\*", work2):
        out.append(work2[pos:m.start()])
        out.append("<strong>" if not open_tag else "</strong>")
        open_tag = not open_tag
        pos = m.end()
    out.append(work2[pos:])
    if open_tag:
        return line
    cand = "".join(out)

    if "****" in cand:
        return line
    for m in CODE.finditer(cand):
        if "*" in m.group(1):
            return line
    # <strong> 内不能为空
    if re.search(r"<strong>\s*</strong>", cand):
        return line
    # <strong> 不能落进行内代码：逐个 code 段检查
    for m in CODE.finditer(cand):
        if "<strong>" in m.group(0) or "</strong>" in m.group(0):
            return line
    if imgs:
        cand = re.sub(r"\x00(\d+)\x00", lambda m: imgs[int(m.group(1))], cand)
    return cand


def main():
    apply = "--apply" in sys.argv
    show = int(sys.argv[sys.argv.index("--show") + 1]) if "--show" in sys.argv else 0
    tf = tl = n = 0
    for f in sorted(glob.glob("docs/*.md")):
        lines = open(f, encoding="utf-8").read().split("\n")
        inb = False
        ch = False
        for i, L in enumerate(lines):
            if FENCE.match(L):
                inb = not inb
                continue
            if inb or "**" not in L or "`" not in L:
                continue
            new = clean_line(L)
            if new != L:
                lines[i] = new
                ch = True
                tl += 1
                if show and n < show:
                    n += 1
                    print("[%s:%d]" % (f.replace("\\", "/").split("/")[-1], i + 1))
                    print("  O: " + L[:200])
                    print("  N: " + new[:200])
                    print()
        if ch:
            tf += 1
            if apply:
                open(f, "w", encoding="utf-8").write("\n".join(lines))
    print("%s: %d 个文件, %d 行" % ("已写入" if apply else "预演（未写盘）", tf, tl))


if __name__ == "__main__":
    main()
