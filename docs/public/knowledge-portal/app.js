(function () {
  "use strict";

  const DATA = window.KB_DATA || { domains: [], nodes: [], edges: [], reverseRefs: {} };
  const DIAGS = window.KB_DIAGRAMS || [];

  const domainMap = {};
  DATA.domains.forEach((d, i) => { d._idx = i; domainMap[d.id] = d; });
  const nodeMap = {};
  DATA.nodes.forEach(n => { nodeMap[n.id] = n; });

  // ---------- theme ----------
  const rootEl = document.documentElement;
  function setTheme(t) {
    rootEl.setAttribute("data-theme", t);
    document.getElementById("themeToggle").textContent = t === "dark" ? "☀️ 浅色" : "🌙 深色";
    try { localStorage.setItem("kb-theme", t); } catch (e) {}
  }
  try {
    const saved = localStorage.getItem("kb-theme");
    if (saved) setTheme(saved);
  } catch (e) {}
  document.getElementById("themeToggle").addEventListener("click", () => {
    setTheme(rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // ---------- markdown renderer ----------
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanTitle(t) { return String(t).replace(/`/g, ""); }

  function inlineMd(s) {
    // s is already HTML-escaped
    s = s.replace(/``([^`]+)``/g, (m, c) => `<code class="inline-code">${c}</code>`);
    s = s.replace(/`([^`]+)`/g, (m, c) => `<code class="inline-code">${c}</code>`);
    s = s.replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
    return s;
  }

  function renderMarkdown(md) {
    const codeBlocks = [];
    // extract fenced code blocks first
    let text = String(md).replace(/```(\w*)\n([\s\S]*?)```/g, (m, lang, code) => {
      codeBlocks.push(`<pre class="code-block"><code>${esc(code.replace(/\s+$/, ""))}</code></pre>`);
      return `\n\n@@CODEBLOCK_${codeBlocks.length - 1}@@\n\n`;
    });

    text = esc(text);
    const lines = text.split("\n");
    const out = [];
    let i = 0;
    let paraBuf = [];

    function flushPara() {
      if (paraBuf.length) {
        const joined = paraBuf.join("<br>");
        if (/^@@CODEBLOCK_\d+@@$/.test(paraBuf.join("").trim()) || paraBuf.every(l => /^@@CODEBLOCK_\d+@@$/.test(l.trim()))) {
          paraBuf.forEach(l => {
            const m = l.trim().match(/^@@CODEBLOCK_(\d+)@@$/);
            if (m) out.push(codeBlocks[+m[1]]);
          });
        } else {
          out.push(`<p>${inlineMd(joined)}</p>`);
        }
        paraBuf = [];
      }
    }

    while (i < lines.length) {
      const line = lines[i];
      const trim = line.trim();

      if (trim === "") { flushPara(); i++; continue; }

      // code placeholder alone
      if (/^@@CODEBLOCK_\d+@@$/.test(trim)) {
        flushPara();
        out.push(codeBlocks[+trim.match(/\d+/)[0]]);
        i++; continue;
      }

      // table
      if (trim.startsWith("|") && trim.endsWith("|")) {
        flushPara();
        const tblLines = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tblLines.push(lines[i].trim());
          i++;
        }
        if (tblLines.length >= 2) {
          const rows = tblLines.map(r => r.slice(1, -1).split("|").map(c => c.trim()));
          let html = '<table class="md-table">';
          rows.forEach((r, ri) => {
            if (ri === 1 && r.every(c => /^:?-{2,}:?$/.test(c))) return; // separator
            const tag = ri === 0 ? "th" : "td";
            html += "<tr>" + r.map(c => `<${tag}>${inlineMd(c)}</${tag}>`).join("") + "</tr>";
          });
          html += "</table>";
          out.push(html);
        }
        continue;
      }

      // headings
      const hm = trim.match(/^(#{2,4})\s+(.*)$/);
      if (hm) {
        flushPara();
        const tag = hm[1].length === 2 ? "h4" : "h4";
        out.push(`<h4>${inlineMd(hm[2])}</h4>`);
        i++; continue;
      }

      // lists (group contiguous list lines)
      if (/^(\s*)([-*]|\d+\.)\s+/.test(line)) {
        flushPara();
        const items = [];
        while (i < lines.length && lines[i].trim() !== "" && (/^(\s*)([-*]|\d+\.)\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
          // continuation line that is not a new list item
          if (!/^(\s*)([-*]|\d+\.)\s+/.test(lines[i]) && items.length) {
            items[items.length - 1].text += "<br>" + inlineMd(lines[i].trim());
            i++; continue;
          }
          const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
          items.push({ indent: m[1].length, ordered: m[2].endsWith("."), text: inlineMd(m[3]) });
          i++;
        }
        // render simple two-level list
        let html = "";
        let stack = [];
        items.forEach(it => {
          const depth = Math.min(2, Math.floor(it.indent / 2));
          const tag = it.ordered ? "ol" : "ul";
          if (stack.length === 0) { html += `<${tag}>`; stack.push(tag); }
          else if (depth > stack.length - 1) { html += `<${tag}>`; stack.push(tag); }
          else {
            html += "</li>";
            while (stack.length > depth + 1) { const t = stack.pop(); html += `</${t}>`; }
          }
          html += `<li>${it.text}`;
        });
        while (stack.length) { const t = stack.pop(); html += `</li></${t}>`; }
        // close last dangling li if inner ul closed it earlier handled imperfectly; fix simple case:
        html = html.replace(/<\/ul><\/li><\/ul>$/g, "</ul></ul>").replace(/<\/ol><\/li><\/ol>$/g, "</ol></ol>");
        out.push(html);
        continue;
      }

      paraBuf.push(line);
      i++;
    }
    flushPara();
    return out.join("\n");
  }

  // intercept markdown internal links inside rendered detail
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.includes(".md#")) {
      const parts = href.split("#");
      const slug = parts[1];
      if (nodeMap[slug]) {
        e.preventDefault();
        jumpToNode(slug);
      }
    }
  });

  // ---------- shared detail renderer ----------
  function getRelated(node) {
    const seen = new Set();
    const list = [];
    (node.refs || []).forEach(id => {
      if (nodeMap[id] && !seen.has(id)) { seen.add(id); list.push({ id, kind: "关联" }); }
    });
    const rev = (DATA.reverseRefs && DATA.reverseRefs[node.id]) || [];
    rev.forEach(id => {
      if (nodeMap[id] && !seen.has(id)) { seen.add(id); list.push({ id, kind: "反向引用" }); }
    });
    return list;
  }

  function buildDetailHTML(n) {
    const dom = domainMap[n.domain];
    const rels = getRelated(n);
    const isDark = rootEl.getAttribute("data-theme") === "dark";
    const mdFileUrl = `/knowledge/${dom.file.replace(/\.md$/, '')}#${n.id}`;
    const relHtml = rels.map(r => {
      const rn = nodeMap[r.id];
      const rd = domainMap[rn.domain];
      return `<button class="ref-chip" data-jump-node="${rn.id}" style="border-left:3px solid ${rd.color}">
        <span style="color:${rd.color};font-size:10.5px;font-weight:700">${rd.code}·${esc(r.kind)}</span><br>${esc(cleanTitle(rn.title))}
      </button>`;
    }).join("");

    return `
      <div class="node-meta">
        <span class="pill-tag" style="background:${dom.color}1a;color:${dom.color};border-color:${dom.color}">${dom.code} · ${esc(dom.title)}</span>
        <span class="pill-tag">难度：${esc(n.level)}</span>
        ${(n.tags || []).map(t => `<span class="pill-tag">${esc(t)}</span>`).join("")}
      </div>
      <h2 class="detail-title">${inlineMd(esc(n.title))}</h2>
      <div class="source-box">📂 本方案落地位置：${esc(n.source)}</div>
      <div class="summary-box" style="border-left-color:${dom.color}"><b>一句话定义：</b>${inlineMd(esc(n.summary))}</div>
      <div class="detail-actions">
        <button class="btn primary" data-focus-graph="${n.id}">🕸️ 在知识网中定位</button>
        <a class="btn" style="text-decoration:none;display:inline-block" href="${mdFileUrl}" target="_blank">📄 在 Markdown 中打开 ↗</a>
      </div>
      <div class="md-sec sec-principle"><h3>📘 1. 核心原理与机制详解</h3><div class="md-body">${renderMarkdown(n.principle)}</div></div>
      <div class="md-sec sec-practice"><h3>🧩 2. 在本方案（compose / deploy）中的具体落地</h3><div class="md-body">${renderMarkdown(n.practice)}</div></div>
      <div class="md-sec sec-pitfalls"><h3>⚠️ 3. 常见误区、故障陷阱与排障要点</h3><div class="md-body">${renderMarkdown(n.pitfalls)}</div></div>
      <div class="md-sec sec-extension"><h3>🚀 4. 知识扩展与进阶演进</h3><div class="md-body">${renderMarkdown(n.extension)}</div></div>
      <div class="md-sec">
        <h3 style="background:var(--bg-soft);color:var(--text)">🕸️ 5. 知识网关联节点（共 ${rels.length} 个，点击跳转）</h3>
        <div class="ref-chips">${relHtml}</div>
      </div>
    `;
  }

  document.addEventListener("click", (e) => {
    const jumpBtn = e.target.closest("[data-jump-node]");
    if (jumpBtn) {
      const id = jumpBtn.getAttribute("data-jump-node");
      const modalOpen = document.getElementById("modalMask").classList.contains("show");
      if (modalOpen) {
        document.getElementById("modalContent").innerHTML = buildDetailHTML(nodeMap[id]);
        document.querySelector(".modal-box").scrollTop = 0;
      } else {
        selectNode(id, true);
      }
      return;
    }
    const focusBtn = e.target.closest("[data-focus-graph]");
    if (focusBtn) {
      closeModal();
      jumpToNode(focusBtn.getAttribute("data-focus-graph"));
      return;
    }
    const refJump = e.target.closest(".ref-jump");
    if (refJump) {
      jumpToNode(refJump.getAttribute("data-node"));
    }
  });

  // ---------- tabs ----------
  let currentTab = "graph";
  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll("main > .view").forEach(v => v.classList.toggle("active", v.id === "view-" + tab));
    if (tab === "graph") requestAnimationFrame(() => { resizeCanvas(); });
    if (tab === "diagrams") fitDiagram();
  }
  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.tab)));

  function jumpToNode(id) {
    if (!nodeMap[id]) return;
    activeDomains = new Set(DATA.domains.map(d => d.id));
    renderDomainFilterChips();
    document.getElementById("levelFilter").value = "";
    levelFilter = "";
    switchTab("graph");
    selectNode(id, true);
  }

  // ---------- stats ----------
  document.getElementById("statDomains").textContent = DATA.domains.length;
  document.getElementById("statNodes").textContent = DATA.nodes.length;
  document.getElementById("statEdges").textContent = DATA.edges.length;

  // ---------- Knowledge Graph Engine ----------
  const canvas = document.getElementById("graphCanvas");
  const ctx = canvas.getContext("2d");
  const canvasWrap = document.getElementById("canvasWrap");
  let cw = 800, ch = 600, dpr = window.devicePixelRatio || 1;

  const nodes = DATA.nodes.map(n => Object.assign({}, n));
  const gNodeMap = {};
  nodes.forEach(n => { gNodeMap[n.id] = n; });
  const edges = DATA.edges.map(([a, b]) => ({ s: gNodeMap[a], t: gNodeMap[b] })).filter(e => e.s && e.t);
  nodes.forEach(n => { n.deg = 0; n.adj = new Set(); });
  edges.forEach(e => { e.s.deg++; e.t.deg++; e.s.adj.add(e.t.id); e.t.adj.add(e.s.id); });

  // domain anchors (2 rows x 5 cols grid for cluster layout, angle kept for radial)
  const domainAnchors = {};
  DATA.domains.forEach((d, i) => {
    const angle = (i / DATA.domains.length) * Math.PI * 2 - Math.PI / 2;
    const col = i % 5, row = Math.floor(i / 5);
    domainAnchors[d.id] = { x: (col - 2) * 440, y: (row - 0.5) * 400, angle };
  });

  // initial positions around domain anchors
  nodes.forEach((n, idx) => {
    const a = domainAnchors[n.domain];
    const ringAngle = (n._localIdx || (n._localIdx = nodes.slice(0, idx).filter(x => x.domain === n.domain).length)) * 1.1;
    n.x = a.x + Math.cos(ringAngle) * 90 + (Math.random() - 0.5) * 10;
    n.y = a.y + Math.sin(ringAngle) * 90 + (Math.random() - 0.5) * 10;
    n.vx = 0; n.vy = 0;
  });

  let layoutMode = "cluster";
  let activeDomains = new Set(DATA.domains.map(d => d.id));
  let levelFilter = "";
  let showLabels = true;
  let selectedId = null;
  let hoverId = null;
  let searchQuery = "";
  let panX = 0, panY = 0, scale = 1.05;
  let simAlpha = 1;

  function isNodeVisible(n) {
    if (!activeDomains.has(n.domain)) return false;
    if (levelFilter && n.level !== levelFilter) return false;
    return true;
  }

  function nodeMatchesSearch(n) {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q) ||
      (n.tags || []).join(" ").toLowerCase().includes(q) ||
      (n.principle + " " + n.practice + " " + n.pitfalls + " " + n.extension).toLowerCase().includes(q)
    );
  }

  function domainCenter(did) {
    const a = domainAnchors[did];
    if (layoutMode === "radial") {
      return { x: Math.cos(a.angle) * 660, y: Math.sin(a.angle) * 540 };
    }
    return { x: a.x, y: a.y };
  }

  function runPhysics(iterations, alphaStart, keepFixed) {
    const vis = nodes.filter(isNodeVisible);
    let alpha = alphaStart;
    for (let step = 0; step < iterations; step++) {
      // repulsion O(n^2)
      for (let i = 0; i < vis.length; i++) {
        const a = vis[i];
        for (let j = i + 1; j < vis.length; j++) {
          const b = vis[j];
          let dx = a.x - b.x, dy = a.y - b.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) { dx = (Math.random() - 0.5) * 2; dy = (Math.random() - 0.5) * 2; d2 = dx * dx + dy * dy + 1; }
          const sameDom = a.domain === b.domain;
          const k = sameDom ? 75 : 135;
          const d = Math.sqrt(d2);
          let f = (k * k) / d2 * alpha * 0.55;
          if (d < 46) f += (46 - d) * 0.08;
          const fx = (dx / d) * f, fy = (dy / d) * f;
          a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
        }
      }
      // springs
      for (const e of edges) {
        const a = e.s, b = e.t;
        if (!a._vis || !b._vis) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const rest = a.domain === b.domain ? 68 : 150;
        const f = (d - rest) * (a.domain === b.domain ? 0.03 : 0.009) * alpha;
        const fx = (dx / d) * f, fy = (dy / d) * f;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
      // anchors
      for (const n of vis) {
        let gx, gy, strength;
        if (layoutMode === "radial") {
          const c = domainCenter(n.domain);
          gx = c.x; gy = c.y; strength = 0.035;
          // orbit around domain center radius 130
          const dx = n.x - gx, dy = n.y - gy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          const rf = (d - 130) * 0.05;
          n.vx -= (dx / d) * rf; n.vy -= (dy / d) * rf;
        } else if (layoutMode === "cluster") {
          const c = domainCenter(n.domain);
          gx = c.x; gy = c.y; strength = 0.05;
        } else {
          gx = 0; gy = 0; strength = 0.008;
        }
        n.vx += (gx - n.x) * strength * alpha;
        n.vy += (gy - n.y) * strength * alpha;
      }
      for (const n of vis) {
        if (n === dragNode) { n.vx = 0; n.vy = 0; continue; }
        n.vx *= 0.72; n.vy *= 0.72;
        n.x += n.vx; n.y += n.vy;
      }
      alpha *= 0.985;
    }
  }

  function reheatLayout() {
    nodes.forEach(n => { n._vis = isNodeVisible(n); });
    runPhysics(240, 1.0);
    if (layoutMode === "radial") arrangeRadialExact();
  }

  function arrangeRadialExact() {
    // deterministic neat circle per domain around domain anchor
    DATA.domains.forEach(d => {
      const members = nodes.filter(n => n.domain === d.id && isNodeVisible(n));
      const c = domainCenter(d.id);
      members.forEach((n, i) => {
        const ang = (i / members.length) * Math.PI * 2;
        const r = 112;
        n.x = c.x + Math.cos(ang) * r;
        n.y = c.y + Math.sin(ang) * r;
        n.vx = 0; n.vy = 0;
      });
    });
  }

  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    cw = rect.width; ch = rect.height;
    dpr = window.devicePixelRatio || 1;
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    draw();
  }

  function screenPos(n) {
    return { x: n.x * scale + panX, y: n.y * scale + panY };
  }

  function draw() {
    if (currentTab !== "graph") return;
    nodes.forEach(n => { n._vis = isNodeVisible(n); });
    const isDark = rootEl.getAttribute("data-theme") === "dark";
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cw, ch);

    ctx.translate(panX, panY);
    ctx.scale(scale, scale);

    // domain soft backgrounds & labels in cluster/radial mode
    if (layoutMode === "cluster" || layoutMode === "radial") {
      DATA.domains.forEach(d => {
        if (!activeDomains.has(d.id)) return;
        const members = nodes.filter(n => n.domain === d.id && n._vis);
        if (!members.length) return;
        const c = domainCenter(d.id);
        ctx.beginPath();
        ctx.arc(c.x, c.y, layoutMode === "radial" ? 170 : 158, 0, Math.PI * 2);
        ctx.fillStyle = d.color + (isDark ? "12" : "0d");
        ctx.fill();
      });
    }

    const focusId = hoverId || selectedId;
    const focusAdj = focusId && gNodeMap[focusId] ? gNodeMap[focusId].adj : null;

    // edges
    for (const e of edges) {
      if (!e.s._vis || !e.t._vis) continue;
      let stroke, width = 1.15, alpha = isDark ? 0.24 : 0.2;
      const linked = focusAdj && (e.s.id === focusId || e.t.id === focusId);
      if (linked) {
        stroke = domainMap[e.s.domain].color;
        width = 2.1; alpha = 0.85;
      } else if (focusId) {
        stroke = isDark ? "#64748b" : "#94a3b8"; alpha = 0.05; width = 1;
      } else {
        stroke = e.s.domain === e.t.domain ? domainMap[e.s.domain].color : (isDark ? "#64748b" : "#94a3b8");
        alpha = e.s.domain === e.t.domain ? (isDark ? 0.22 : 0.16) : (isDark ? 0.16 : 0.11);
      }
      // search dim
      if (searchQuery && (!nodeMatchesSearch(e.s) || !nodeMatchesSearch(e.t)) && !linked) alpha = Math.min(alpha, 0.04);

      ctx.beginPath();
      ctx.moveTo(e.s.x, e.s.y);
      ctx.lineTo(e.t.x, e.t.y);
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width / Math.max(0.8, Math.sqrt(scale));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // nodes (circles)
    const labelCands = [];
    for (const n of nodes) {
      if (!n._vis) continue;
      const dom = domainMap[n.domain];
      let alpha = 1;
      if (searchQuery && !nodeMatchesSearch(n)) alpha = 0.2;
      if (focusId && n.id !== focusId && !focusAdj.has(n.id)) alpha = Math.min(alpha, 0.28);
      const r = 10 + Math.min(n.deg, 12) * 0.38;
      const isSel = n.id === selectedId, isHov = n.id === hoverId;

      ctx.globalAlpha = alpha;
      if (isSel || isHov) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 8, 0, Math.PI * 2);
        ctx.fillStyle = dom.color + "33";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = dom.color;
      ctx.fill();
      ctx.lineWidth = isSel ? 3 : 2;
      ctx.strokeStyle = isDark ? "#0f172a" : "#ffffff";
      ctx.stroke();
      labelCands.push({ n, r, alpha, isSel, isHov });
    }
    ctx.restore();

    // labels in screen space with collision avoidance (zero label-on-label overlap)
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const occupied = [];
    const hit = (a, b) => !(a.x2 + 4 < b.x1 || b.x2 + 4 < a.x1 || a.y2 + 2 < b.y1 || b.y2 + 2 < a.y1);

    // domain header badges first
    if (layoutMode === "cluster" || layoutMode === "radial") {
      ctx.font = "bold 12.5px system-ui, 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "center";
      for (const d of DATA.domains) {
        if (!activeDomains.has(d.id)) continue;
        const members = nodes.filter(n => n.domain === d.id && n._vis);
        if (!members.length) continue;
        const c = domainCenter(d.id);
        const sx = c.x * scale + panX, sy = (c.y - (layoutMode === "radial" ? 152 : 138)) * scale + panY;
        const txt = `${d.code} · ${d.title.split(" ")[0]}`;
        const w = ctx.measureText(txt).width + 16, h = 22;
        const rect = { x1: sx - w/2, y1: sy - h + 4, x2: sx + w/2, y2: sy + 4 };
        occupied.push(rect);
        ctx.beginPath();
        ctx.roundRect(rect.x1, rect.y1, w, h, 10);
        ctx.fillStyle = isDark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.88)";
        ctx.fill();
        ctx.strokeStyle = d.color + "55"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = d.color;
        ctx.fillText(txt, sx, sy - 1);
      }
    }

    labelCands.sort((a, b) => {
      const pa = (a.isSel || a.isHov) ? 0 : (searchQuery && nodeMatchesSearch(a.n) ? 1 : 2);
      const pb = (b.isSel || b.isHov) ? 0 : (searchQuery && nodeMatchesSearch(b.n) ? 1 : 2);
      return pa - pb || b.n.deg - a.n.deg;
    });
    for (const it of labelCands) {
      const want = showLabels || scale > 1.3 || it.isSel || it.isHov || (searchQuery && nodeMatchesSearch(it.n));
      if (!want) continue;
      const { n, r, alpha, isSel, isHov } = it;
      let label = cleanTitle(n.title);
      if (label.length > 14) label = label.slice(0, 13) + "…";
      ctx.font = (isSel || isHov ? "bold " : "") + "11px system-ui, 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "center";
      const sx = n.x * scale + panX, sy = n.y * scale + panY;
      const w = ctx.measureText(label).width + 10, h = 18;
      const tryYs = [sy + r * scale + 15, sy - r * scale - 6, sy + r * scale + 33];
      let chosen = null;
      for (const ty of tryYs) {
        const rect = { x1: sx - w/2, y1: ty - 13, x2: sx + w/2, y2: ty + 5 };
        if (!occupied.some(o => hit(rect, o))) { chosen = { ty, rect }; break; }
      }
      if (!chosen) {
        if (!(isSel || isHov)) continue;
        chosen = { ty: tryYs[0], rect: { x1: sx - w/2, y1: tryYs[0] - 13, x2: sx + w/2, y2: tryYs[0] + 5 } };
      }
      occupied.push(chosen.rect);
      ctx.globalAlpha = Math.max(alpha, isSel || isHov ? 1 : 0.45);
      ctx.beginPath();
      ctx.roundRect(chosen.rect.x1, chosen.rect.y1, w, h, 5);
      ctx.fillStyle = isDark ? "rgba(15,23,42,0.86)" : "rgba(255,255,255,0.9)";
      ctx.fill();
      ctx.fillStyle = isDark ? "#e2e8f0" : "#1e293b";
      ctx.fillText(label, sx, chosen.ty + 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // continuous gentle tick when needed
  let rafId = null;
  function animate() {
    if (simAlpha > 0.02 && currentTab === "graph") {
      runPhysics(1, simAlpha);
      simAlpha *= 0.96;
      draw();
    }
    rafId = requestAnimationFrame(animate);
  }

  // interactions
  let dragNode = null, panning = false, downX = 0, downY = 0, lastX = 0, lastY = 0, moved = false;
  function findNodeAt(mx, my) {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      if (!n._vis) continue;
      const dx = n.x - mx, dy = n.y - my;
      const r = 14 + Math.min(n.deg, 12) * 0.38;
      if (dx * dx + dy * dy <= r * r) return n;
    }
    return null;
  }

  canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const wx = (sx - panX) / scale, wy = (sy - panY) / scale;
    downX = lastX = e.clientX; downY = lastY = e.clientY; moved = false;
    const n = findNodeAt(wx, wy);
    if (n) { dragNode = n; }
    else { panning = true; }
  });

  window.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (dragNode) {
      moved = true;
      const wx = (e.clientX - rect.left - panX) / scale, wy = (e.clientY - rect.top - panY) / scale;
      dragNode.x = wx; dragNode.y = wy; dragNode.vx = 0; dragNode.vy = 0;
      draw();
      return;
    }
    if (panning) {
      moved = moved || Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 4;
      panX += e.clientX - lastX; panY += e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      draw();
      return;
    }
    if (!inside || currentTab !== "graph") {
      if (hoverId) { hoverId = null; draw(); }
      document.getElementById("graphTooltip").style.display = "none";
      return;
    }
    const wx = (e.clientX - rect.left - panX) / scale, wy = (e.clientY - rect.top - panY) / scale;
    const n = findNodeAt(wx, wy);
    const prevHover = hoverId;
    hoverId = n ? n.id : null;
    if (hoverId !== prevHover) draw();
    const tip = document.getElementById("graphTooltip");
    if (n) {
      tip.querySelector("h4").textContent = `${domainMap[n.domain].code} · ${cleanTitle(n.title)}`;
      tip.querySelector("p").textContent = n.summary;
      tip.style.display = "block";
      tip.style.left = Math.min(window.innerWidth - 360, e.clientX + 16) + "px";
      tip.style.top = Math.min(window.innerHeight - 140, e.clientY + 14) + "px";
      canvas.style.cursor = "pointer";
    } else {
      tip.style.display = "none";
      canvas.style.cursor = "grab";
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (dragNode && !moved) {
      selectNode(dragNode.id, false);
    }
    dragNode = null; panning = false;
  });

  canvas.addEventListener("dblclick", () => resetView());
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const oldScale = scale;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    scale = Math.max(0.25, Math.min(3.5, scale * factor));
    panX = mx - (mx - panX) * (scale / oldScale);
    panY = my - (my - panY) * (scale / oldScale);
    draw();
  }, { passive: false });

  function resetView() {
    const vis = nodes.filter(n => isNodeVisible(n));
    if (!vis.length || cw < 20 || ch < 20) { draw(); return; }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of vis) {
      minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
    }
    // include domain label headroom above and label rows below
    minY -= (layoutMode === "cluster" || layoutMode === "radial") ? 185 : 60;
    maxY += 55;
    minX -= 115; maxX += 115;
    const bw = Math.max(200, maxX - minX), bh = Math.max(200, maxY - minY);
    scale = Math.max(0.25, Math.min(1.45, Math.min(cw / bw, ch / bh) * 0.96));
    panX = cw / 2 - ((minX + maxX) / 2) * scale;
    panY = ch / 2 - ((minY + maxY) / 2) * scale;
    draw();
  }

  function selectNode(id, centerOnNode) {
    const n = gNodeMap[id];
    if (!n) return;
    selectedId = id;
    if (!isNodeVisible(n)) {
      activeDomains.add(n.domain);
      levelFilter = "";
      document.getElementById("levelFilter").value = "";
      renderDomainFilterChips();
      reheatLayout();
    }
    const panel = document.getElementById("detailPanel");
    panel.classList.remove("empty");
    panel.innerHTML = `<button class="btn detail-close" id="closeDetailBtn">收起</button>` + buildDetailHTML(n);
    panel.scrollTop = 0;
    document.getElementById("closeDetailBtn").addEventListener("click", () => {
      selectedId = null;
      panel.classList.add("empty");
      panel.innerHTML = `<div>👆 点击知识网络中的节点查看详解</div>`;
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      draw();
    });
    if (centerOnNode) {
      // smoothly center node (if node far off screen or explicit jump)
      panX = cw / 2 - n.x * scale;
      panY = ch / 2 - n.y * scale;
    }
    try { history.replaceState(null, "", "#node=" + id); } catch (e) {}
    draw();
  }

  window.addEventListener("resize", resizeCanvas);

  // toolbar bindings
  document.querySelectorAll("#layoutModeGroup .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      layoutMode = chip.dataset.layout;
      document.querySelectorAll("#layoutModeGroup .chip").forEach(c => c.classList.toggle("active", c === chip));
      if (layoutMode === "radial") arrangeRadialExact();
      else reheatLayout();
      resetView();
    });
  });
  document.getElementById("levelFilter").addEventListener("change", (e) => {
    levelFilter = e.target.value;
    reheatLayout(); draw();
  });
  document.getElementById("toggleLabels").addEventListener("click", () => {
    showLabels = !showLabels; draw();
  });
  document.getElementById("resetGraph").addEventListener("click", resetView);

  function renderDomainFilterChips() {
    const wrap = document.getElementById("domainFilterGroup");
    wrap.innerHTML = "";
    const allChip = document.createElement("span");
    allChip.className = "chip";
    allChip.textContent = "全部";
    allChip.style.setProperty("--chip-c", "#0f172a");
    allChip.classList.toggle("active", activeDomains.size === DATA.domains.length);
    allChip.onclick = () => {
      activeDomains = new Set(DATA.domains.map(d => d.id));
      renderDomainFilterChips(); reheatLayout(); draw();
    };
    wrap.appendChild(allChip);
    DATA.domains.forEach(d => {
      const c = document.createElement("span");
      c.className = "chip" + (activeDomains.has(d.id) ? " active" : "");
      c.style.setProperty("--chip-c", d.color);
      const shortMap = { D1: "Compose 编排", D2: "MySQL MGR", D3: "读写分离", D4: "HA 控制回路", D5: "Redis 哨兵", D6: "Mongo 副本集", D7: "MinIO 纠删码", D8: "接入网关", D9: "可观测性", D10: "安全容灾" };
      c.textContent = `${d.code} ${shortMap[d.code] || d.title.slice(0, 6)}`;
      c.title = d.title;
      c.onclick = () => {
        if (activeDomains.has(d.id)) {
          if (activeDomains.size === 1) { activeDomains = new Set(DATA.domains.map(x => x.id)); }
          else activeDomains.delete(d.id);
        } else {
          activeDomains.add(d.id);
        }
        renderDomainFilterChips(); reheatLayout(); draw();
      };
      wrap.appendChild(c);
    });
  }

  function renderLegend() {
    const el = document.getElementById("graphLegend");
    el.innerHTML = DATA.domains.map(d =>
      `<div class="legend-item"><span class="badge-dot" style="background:${d.color}"></span>${d.code} ${esc(d.title.split(" ")[0])}</div>`
    ).join("");
  }

  // ---------- global search ----------
  const searchInput = document.getElementById("globalSearch");
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim();
    if (currentTab === "graph") {
      draw();
    } else if (currentTab === "tree") {
      renderTree();
    } else {
      renderTree();
      switchTab("tree");
    }
  });

  // ---------- Diagrams ----------
  let curDiag = 0, diagZoom = 1;
  const diagListEl = document.getElementById("diagList");
  DIAGS.forEach((d, idx) => {
    const div = document.createElement("div");
    div.className = "diag-item" + (idx === 0 ? " active" : "");
    div.innerHTML = `<strong>${idx + 1}. ${esc(d.title)}</strong><span>${esc(d.subtitle.slice(0, 52))}…</span>`;
    div.onclick = () => {
      curDiag = idx;
      document.querySelectorAll(".diag-item").forEach((el, i) => el.classList.toggle("active", i === idx));
      renderDiagContent();
      fitDiagram();
    };
    diagListEl.appendChild(div);
  });

  function renderDiagContent() {
    const d = DIAGS[curDiag];
    if (!d) return;
    document.getElementById("diagTitle").textContent = `${curDiag + 1}. ${d.title}`;
    document.getElementById("diagStage").innerHTML = d.svg;
    document.getElementById("diagDesc").textContent = "说明：" + d.subtitle;
    const rel = document.getElementById("diagRelated");
    rel.innerHTML = `<div style="font-size:12.5px;font-weight:700;color:var(--text-2);margin-bottom:8px">关联知识节点（点击跳转到知识网查看详解）：</div><div class="ref-chips">` +
      (d.related || []).map(id => {
        const n = nodeMap[id];
        if (!n) return "";
        const dom = domainMap[n.domain];
        return `<button class="ref-chip" data-jump-node="${n.id}" style="border-left:3px solid ${dom.color}"><b style="color:${dom.color}">${dom.code}</b> ${esc(cleanTitle(n.title))}</button>`;
      }).join("") + "</div>";
  }

  function applyDiagZoom() {
    document.getElementById("diagStage").style.transform = `scale(${diagZoom})`;
    // adjust wrapper flow size so scrollbars match scale
    const stage = document.getElementById("diagStage");
    const svg = stage.querySelector("svg");
    if (svg) {
      const vb = svg.viewBox.baseVal;
      const w = stage.parentElement.clientWidth - 34;
      svg.style.width = w + "px";
      svg.style.height = (w * (vb.height / vb.width)) + "px";
    }
    stage.style.width = (100 / diagZoom) + "%";
    document.getElementById("diagZoomVal").textContent = Math.round(diagZoom * 100) + "%";
  }

  function fitDiagram() {
    if (currentTab !== "diagrams") return;
    diagZoom = 1;
    const content = document.getElementById("diagContent");
    const svg = document.querySelector("#diagStage svg");
    if (!svg) return;
    const vb = svg.viewBox.baseVal;
    const w = Math.max(200, content.clientWidth - 36);
    svg.style.width = w + "px";
    svg.style.height = (w * (vb.height / vb.width)) + "px";
    document.getElementById("diagStage").style.width = w + "px";
    document.getElementById("diagStage").style.transform = "scale(1)";
    document.getElementById("diagZoomVal").textContent = "100%";
  }

  document.getElementById("diagZoomIn").onclick = () => {
    diagZoom = Math.min(2.5, diagZoom * 1.2); fitDiagramScaleOnly();
  };
  document.getElementById("diagZoomOut").onclick = () => {
    diagZoom = Math.max(0.4, diagZoom / 1.2); fitDiagramScaleOnly();
  };
  function fitDiagramScaleOnly() {
    const svg = document.querySelector("#diagStage svg");
    if (!svg) return;
    const vb = svg.viewBox.baseVal;
    const content = document.getElementById("diagContent");
    const baseW = Math.max(200, content.clientWidth - 36);
    svg.style.width = (baseW * diagZoom) + "px";
    svg.style.height = (baseW * diagZoom * (vb.height / vb.width)) + "px";
    document.getElementById("diagStage").style.transform = "scale(1)";
    document.getElementById("diagStage").style.width = (baseW * diagZoom) + "px";
    document.getElementById("diagZoomVal").textContent = Math.round(diagZoom * 100) + "%";
  }
  document.getElementById("diagFit").onclick = fitDiagram;
  document.getElementById("diagDownload").onclick = () => {
    const svg = document.querySelector("#diagStage svg");
    if (!svg) return;
    const clone = svg.cloneNode(true);
    clone.removeAttribute("style");
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + clone.outerHTML], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `美年知识网-结构图-${curDiag + 1}.svg`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  // ---------- Tree & Search ----------
  let treeDomain = "";
  function renderTreeSidebar() {
    const el = document.getElementById("treeDomainList");
    let html = `<div class="tree-item ${treeDomain === "" ? "active" : ""}" data-td=""><strong>全部知识域</strong><span>共 ${DATA.nodes.length} 个节点</span></div>`;
    DATA.domains.forEach(d => {
      const cnt = DATA.nodes.filter(n => n.domain === d.id).length;
      html += `<div class="tree-item ${treeDomain === d.id ? "active" : ""}" data-td="${d.id}" style="border-left:3px solid ${treeDomain === d.id ? d.color : "transparent"}"><strong style="color:${treeDomain === d.id ? d.color : "var(--text)"}">${d.code} ${esc(d.title)}</strong><span>${cnt} 个节点 · ${esc(d.keywords.split("、")[0])}</span></div>`;
    });
    el.innerHTML = html;
    el.querySelectorAll(".tree-item").forEach(item => {
      item.onclick = () => { treeDomain = item.dataset.td; renderTreeSidebar(); renderTree(); };
    });
  }

  function renderTree() {
    const main = document.getElementById("treeMain");
    let html = "";
    if (searchQuery) {
      const matched = DATA.nodes.filter(n => (!treeDomain || n.domain === treeDomain) && nodeMatchesSearch(n));
      html += `<div style="font-size:13.5px;color:var(--text-2);margin-bottom:14px">搜索关键词 <b style="color:var(--accent)">"${esc(searchQuery)}"</b> 命中 <b>${matched.length}</b> 个节点（点击任意卡片阅读完整详解）：</div>`;
      html += `<div class="card-grid">` + matched.map(n => cardHTML(n)).join("") + `</div>`;
      if (!matched.length) html += `<div class="empty-msg">没有找到匹配的知识点，试试更短的关键词（如 GTID、探活、密钥、ZooKeeper）。</div>`;
      main.innerHTML = html;
      bindCards(main);
      return;
    }

    const domsToShow = treeDomain ? DATA.domains.filter(d => d.id === treeDomain) : DATA.domains;
    domsToShow.forEach(d => {
      const list = DATA.nodes.filter(n => n.domain === d.id);
      html += `<div class="tree-group-title" style="color:${d.color}"><span class="badge-dot" style="background:${d.color}"></span>${d.code} · ${esc(d.title)}（${list.length}）</div>`;
      html += `<p style="color:var(--text-3);font-size:12.5px;margin:-6px 0 12px">${esc(d.intro)}</p>`;
      html += `<div class="card-grid">` + list.map(n => cardHTML(n)).join("") + `</div>`;
    });
    main.innerHTML = html;
    bindCards(main);
  }

  function cardHTML(n) {
    const dom = domainMap[n.domain];
    return `<div class="node-card" data-card-id="${n.id}" style="--card-c:${dom.color}">
      <div class="node-meta" style="margin-bottom:2px"><span class="pill-tag" style="color:${dom.color};border-color:${dom.color}55">${esc(n.level)}</span><span style="color:var(--text-3);font-size:11px">${(n.tags || []).slice(0, 3).map(esc).join(" · ")}</span></div>
      <h4>${esc(cleanTitle(n.title))}</h4>
      <p>${esc(n.summary)}</p>
      <div style="font-size:11.5px;color:${dom.color};font-weight:600">点击阅读原理 / 落地 / 避坑 / 扩展 →</div>
    </div>`;
  }

  function bindCards(scope) {
    scope.querySelectorAll(".node-card").forEach(c => {
      c.onclick = () => openModal(c.dataset.cardId);
    });
  }

  // ---------- Modal ----------
  function openModal(id) {
    document.getElementById("modalContent").innerHTML = buildDetailHTML(nodeMap[id]);
    document.getElementById("modalMask").classList.add("show");
    document.querySelector(".modal-box").scrollTop = 0;
  }
  function closeModal() { document.getElementById("modalMask").classList.remove("show"); }
  document.getElementById("modalClose").onclick = closeModal;
  document.getElementById("modalMask").addEventListener("click", (e) => {
    if (e.target.id === "modalMask") closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // ---------- init ----------
  renderDomainFilterChips();
  renderLegend();
  reheatLayout();
  switchTab("graph");
  resizeCanvas();
  resetView();
  renderTreeSidebar();
  renderTree();
  renderDiagContent();
  animate();

  // hash deep-link (initial load + subsequent hashchange navigation)
  function applyHashDeepLink() {
    if (location.hash.startsWith("#node=")) {
      const id = decodeURIComponent(location.hash.slice(6));
      if (nodeMap[id] && id !== selectedId) jumpToNode(id);
    }
  }
  window.addEventListener("hashchange", applyHashDeepLink);
  if (location.hash.startsWith("#node=")) {
    setTimeout(applyHashDeepLink, 60);
  }
})();
