/* ============================================================
 * 美年大健康体检预约系统 — 可点击原型（原生 JS，无依赖）
 * 路由： #/c/<page>?k=v   → C 端（微信小程序/H5）
 *        #/mis/<page>?k=v → MIS 管理后台
 * 所有交互都在内存 DB 上真实生效（下单→支付→预约→签到→录入→报告）
 * ========================================================== */

/* ---------------- 基础工具 ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg, type = '') {
  const wrap = $('#toast-wrap') || (() => { const d = document.createElement('div'); d.id = 'toast-wrap'; d.className = 'toast-wrap'; document.body.appendChild(d); return d; })();
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(-6px)'; t.style.transition = '.25s'; }, 1900);
  setTimeout(() => t.remove(), 2250);
}

function openModal(title, body, foot = '', size) {
  let root = $('#modal-root');
  if (!root) { root = document.createElement('div'); root.id = 'modal-root'; document.body.appendChild(root); }
  root.innerHTML = `<div class="mask" onclick="if(event.target===this)App.closeModal()">
    <div class="modal" ${size ? `style="max-width:${size}px"` : ''}>
      <div class="m-head"><h3>${title}</h3><span class="x" onclick="App.closeModal()">✕</span></div>
      <div class="m-body">${body}</div>
      ${foot ? `<div class="m-foot">${foot}</div>` : ''}
    </div>
  </div>`;
}
function closeModal() { const r = $('#modal-root'); if (r) r.innerHTML = ''; }

const tag = (text, cls = '') => `<span class="tag ${cls}">${esc(text)}</span>`;
const dictTag = (dict, key) => { const d = dict[key] || { text: key, cls: '' }; return tag(d.text, d.cls); };
const coverStyle = (id) => {
  const g = [
    ['#2f8bff', '#0b4fd0'], ['#43c59e', '#0e8f6f'], ['#ff9f6b', '#e0621c'],
    ['#8b7bff', '#4c37cc'], ['#4fc3f7', '#0b7fa8'], ['#ff8697', '#c9344b'],
  ][id % 6];
  return `background:linear-gradient(150deg, ${g[0]}, ${g[1]})`;
};
const coverLabel = (pkg) => esc(pkg.name.replace(/体检套餐|套餐/g, '').slice(0, 6));

function tableWrap(head, rows, opts = {}) {
  return `<div class="table-wrap"><table>
    <thead><tr>${head.map((h) => `<th class="${h.cls || ''}">${h.t || h}</th>`).join('')}</tr></thead>
    <tbody>${rows.length ? rows.join('') : `<tr><td colspan="${head.length}"><div class="empty"><div class="ico">▤</div><p>${opts.empty || '暂无数据'}</p></div></td></tr>`}</tbody>
  </table></div>`;
}

function pager(total, page, size, cbName) {
  const pages = Math.max(1, Math.ceil(total / size));
  let btns = '';
  for (let i = 1; i <= pages; i++) {
    if (pages > 7 && i > 2 && i < pages - 1 && Math.abs(i - page) > 1) {
      if (i === 3) btns += `<button disabled>…</button>`;
      continue;
    }
    btns += `<button class="${i === page ? 'on' : ''}" onclick="App.${cbName}(${i})">${i}</button>`;
  }
  return `<div class="pager">
    <span class="info">共 ${total} 条 · 每页 ${size} 条 · 第 ${page}/${pages} 页</span>
    <button ${page <= 1 ? 'disabled' : ''} onclick="App.${cbName}(${page - 1})">上一页</button>
    ${btns}
    <button ${page >= pages ? 'disabled' : ''} onclick="App.${cbName}(${page + 1})">下一页</button>
  </div>`;
}

/* ---------------- 全局状态 ---------------- */
const state = {
  mode: 'c',
  c: {
    page: 'home', pkgId: 1, qty: 1, keyword: '', catId: 0, listPage: 1,
    ordersPage: 1, lastOrderId: null, checkinIdCard: '', checkinResult: null,
    payOrderId: null, form: {},
  },
  mis: {
    page: 'dashboard',
    pkgPage: 1, pkgKeyword: '', pkgType: '', pkgStatus: '',
    orderPage: 1, orderKeyword: '', orderStatus: '', orderExpand: null,
    apPage: 1, apKeyword: '', apStatus: '', apDate: '',
    reportPage: 1, reportKeyword: '', reportStatus: '',
    flowPage: 1, flowAuto: null,
    userPage: 1, logged: true,
    checkinIdCard: '', checkinResult: null, checkinPhotos: false,
    selectedOrder: null, entryDept: '采血检验室', entryDone: {},
  },
};

/* ---------------- 路由 ---------------- */
function parseHash() {
  const raw = (location.hash || '#/c/home').replace(/^#\/?/, '');
  const [pathStr, queryStr] = raw.split('?');
  const [mode, page] = pathStr.split('/');
  const params = {};
  (queryStr || '').split('&').filter(Boolean).forEach((kv) => {
    const [k, v] = kv.split('=');
    params[decodeURIComponent(k)] = decodeURIComponent(v || '');
  });
  return { mode: mode === 'mis' ? 'mis' : 'c', page: page || 'home', params };
}

function go(path, params) {
  const q = params ? '?' + Object.entries(params).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&') : '';
  location.hash = `#/${path}${q}`;
}

/* ---------------- 页面渲染入口 ---------------- */
function render() {
  const { mode, page, params } = parseHash();
  state.mode = mode;
  /* 按页面消费路由参数，避免 id 串页 */
  if (mode === 'c' && params.id) {
    if (page === 'detail') state.c.pkgId = Number(params.id);
    if (page === 'orderDetail') state.c.orderId = Number(params.id);
    if (page === 'reportDetail') state.c.reportId = Number(params.id);
  }
  if (mode === 'mis' && params.id) state.mis.selectedOrder = Number(params.id);

  const app = $('#app');
  let def;
  if (mode === 'c') {
    def = (C_PAGES[page] || C_PAGES.home)(state.c);
    app.innerHTML = `
      ${topbar('c')}
      <div class="stage">
        <div class="phone-stage">
          <div class="phone">
            <div class="status"><span>09:41</span><span class="r">▮▮▮ ᯤ ▮</span></div>
            <div class="nav">
              ${def.back === false ? '<span style="width:26px"></span>' : `<span class="back" onclick="App.back('${def.backTo || 'home'}')">‹</span>`}
              <span class="title">${esc(def.title)}</span>
              <span class="r">${def.right || ''}</span>
            </div>
            <div class="body" id="phone-body">${def.body}</div>
            ${def.noTab ? '' : tabbar(page)}
          </div>
        </div>
        ${specPanel(page, def)}
      </div>`;
  } else {
    def = (MIS_PAGES[page] || MIS_PAGES.dashboard)(state.mis);
    app.innerHTML = `
      ${topbar('mis')}
      <div class="stage">
        ${sideNav(page)}
        <div class="main">
          <div class="page-head">
            <div>
              <div class="crumb">MIS 运营后台 / ${esc(def.crumb || def.title)}</div>
              <h1>${esc(def.title)}</h1>
            </div>
            ${def.desc ? `<div class="desc">${def.desc}</div>` : ''}
          </div>
          ${def.body}
        </div>
      </div>`;
  }
  const body = $('#phone-body');
  if (body && params.scroll) { /* noop */ }
  window.scrollTo(0, 0);
  if (def.after) def.after();
}

const C_NAV = [
  ['home', '首页', '⌂'], ['list', '体检套餐', '☰'], ['checkin', '到店签到', '◎'],
  ['reports', '我的报告', '▤'], ['me', '我的', '☺'],
];
const MIS_NAV = [
  { group: '概览', items: [['dashboard', '工作台', '▦']] },
  {
    group: '商品与交易', items: [
      ['packages', '体检套餐管理', '▤'], ['orders', '订单管理', '❐'],
      ['promotions', '促销规则', '％'], ['limit', '预约限流日历', '▩'],
    ],
  },
  {
    group: '体检业务', items: [
      ['appointments', '体检预约管理', '☷'], ['checkin', '签到核验台', '◎'],
      ['deptEntry', '科室检查录入', '✎'], ['flow', '人员调流', '⇄'],
      ['reports', '体检报告管理', '▤'],
    ],
  },
  {
    group: '系统', items: [
      ['users', '用户与权限', '☺'], ['org', '组织架构', '⌂'],
      ['config', '系统配置', '⚙'], ['im', '客服工作台', '✉'],
    ],
  },
];

function topbar(mode) {
  return `<div class="topbar">
    <div class="logo"><i>美</i>美年大健康体检预约系统 <small>原型 v1.0</small></div>
    <div class="mode-switch">
      <button class="${mode === 'c' ? 'on' : ''}" onclick="App.switchMode('c')">C 端（小程序）</button>
      <button class="${mode === 'mis' ? 'on' : ''}" onclick="App.switchMode('mis')">MIS 管理后台</button>
    </div>
    <div class="spacer"></div>
    <div class="meta">演示数据 · 当前业务日 <b>${today()}</b> · 分院 <b>${DB.config.openCity}</b></div>
    ${mode === 'mis' ? `<button class="btn sm" style="background:#1b2537;border-color:#2a3a55;color:#c9d6ea" onclick="App.showLogin()">登录 / 换账号</button>` : ''}
  </div>`;
}

function sideNav(page) {
  return `<div class="side">
    ${MIS_NAV.map((g) => `
      <div class="group-label">${g.group}</div>
      ${g.items.map(([k, label, ico]) => {
        const badge = k === 'checkin' ? '' : (k === 'appointments' ? (() => { const n = DB.appointments.filter((a) => a.status === 1).length; return n ? `<span class="badge-dot">${n}</span>` : ''; })() : '');
        return `<a href="#/mis/${k}" class="${page === k ? 'on' : ''}"><span class="ico">${ico}</span>${label}${badge}</a>`;
      }).join('')}
    `).join('')}
    <div class="group-label">评审提示</div>
    <div style="padding:6px 12px;font-size:11.5px;color:var(--ink-3);line-height:1.7">
      本原型与 <code>PRD.md</code> 中的 F 编号一一对应，可直接用于需求评审与前端工时评估。
    </div>
  </div>`;
}

function tabbar(page) {
  const map = { list: 'list', detail: 'list', home: 'home', checkin: 'checkin', reports: 'reports', reportDetail: 'reports', me: 'me' };
  const active = map[page] || '';
  return `<div class="tabs">${C_NAV.map(([k, label, ico]) =>
    `<a href="#/c/${k}" class="${active === k ? 'on' : ''}"><span class="ico">${ico}</span>${label}</a>`).join('')}</div>`;
}

/* ---------------- C 端：规格侧栏 ---------------- */
const C_SPEC = {
  home: ['首页（活动 + 分类 + 推荐）', 'F-C01', ['Banner / 5 个分类入口（活动专区、热卖、新品、孝敬父母、白领精英）', '推荐区按 category_id 分组取前 2 条，价格取 current_price', '点击分类 → 套餐列表并携带 catId 过滤', '搜索框回车进入列表页并携带 keyword']],
  list: ['套餐列表 / 搜索', 'F-C02', ['条件：keyword（套餐名/描述模糊）+ catId + 分页', '无结果返回空态，不允许出现空白页（历史 bug 修复点）', '列表项展示：名称、描述两行、标签、现价/原价、销量']],
  detail: ['套餐详情', 'F-C03', ['四类检查项分组：科室检查 / 实验室 / 医技 / 其他', 'promotion_id 非空时展示促销横幅并实时试算', '数量选择触发促销试算（双人同行 / 次件特惠）', '库存与限流不在详情拦截，统一在“预约”环节校验']],
  orderConfirm: ['订单确认 + 体检人信息', 'F-C04', ['一次下单可购买多份，但每份需对应一个体检人', '校验：姓名 ≤10 字、身份证 18 位且校验位正确、手机号 11 位', '提交后状态 = 未付款(1)，15 分钟未付自动关闭(2)']],
  pay: ['微信支付', 'F-C05', ['调起微信 JSAPI 支付（原型为模拟）', '支付回调幂等：out_trade_no 唯一索引兜底', '支付成功 → 订单 3 已付款；未预约则引导立即预约']],
  appointment: ['预约体检（日期 + 限流）', 'F-C06', ['仅展示未来 60 天，已满日期置灰不可选', '名额校验走 Redis 预扣 + Lua 原子扣减，防超卖', '预约成功 → 订单 5 已预约，预约单 1 未签到']],
  orders: ['我的订单', 'F-C07', ['按状态分栏：全部/待付款/待预约/待体检/已完成', '待付款可继续支付、可取消；已付款可申请退款', '已退款订单展示退款单号与退款时间']],
  orderDetail: ['订单详情', 'F-C08', ['展示下单快照（goods_snapshot），不取当前商品价', '展示预约信息与体检人（一张订单可多个体检人）', '展示体检进度：未签到 / 已签到 / 已完成 / 报告已出']],
  checkin: ['到店签到（C 端自助）', 'F-C09', ['核验当天预约：身份证号 + 姓名 + 性别三要素', '三种返回：0 无预约 / -1 已签到 / 1 可签到', '签到成功写入 checkin_time，预约状态置 2']],
  reports: ['我的报告', 'F-C10', ['仅展示 status >= 2（已生成）的报告', '支持在线预览 PDF、下载、申请纸质邮寄', '已邮寄展示快递单号 + 邮寄日期']],
  reportDetail: ['报告详情 / 预览', 'F-C11', ['PDF 由 POI 生成后存 MinIO，前端只取预签名 URL', '报告解读：异常项标红并给出参考区间', '敏感数据脱敏：身份证/手机号中间位掩码']],
  im: ['在线客服（IM）', 'F-C12', ['腾讯云 IM 单聊，客户账号由后端在首次咨询时创建', '支持文字 / 图片；消息漫游 7 天', '客服端在 MIS “客服工作台”接待']],
  me: ['我的 / 个人中心', 'F-C13', ['登录态：微信小程序 open_id 绑定（sys_user.open_id 同源设计）', '入口：我的订单、我的报告、体检人管理、客服、地址管理']],
};

function specPanel(page, def) {
  const s = C_SPEC[page] || ['—', '—', []];
  return `<div class="spec">
    <h3>${esc(s[0])}</h3>
    <div class="sub">需求编号 <code>${s[1]}</code> · 原型页 <code>#/c/${page}</code></div>
    <h5>交互与规则</h5>
    <ul>${s[2].map((x) => `<li>${x}</li>`).join('')}</ul>
    <h5>本页数据来源</h5>
    <div class="kv"><span class="k">套餐</span><span class="v">med_exam_package</span></div>
    <div class="kv"><span class="k">订单</span><span class="v">trade_order</span></div>
    <div class="kv"><span class="k">预约</span><span class="v">med_exam_appointment</span></div>
    <div class="kv"><span class="k">报告</span><span class="v">med_exam_report</span></div>
    <h5>评审要点</h5>
    <div class="note mt8" style="font-size:11.5px">
      <span class="i">ⓘ</span>
      <span>页面上的操作会真实改变内存数据：试着走一遍「下单 → 支付 → 预约 → MIS 签到 → 录入结果 → 生成报告」，数据会在两端同步变化。</span>
    </div>
  </div>`;
}

/* ============================================================
 * C 端页面
 * ========================================================== */
const C_PAGES = {};

/* ---------- 首页 ---------- */
C_PAGES.home = () => {
  const cats = DB.categories;
  const byCat = (id) => DB.packages.filter((p) => p.status === 1 && p.category === id).slice(0, 2);
  return {
    title: '美年大健康', back: false, right: '<span style="color:var(--brand)">北京 ▾</span>',
    body: `
      <div class="m-hero">
        <h2>专业体检 · 就在美年</h2>
        <p>全国 290+ 城市 · 561 家体检中心 · 年度服务 3000 万人次</p>
      </div>
      <div class="m-search">
        <span>⌕</span>
        <input id="c-search" placeholder="搜索套餐 / 检查项目，如：入职体检" value="${esc(state.c.keyword)}"
          onkeydown="if(event.key==='Enter')App.cSearch(this.value)" />
        <span class="go" onclick="App.cSearch(document.getElementById('c-search').value)">搜索</span>
      </div>
      <div class="m-cats">
        <a href="#/c/list?cat=1"><span class="ic">🔥</span>活动专区</a>
        <a href="#/c/list?cat=2"><span class="ic">★</span>热卖套餐</a>
        <a href="#/c/list?cat=3"><span class="ic">✦</span>新品推荐</a>
        <a href="#/c/list?cat=4"><span class="ic">♡</span>孝敬父母</a>
        <a href="#/c/list?cat=5"><span class="ic">◈</span>白领精英</a>
      </div>
      ${cats.filter((c) => byCat(c.id).length).map((c) => `
        <div class="m-sec">
          <div class="m-sec-head"><span class="flag"></span><h3>${c.name}</h3>
            <a class="more" href="#/c/list?cat=${c.id}">全部 ›</a></div>
          ${byCat(c.id).map((p) => mCard(p)).join('')}
        </div>`).join('')}
      <div style="height:20px"></div>`,
  };
};

function mCard(p) {
  const promo = DB.promotions.find((r) => r.ruleId === p.promotionId);
  return `<div class="m-card" onclick="App.go('c/detail?id=${p.id}')">
    <div class="m-thumb" style="${coverStyle(p.id)}">
      ${promo ? '<span class="ribbon">促销</span>' : ''}
      <span>${coverLabel(p)}</span>
    </div>
    <div class="info">
      <div class="name">${esc(p.name)}</div>
      <div class="desc">${esc(p.desc)}</div>
      <div class="tags">${p.tags.map((t) => tag(t)).join('')}<span class="tag primary">${esc(p.type)}</span></div>
      <div class="price"><b><i>¥</i>${p.currentPrice}</b><s>¥${p.originalPrice}</s>
        <span class="sales">已售 ${p.sales}</span></div>
    </div>
  </div>`;
}

/* ---------- 列表 ---------- */
C_PAGES.list = () => {
  const kw = state.c.keyword.trim();
  const cat = Number(state.c.catId) || 0;
  const list = DB.packages.filter((p) => p.status === 1)
    .filter((p) => !cat || p.category === cat)
    .filter((p) => !kw || p.name.includes(kw) || p.desc.includes(kw) || p.tags.join('').includes(kw));
  const size = 4;
  const page = Math.min(state.c.listPage, Math.max(1, Math.ceil(list.length / size)));
  const slice = list.slice((page - 1) * size, page * size);
  const catName = cat ? (DB.categories.find((c) => c.id === cat) || {}).name : '全部套餐';
  return {
    title: catName,
    right: `<span style="color:var(--brand)" onclick="App.cClearFilter()">筛选</span>`,
    body: `
      <div style="padding:10px 12px;background:#fff;border-bottom:1px solid #f1f4f8">
        <div class="m-search" style="margin:0;box-shadow:none;border:1px solid var(--line);height:34px">
          <span>⌕</span>
          <input id="c-search2" placeholder="搜索套餐名称" value="${esc(kw)}"
            onkeydown="if(event.key==='Enter')App.cSearch(this.value)" />
          <span class="go" onclick="App.cSearch(document.getElementById('c-search2').value)">搜索</span>
        </div>
      </div>
      ${slice.length ? slice.map((p) => mCard(p)).join('') : `<div class="empty"><div class="ico">⌕</div><p>没有找到「${esc(kw)}」相关套餐</p>
        <button class="btn sm mt12" onclick="App.cClearFilter()">清空筛选条件</button></div>`}
      ${slice.length ? `<div style="display:flex;justify-content:center;gap:8px;padding:8px 0 20px">
        <button class="btn sm" ${page <= 1 ? 'disabled' : ''} onclick="App.cListPage(${page - 1})">上一页</button>
        <span class="small muted" style="align-self:center">${page} / ${Math.max(1, Math.ceil(list.length / size))}</span>
        <button class="btn sm" ${page >= Math.ceil(list.length / size) ? 'disabled' : ''} onclick="App.cListPage(${page + 1})">下一页</button>
      </div>` : ''}`,
  };
};

/* ---------- 详情 ---------- */
C_PAGES.detail = () => {
  const p = DB.packages.find((x) => x.id === state.c.pkgId) || DB.packages[0];
  const q = DB.quote(p.id, state.c.qty);
  const blocks = [
    ['科室检查', p.departmentExam, '🏥'],
    ['实验室检查', p.labExam, '🧪'],
    ['医技检查', p.medicalExam, '🩻'],
    ['其他检查', p.otherExam, '📋'],
  ];
  return {
    title: '套餐详情', backTo: 'list', right: '<span onclick="App.go(\'c/im\')">✉</span>',
    body: `
      <div style="height:180px;${coverStyle(p.id)};display:grid;place-items:center;color:#fff">
        <div style="text-align:center">
          <div style="font-size:24px;font-weight:700;letter-spacing:1px">${coverLabel(p)}</div>
          <div style="font-size:12px;opacity:.85;margin-top:6px">${esc(p.type)} · 已售 ${p.sales}</div>
        </div>
      </div>
      <div class="m-panel" style="margin-top:-14px;position:relative">
        <div style="font-size:16px;font-weight:700;line-height:1.4">${esc(p.name)}</div>
        <div class="small muted mt8" style="line-height:1.7">${esc(p.desc)}</div>
        <div class="tags mt8" style="display:flex;gap:4px;flex-wrap:wrap">${p.tags.map((t) => tag(t)).join('')}${tag(p.type, 'primary')}</div>
        <div class="flex items-center mt12" style="align-items:baseline;gap:8px">
          <b style="color:#e0483a;font-size:25px">¥${q.amount.toFixed(2)}</b>
          <s class="muted small">¥${(p.originalPrice * q.qty).toFixed(2)}</s>
          <span class="small muted" style="margin-left:auto">套餐编码 ${p.code}</span>
        </div>
        ${q.promo ? `<div class="note mt12"><span class="i">％</span><span><b>${esc(q.promo.ruleName)}</b>：${esc(q.promo.remark)}<br>${esc(q.discountNote)}${q.saved > 0 ? `，共省 <b>¥${q.saved.toFixed(2)}</b>` : ''}</span></div>` : ''}
      </div>

      <div class="m-panel">
        <h4>选择购买数量（触发促销试算）</h4>
        <div class="flex items-center gap10">
          <button class="btn sm" onclick="App.cQty(${Math.max(1, state.c.qty - 1)})">－</button>
          <b style="min-width:32px;text-align:center;font-size:16px">${state.c.qty}</b>
          <button class="btn sm" onclick="App.cQty(${state.c.qty + 1})">＋</button>
          <span class="small muted" style="margin-left:auto">合计 ¥${q.amount.toFixed(2)}</span>
        </div>
      </div>

      ${blocks.filter((b) => b[1] && b[1].length).map(([name, items, ico]) => `
        <div class="m-panel">
          <h4>${ico} ${name} <span class="small muted" style="font-weight:400">${items.length} 项</span></h4>
          ${items.map((it) => `<div class="m-item-block"><div class="t">${esc(it.title)}</div><div class="c">${esc(it.content)}</div></div>`).join('')}
        </div>`).join('')}

      <div class="m-panel">
        <h4>购买须知</h4>
        <div class="small muted" style="line-height:1.9">
          · 下单后 15 分钟内未支付订单自动关闭<br>
          · 支付完成后需在 60 天内预约到店（每日限流 ${DB.config.appointment_number} 人）<br>
          · 体检当天请携带本人身份证到场核验，不支持他人代检<br>
          · 报告一般 3 个工作日出具，可在线查看或申请纸质邮寄
        </div>
      </div>

      <div class="m-bar">
        <div class="sum">应付<b>¥${q.amount.toFixed(2)}</b></div>
        <button class="btn lg primary" onclick="App.go('c/orderConfirm')">立即购买</button>
      </div>`,
  };
};

/* ---------- 订单确认（填写体检人） ---------- */
C_PAGES.orderConfirm = () => {
  const p = DB.packages.find((x) => x.id === state.c.pkgId) || DB.packages[0];
  const q = DB.quote(p.id, state.c.qty);
  const f = state.c.form;
  return {
    title: '确认订单', backTo: 'detail',
    body: `
      <div class="m-panel">
        <div class="flex gap10">
          <div class="m-thumb" style="${coverStyle(p.id)};width:66px;height:66px;flex:0 0 66px;font-size:10px">${coverLabel(p)}</div>
          <div style="flex:1">
            <div style="font-weight:600;font-size:13.5px">${esc(p.name)}</div>
            <div class="small muted">数量 × ${q.qty} · ${esc(p.type)}</div>
            <div style="color:#e0483a;font-weight:700;margin-top:4px">¥${q.amount.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div class="m-panel">
        <h4>体检人信息 <span class="small muted" style="font-weight:400">（非下单人本人可代买）</span></h4>
        <div class="field mt8"><label>姓名</label>
          <input class="input" id="f-name" placeholder="与身份证一致，≤10 字" value="${esc(f.name || '')}" /></div>
        <div class="field mt8"><label>身份证号</label>
          <input class="input" id="f-idcard" placeholder="18 位身份证号" maxlength="18" value="${esc(f.idCard || '')}" /></div>
        <div class="field mt8"><label>手机号</label>
          <input class="input" id="f-phone" placeholder="接收预约与报告通知" maxlength="11" value="${esc(f.phone || '')}" /></div>
        <div class="field mt8"><label>报告邮寄地址</label>
          <input class="input" id="f-addr" placeholder="省/市/区 街道门牌" value="${esc(f.address || '')}" /></div>
        <div class="field mt8"><label>工作单位（选填）</label>
          <input class="input" id="f-company" placeholder="用于团检归属统计" value="${esc(f.company || '')}" /></div>
        <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
          <span>系统按身份证号自动反查性别与出生日期；同一订单多份套餐可分别填写不同体检人。</span></div>
      </div>

      <div class="m-panel">
        <div class="row"><span class="k">商品金额</span><span class="v">¥${(p.currentPrice * q.qty).toFixed(2)}</span></div>
        <div class="row"><span class="k">促销优惠</span><span class="v" style="color:#e0483a">-¥${q.saved.toFixed(2)}</span></div>
        <div class="row"><span class="k">应付金额</span><span class="v"><b style="color:#e0483a;font-size:16px">¥${q.amount.toFixed(2)}</b></span></div>
      </div>

      <div class="m-bar">
        <div class="sum">应付<b>¥${q.amount.toFixed(2)}</b></div>
        <button class="btn lg primary" onclick="App.submitOrder()">提交订单</button>
      </div>`,
  };
};

/* ---------- 支付 ---------- */
C_PAGES.pay = () => {
  const o = DB.orders.find((x) => x.orderId === state.c.payOrderId) || DB.orders[0];
  return {
    title: '微信支付', backTo: 'orders',
    body: `
      <div class="m-panel" style="text-align:center;padding:26px 14px">
        <div style="font-size:13px;color:var(--ink-3)">付款金额</div>
        <div style="font-size:34px;font-weight:800;letter-spacing:-1px;margin:6px 0 2px">¥${o.totalAmount.toFixed(2)}</div>
        <div class="small muted">订单号 ${o.outTradeNo}</div>
        <div class="small muted mt8">${esc(o.goodsTitle)} × ${o.quantity}</div>
      </div>
      <div class="m-panel">
        <h4>支付方式</h4>
        <div class="row"><span class="k">✓ 微信支付</span><span class="v small muted">推荐使用零钱 / 银行卡</span></div>
        <div class="row"><span class="k">　 体检卡余额</span><span class="v small muted">可用 ¥0.00</span></div>
      </div>
      <div class="note warn" style="margin:12px"><span class="i">!</span>
        <span>原型为模拟支付。真实实现：后端调微信 JSAPI 统一下单 → 前端调起支付 → 微信异步回调 <code>notify_url</code> → 幂等更新订单。<br>
        若回调丢失，客户可联系客服，由 MIS 端「同步付款结果」主动查单补偿。</span></div>
      <div class="m-bar">
        <button class="btn lg primary w100" onclick="App.paySuccess(${o.orderId})">确认支付 ¥${o.totalAmount.toFixed(2)}</button>
      </div>`,
  };
};

/* ---------- 预约体检 ---------- */
C_PAGES.appointment = () => {
  const order = DB.orders.find((o) => o.orderId === (state.c.lastOrderId || state.c.payOrderId)) || DB.orders.find((o) => o.orderStatus === 3);
  const days = DB.limitCalendar.slice(0, 14);
  const picked = state.c.form.appointmentDate || (days.find((d) => !d.isFull) || {}).date;
  return {
    title: '预约体检', backTo: 'orders',
    body: `
      <div class="m-panel">
        <div class="small muted">订单 ${order ? esc(order.outTradeNo) : '-'} · ${order ? esc(order.goodsTitle) : '-'}</div>
        <h4 class="mt8">选择到店日期（未来 60 天，每日限流 ${DB.config.appointment_number} 人）</h4>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px">
          ${days.map((d) => {
            const day = d.date.slice(8);
            const rest = d.maxLimit - d.actualCount;
            return `<div onclick="${d.isFull ? `App.toastMsg('${d.date} 名额已满','danger')` : `App.pickDate('${d.date}')`}"
              style="border:1px solid ${picked === d.date ? 'var(--brand)' : 'var(--line)'};background:${picked === d.date ? 'var(--brand-light)' : (d.isFull ? '#f7f8fa' : '#fff')};
              border-radius:8px;padding:8px 4px;text-align:center;cursor:${d.isFull ? 'not-allowed' : 'pointer'};
              color:${d.isFull ? 'var(--ink-4)' : 'var(--ink-1)'}">
              <div style="font-size:16px;font-weight:700">${day}</div>
              <div class="small" style="color:${d.isFull ? 'var(--danger)' : 'var(--ink-3)'}">${d.isFull ? '已满' : '余 ' + rest}</div>
            </div>`;
          }).join('')}
        </div>
        <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
          <span>名额扣减走 Redis Lua 原子脚本，校验与扣减同一个原子操作，避免高并发超卖。</span></div>
      </div>

      <div class="m-panel">
        <h4>体检人信息</h4>
        <div class="row"><span class="k">姓名</span><span class="v">${esc(state.c.form.name || '—')}</span></div>
        <div class="row"><span class="k">身份证</span><span class="v mono">${maskIdCard(state.c.form.idCard || '')}</span></div>
        <div class="row"><span class="k">手机号</span><span class="v">${maskPhone(state.c.form.phone || '')}</span></div>
        <div class="row"><span class="k">预约日期</span><span class="v"><b>${esc(picked || '未选择')}</b></span></div>
      </div>

      <div class="note warn" style="margin:12px"><span class="i">!</span>
        <span>预约成功后请于当天 07:30-10:30 到店，携带本人身份证原件。<br>逾期未到店不会自动作废，可在「我的订单」重新预约或申请退款。</span></div>

      <div class="m-bar">
        <div class="sum">体检日<b style="font-size:15px">${esc(picked || '—')}</b></div>
        <button class="btn lg primary" onclick="App.submitAppointment('${picked || ''}')">确认预约</button>
      </div>`,
  };
};

/* ---------- 我的订单 ---------- */
C_PAGES.orders = () => {
  const all = DB.orders.filter((o) => o.customerId === 1 || o.customerId === 2);
  const tabs = [['all', '全部'], ['1', '待付款'], ['3', '待预约'], ['5', '待体检'], ['6', '已完成']];
  const active = state.c.orderTab || 'all';
  const list = all.filter((o) => active === 'all' || String(o.orderStatus) === active);
  return {
    title: '我的订单', back: false,
    body: `
      <div style="display:flex;background:#fff;border-bottom:1px solid #f1f4f8;overflow-x:auto">
        ${tabs.map(([k, label]) => `<div onclick="App.cOrderTab('${k}')"
          style="flex:0 0 auto;padding:11px 15px;font-size:13px;cursor:pointer;
          color:${active === k ? 'var(--brand)' : 'var(--ink-2)'};font-weight:${active === k ? 600 : 400};
          border-bottom:2px solid ${active === k ? 'var(--brand)' : 'transparent'}">${label}</div>`).join('')}
      </div>
      ${list.length ? list.map((o) => {
        const st = DICT.orderStatus[o.orderStatus];
        return `<div class="m-panel" style="margin:12px">
          <div class="flex between items-center small muted">
            <span class="mono">${esc(o.outTradeNo)}</span><span class="tag ${st.cls}">${st.text}</span>
          </div>
          <div class="flex gap10 mt12">
            <div class="m-thumb" style="${coverStyle(o.goodsId)};width:56px;height:56px;flex:0 0 56px;font-size:10px">${esc(o.goodsTitle.slice(0, 4))}</div>
            <div style="flex:1;min-width:0">
              <div class="ellipsis" style="font-weight:600;font-size:13.5px">${esc(o.goodsTitle)}</div>
              <div class="small muted">× ${o.quantity} · 下单 ${esc(o.createTime)}</div>
              <div class="small" style="color:#e0483a;font-weight:600">¥${o.totalAmount.toFixed(2)}</div>
            </div>
          </div>
          <div class="btn-row mt12" style="justify-content:flex-end">
            <button class="btn sm" onclick="App.go('c/orderDetail?id=${o.orderId}')">订单详情</button>
            ${o.orderStatus === 1 ? `<button class="btn sm danger" onclick="App.cancelOrder(${o.orderId})">取消订单</button>
              <button class="btn sm primary" onclick="App.go('c/pay',{oid:${o.orderId}})">去支付</button>` : ''}
            ${o.orderStatus === 3 ? `<button class="btn sm ghost" onclick="App.startAppoint(${o.orderId})">立即预约</button>` : ''}
            ${o.orderStatus === 5 ? `<button class="btn sm ghost" onclick="App.go('c/checkin')">到店签到</button>` : ''}
            ${o.orderStatus === 6 ? `<button class="btn sm primary" onclick="App.go('c/reports')">查看报告</button>` : ''}
          </div>
        </div>`;
      }).join('') : `<div class="empty"><div class="ico">❐</div><p>该状态下暂无订单</p></div>`}`,
  };
};

/* ---------- 订单详情 ---------- */
C_PAGES.orderDetail = () => {
  const o = DB.orders.find((x) => x.orderId === Number(state.c.orderId || state.c.lastOrderId)) || DB.orders[0];
  const aps = DB.appointments.filter((a) => a.orderId === o.orderId);
  const st = DICT.orderStatus[o.orderStatus];
  return {
    title: '订单详情', backTo: 'orders',
    body: `
      <div class="m-panel" style="text-align:center;padding:22px 14px">
        <div class="tag ${st.cls}" style="height:26px;font-size:13px;padding:0 14px">${st.text}</div>
        <div class="mt12 strong" style="font-size:14px">${esc(o.goodsTitle)}</div>
        <div class="small muted mt8">订单号 ${esc(o.outTradeNo)}</div>
      </div>
      ${aps.length ? `<div class="m-panel">
        <h4>预约信息</h4>
        ${aps.map((a) => `<div class="row"><span class="k">${esc(a.patientName)}</span>
          <span class="v">${esc(a.appointmentDate)} ${dictTag(DICT.appointmentStatus, a.status)}</span></div>`).join('')}
      </div>` : `<div class="m-panel"><div class="note warn"><span class="i">!</span>
        <span>订单已支付但尚未预约到店日期，请尽快预约以锁定名额。</span></div>
        <button class="btn primary w100 mt12" onclick="App.startAppoint(${o.orderId})">立即预约</button></div>`}

      <div class="m-panel">
        <h4>商品快照 <span class="small muted" style="font-weight:400">（下单时价格，不随商品库变动）</span></h4>
        <div class="row"><span class="k">商品名称</span><span class="v">${esc(o.goodsTitle)}</span></div>
        <div class="row"><span class="k">单价 × 数量</span><span class="v">¥${o.goodsPrice.toFixed(2)} × ${o.quantity}</span></div>
        <div class="row"><span class="k">快照编号</span><span class="v mono">${esc(o.snapshotId)}</span></div>
        <div class="row"><span class="k">实付金额</span><span class="v"><b style="color:#e0483a">¥${o.totalAmount.toFixed(2)}</b></span></div>
        <div class="row"><span class="k">支付流水</span><span class="v mono small">${esc(o.transactionId || '—')}</span></div>
      </div>

      ${o.orderStatus === 4 ? `<div class="m-panel">
        <h4>退款信息</h4>
        <div class="row"><span class="k">退款单号</span><span class="v mono small">${esc(o.outRefundNo || '—')}</span></div>
        <div class="row"><span class="k">退款时间</span><span class="v">${esc(o.refundTime || '—')}</span></div>
        <div class="row"><span class="k">退款方式</span><span class="v">原路退回（微信）</span></div>
      </div>` : ''}

      <div class="m-panel">
        <h4>订单信息</h4>
        <div class="row"><span class="k">下单时间</span><span class="v">${esc(o.createTime)}</span></div>
        <div class="row"><span class="k">客户</span><span class="v">${esc(o.customerName)}</span></div>
        <div class="row"><span class="k">发票</span><span class="v small muted">可在体检完成后申请电子发票</span></div>
      </div>
      ${o.orderStatus === 5 ? `<div class="m-bar"><button class="btn lg ghost w100" onclick="App.go('c/im')">申请退款 / 联系客服</button></div>` : ''}`,
  };
};

/* ---------- C 端自助签到 ---------- */
C_PAGES.checkin = () => {
  const r = state.c.checkinResult;
  return {
    title: '到店签到', back: false,
    body: `
      <div class="m-hero" style="padding-bottom:20px">
        <h2 style="font-size:17px">体检签到核验</h2>
        <p>请刷身份证或手动输入身份证号，系统自动匹配今日预约</p>
      </div>
      <div class="m-panel">
        <div class="scan-box" style="height:120px">
          <div class="frame"></div><div class="scanline"></div>
          <span>▣ 将身份证放置于读卡区</span>
        </div>
        <div class="field mt12"><label>身份证号（模拟读卡结果）</label>
          <input class="input" id="c-idcard" placeholder="如 110105199607124426（王雨桐 · 今日有约）" value="${esc(state.c.checkinIdCard)}" /></div>
        <div class="btn-row mt12">
          <button class="btn primary w100" onclick="App.cDoCheckin()">读卡并核验</button>
        </div>
        <div class="small muted mt8">提示：演示可用号码 —— <code>110105199607124426</code>（未签到）、<code>110108199203078842</code>（已签到）</div>
      </div>
      ${r ? `<div class="m-panel">
        <div class="note ${r.code === 1 ? 'success' : r.code === -1 ? 'warn' : 'danger'}" style="align-items:flex-start">
          <span class="i">${r.code === 1 ? '✓' : r.code === -1 ? '!' : '✕'}</span>
          <span><b>${esc(r.text)}</b><br>${esc(r.detail)}</span>
        </div>
        ${r.appointment ? `<div class="mt12">
          <div class="row"><span class="k">预约编号</span><span class="v mono">${esc(r.appointment.appointmentNo)}</span></div>
          <div class="row"><span class="k">体检人</span><span class="v">${esc(r.appointment.patientName)} · ${esc(r.appointment.gender)} · ${ageOf(r.appointment.birthDate)} 岁</span></div>
          <div class="row"><span class="k">预约日期</span><span class="v">${esc(r.appointment.appointmentDate)}</span></div>
          <div class="row"><span class="k">套餐</span><span class="v">${esc((DB.orders.find((o) => o.orderId === r.appointment.orderId) || {}).goodsTitle || '—')}</span></div>
        </div>` : ''}
        ${r.code === 1 ? `<button class="btn lg primary w100 mt12" onclick="App.cConfirmCheckin(${r.appointment.id})">确认签到并进入体检</button>` : ''}
      </div>` : ''}
      <div class="m-panel">
        <h4>签到规则</h4>
        <div class="small muted" style="line-height:1.9">
          · 仅支持<strong>预约当天</strong>核验，非当天的预约无法签到<br>
          · 三要素匹配：身份证号 + 姓名 + 性别<br>
          · 返回三态：0 未查到预约 / -1 已签到 / 1 可签到<br>
          · 签到成功记录 checkin_time，预约状态置为「已签到」
        </div>
      </div>`,
  };
};

/* ---------- 我的报告 ---------- */
C_PAGES.reports = () => {
  const list = DB.reports.filter((r) => r.status >= 2);
  const pending = DB.reports.filter((r) => r.status === 1);
  return {
    title: '我的报告', back: false,
    body: `
      <div class="m-panel" style="background:linear-gradient(135deg,#1466f5,#0d4fc4);color:#fff">
        <div style="font-size:13px;opacity:.85">已出具报告</div>
        <div style="font-size:30px;font-weight:800;margin-top:2px">${list.length}<span style="font-size:13px;font-weight:400;opacity:.8"> 份</span></div>
        <div style="font-size:11.5px;opacity:.75;margin-top:4px">电子报告永久在线，纸质报告可申请邮寄</div>
      </div>
      ${list.map((r) => `<div class="m-panel">
        <div class="flex between items-center">
          <div style="font-weight:600">${esc(r.patientName)} <span class="small muted" style="font-weight:400">体检日 ${esc(r.examDate)}</span></div>
          ${dictTag(DICT.reportStatus, r.status)}
        </div>
        <div class="row"><span class="k">报告编号</span><span class="v mono small">${esc(r.reportId)}</span></div>
        ${r.expressNo ? `<div class="row"><span class="k">快递单号</span><span class="v mono">${esc(r.expressNo)}<br><span class="small muted">${esc(r.expressDate)} 已寄出</span></span></div>` : ''}
        <div class="btn-row mt12">
          <button class="btn sm primary" onclick="App.go('c/reportDetail?id=${r.id}')">查看报告</button>
          ${r.status === 2 ? `<button class="btn sm" onclick="App.mailReportFromC(${r.id})">申请纸质邮寄</button>` : ''}
        </div>
      </div>`).join('')}
      ${pending.length ? `<div class="m-panel">
        <h4>报告生成中</h4>
        ${pending.map((r) => `<div class="row"><span class="k">${esc(r.patientName)}</span>
          <span class="v small muted">${esc(r.examDate)} 体检 · 预计 3 个工作日</span></div>`).join('')}
      </div>` : ''}
      ${!list.length ? `<div class="empty"><div class="ico">▤</div><p>还没有可查看的报告</p></div>` : ''}`,
  };
};

/* ---------- 报告详情 ---------- */
C_PAGES.reportDetail = () => {
  const r = DB.reports.find((x) => x.id === Number(state.c.reportId)) || DB.reports[0];
  const ap = DB.appointments.find((a) => a.id === r.appointmentId) || {};
  const items = DB.deptItems.flatMap((d) => d.items.map((i) => ({ ...i, dept: d.dept })));
  return {
    title: '体检报告', backTo: 'reports',
    body: `
      <div class="m-panel" style="text-align:center">
        <div style="font-size:15px;font-weight:700">${esc(r.patientName)} 的体检报告</div>
        <div class="small muted mt8">报告编号 ${esc(r.reportId)} · 体检日期 ${esc(r.examDate)}</div>
        <div class="mt12" style="padding:14px;border:1px dashed var(--line);border-radius:10px;background:#fafbfd">
          <div style="font-size:26px">▤</div>
          <div class="small muted mt8">PDF 报告（由 POI 生成 → 上传 MinIO → 预签名 URL）</div>
          <button class="btn sm primary mt8" onclick="App.toastMsg('原型：真实环境将打开预签名 PDF 链接','')">在线预览 / 下载</button>
        </div>
      </div>
      <div class="m-panel">
        <h4>关键指标 <span class="small muted" style="font-weight:400">异常项已标红</span></h4>
        ${items.map((i) => `<div class="row">
          <span class="k">${esc(i.item)}</span>
          <span class="v"><b style="color:${i.flag === '正常' ? 'var(--ink-1)' : '#e0483a'}">${esc(i.result)}</b>
            <span class="small muted">${esc(i.unit)} · 参考 ${esc(i.standard)}</span></span>
        </div>`).join('')}
      </div>
      <div class="m-panel">
        <h4>体检人信息</h4>
        <div class="row"><span class="k">姓名</span><span class="v">${esc(ap.patientName || r.patientName)}</span></div>
        <div class="row"><span class="k">身份证</span><span class="v mono">${maskIdCard(ap.idCardNo || '')}</span></div>
        <div class="row"><span class="k">预约编号</span><span class="v mono small">${esc(r.appointmentNo)}</span></div>
      </div>
      <div class="note" style="margin:12px"><span class="i">ⓘ</span>
        <span>报告为医疗敏感数据：接口需登录态 + 数据归属校验，禁止通过可枚举 ID 直接访问。</span></div>`,
  };
};

/* ---------- IM 客服 ---------- */
C_PAGES.im = () => ({
  title: '在线客服', backTo: 'me',
  body: `
    <div style="padding:12px;display:flex;flex-direction:column;gap:10px">
      ${DB.imMessages.map((m) => `<div style="display:flex;gap:8px;${m.from === 'customer' ? 'flex-direction:row-reverse' : ''}">
        <div style="width:30px;height:30px;border-radius:8px;flex:0 0 30px;display:grid;place-items:center;
          background:${m.from === 'customer' ? 'var(--brand-light)' : '#eef1f6'};color:var(--brand-dark);font-size:12px">
          ${m.from === 'customer' ? '我' : '客'}</div>
        <div style="max-width:74%">
          <div class="small muted" style="text-align:${m.from === 'customer' ? 'right' : 'left'}">${esc(m.name)} · ${esc(m.time)}</div>
          <div style="background:${m.from === 'customer' ? 'var(--brand)' : '#fff'};color:${m.from === 'customer' ? '#fff' : 'var(--ink-1)'};
            padding:9px 12px;border-radius:10px;font-size:13px;margin-top:3px;box-shadow:var(--shadow-s)">${esc(m.text)}</div>
        </div>
      </div>`).join('')}
    </div>
    <div class="m-bar"><input class="input" placeholder="描述你的问题…" style="flex:1" />
      <button class="btn primary" onclick="App.toastMsg('原型：消息将通过腾讯云 IM 发送','')">发送</button></div>`,
});

/* ---------- 我的 ---------- */
C_PAGES.me = () => ({
  title: '我的', back: false,
  body: `
    <div class="m-hero" style="padding:20px 16px 56px">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:20px">☺</div>
        <div><div style="font-size:16px;font-weight:700">王超伟</div>
          <div style="font-size:12px;opacity:.8">${maskPhone('15300347350')} · 微信已绑定</div></div>
      </div>
    </div>
    <div class="m-panel" style="margin-top:-40px">
      <div style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center">
        ${[['待付款', DB.orders.filter((o) => o.orderStatus === 1).length, 'orders'],
          ['待预约', DB.orders.filter((o) => o.orderStatus === 3).length, 'orders'],
          ['待体检', DB.orders.filter((o) => o.orderStatus === 5).length, 'orders'],
          ['报告', DB.reports.filter((r) => r.status >= 2).length, 'reports']].map(([k, v, r]) =>
          `<a href="#/c/${r}" style="display:block;color:var(--ink-1)"><div style="font-size:19px;font-weight:700">${v}</div>
            <div class="small muted">${k}</div></a>`).join('')}
      </div>
    </div>
    <div class="m-panel">
      ${[['▤ 我的订单', 'c/orders'], ['◎ 体检签到', 'c/checkin'], ['▤ 我的报告', 'c/reports'],
        ['✉ 在线客服', 'c/im'], ['⌂ 常用体检人', 'c/me'], ['⚙ 设置', 'c/me']].map(([label, r]) =>
        `<a href="#/${r}" class="row" style="color:var(--ink-1);text-decoration:none">
          <span class="k" style="width:auto;flex:1">${label}</span><span class="v muted">›</span></a>`).join('')}
    </div>`,
});

/* ============================================================
 * MIS 管理后台页面
 * ========================================================== */
const MIS_PAGES = {};

/* ---------- 工作台 ---------- */
MIS_PAGES.dashboard = () => {
  const todayAp = DB.appointments.filter((a) => a.appointmentDate === today());
  const signed = todayAp.filter((a) => a.status >= 2).length;
  const paid = DB.orders.filter((o) => [3, 5, 6].includes(o.orderStatus));
  const gmv = paid.reduce((s, o) => s + o.totalAmount, 0);
  const pendingReport = DB.reports.filter((r) => r.status === 1).length;
  const flow = DB.calcDeptScores().sort((a, b) => b.score - a.score);
  const busy = DB.calcDeptScores().sort((a, b) => (b.currentCount / b.maxCapacity) - (a.currentCount / a.maxCapacity)).slice(0, 4);
  const limitToday = DB.limitCalendar[0];
  return {
    title: '运营工作台', crumb: '概览', desc: '所有数字均由原型内存数据实时计算，可先在 C 端下单再回来观察变化',
    body: `
      <div class="grid c4">
        <div class="stat"><div class="k">今日到店预约</div><div class="v">${todayAp.length}</div>
          <div class="d">已签到 <b>${signed}</b> · 待签到 ${todayAp.length - signed}</div></div>
        <div class="stat"><div class="k">今日名额使用</div><div class="v">${limitToday.actualCount}<span class="small muted">/${limitToday.maxLimit}</span></div>
          <div class="d">剩余 ${limitToday.maxLimit - limitToday.actualCount} 个名额</div></div>
        <div class="stat"><div class="k">在售套餐</div><div class="v">${DB.packages.filter((p) => p.status === 1).length}</div>
          <div class="d">已下架 ${DB.packages.filter((p) => p.status === 0).length} 个</div></div>
        <div class="stat"><div class="k">累计成交额</div><div class="v" style="font-size:22px">${money(gmv)}</div>
          <div class="d">有效订单 ${paid.length} 笔</div></div>
      </div>

      <div class="grid c2 mt16">
        <div class="card">
          <div class="card-title">科室负载 TOP4 <span class="hint">按 (当前人数 / 承载量) 排序</span>
            <span class="right"><a class="btn sm" href="#/mis/flow">去调流</a></span></div>
          ${busy.map((d) => {
            const pct = Math.min(100, Math.round(d.currentCount / d.maxCapacity * 100));
            return `<div class="mt12">
              <div class="flex between small"><span>${esc(d.deptName)} <span class="muted">权重 ${d.weight}</span></span>
                <span class="mono">${d.currentCount}/${d.maxCapacity} · ${pct}%</span></div>
              <div class="bar mt8 ${pct > 90 ? 'danger' : pct > 70 ? 'warn' : 'success'}"><i style="width:${pct}%"></i></div>
            </div>`;
          }).join('')}
        </div>
        <div class="card">
          <div class="card-title">待办事项 <span class="hint">按业务优先级</span></div>
          ${[
            ['待生成体检报告', pendingReport, 'reports', 'danger'],
            ['待签到体检人（今日）', todayAp.length - signed, 'checkin', 'warn'],
            ['已付款未预约订单', DB.orders.filter((o) => o.orderStatus === 3).length, 'orders', 'warn'],
            ['未付款待关闭订单', DB.orders.filter((o) => o.orderStatus === 1).length, 'orders', 'mute'],
            ['可寄出的报告', DB.reports.filter((r) => r.status === 2).length, 'reports', 'info'],
          ].map(([label, n, route, cls]) => `
            <a href="#/mis/${route}" style="display:flex;align-items:center;padding:10px 0;border-bottom:1px dashed #f0f3f7;color:var(--ink-1)">
              <span>${label}</span>
              <span class="tag ${cls}" style="margin-left:auto">${n}</span>
              <span class="muted" style="margin-left:10px">›</span>
            </a>`).join('')}
        </div>
      </div>

      <div class="card mt16">
        <div class="card-title">今日预约流 <span class="hint">med_exam_appointment · 业务日 ${today()}</span>
          <span class="right"><a class="btn sm" href="#/mis/appointments">全部预约</a></span></div>
        ${tableWrap(['预约编号', '体检人', '性别/年龄', '套餐', '状态', '签到时间', '操作'],
        todayAp.map((a) => {
          const o = DB.orders.find((x) => x.orderId === a.orderId) || {};
          return `<tr>
            <td class="mono">${esc(a.appointmentNo)}</td>
            <td class="strong">${esc(a.patientName)}</td>
            <td class="muted">${esc(a.gender)} / ${ageOf(a.birthDate)}</td>
            <td class="ellipsis" style="max-width:220px">${esc(o.goodsTitle || '—')}</td>
            <td>${dictTag(DICT.appointmentStatus, a.status)}</td>
            <td class="mono small">${esc(a.checkinTime || '—')}</td>
            <td><a class="btn sm" href="#/mis/deptEntry">录入结果</a></td>
          </tr>`;
        }), { empty: '今天暂无预约（可在 C 端走一遍预约流程）' })}
      </div>`,
  };
};

/* ---------- 套餐管理 ---------- */
MIS_PAGES.packages = () => {
  const kw = state.mis.pkgKeyword.trim();
  const list = DB.packages
    .filter((p) => !kw || p.name.includes(kw) || p.code.includes(kw))
    .filter((p) => !state.mis.pkgType || p.type === state.mis.pkgType)
    .filter((p) => state.mis.pkgStatus === '' || String(p.status) === state.mis.pkgStatus);
  const size = 8;
  const page = Math.min(state.mis.pkgPage, Math.max(1, Math.ceil(list.length / size)));
  const slice = list.slice((page - 1) * size, page * size);
  return {
    title: '体检套餐管理', crumb: '商品与交易',
    desc: '列表支持条件查询 + 分页；新增/编辑弹窗内完成图片上传（MinIO）与检查项维护',
    body: `
      <div class="card">
        <div class="filters">
          <div class="field"><label>套餐名称 / 编码</label>
            <input class="input" id="pkg-kw" value="${esc(kw)}" placeholder="如：入职 / 117GWMN00"
              onkeydown="if(event.key==='Enter')App.misPkgSearch(this.value)" /></div>
          <div class="field"><label>套餐类型</label>
            <select class="select" onchange="App.misPkgType(this.value)">
              <option value="">全部</option>
              ${['不限', '父母体检', '入职体检', '职场白领', '个人高端', '中青年体检'].map((t) =>
                `<option ${state.mis.pkgType === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select></div>
          <div class="field"><label>状态</label>
            <select class="select" onchange="App.misPkgStatus(this.value)">
              <option value="">全部</option>
              <option value="1" ${state.mis.pkgStatus === '1' ? 'selected' : ''}>上架</option>
              <option value="0" ${state.mis.pkgStatus === '0' ? 'selected' : ''}>下架</option>
            </select></div>
          <button class="btn" onclick="App.misPkgSearch(document.getElementById('pkg-kw').value)">查询</button>
          <button class="btn" onclick="App.misPkgReset()">重置</button>
          <button class="btn primary" style="margin-left:auto" onclick="App.pkgForm()">＋ 新增套餐</button>
        </div>
        ${tableWrap(
      ['ID', '套餐', '类型', '检查项', '原价 / 现价', '销量', '促销', '状态', '操作'],
      slice.map((p) => {
        const items = (p.departmentExam.length + p.labExam.length + p.medicalExam.length + p.otherExam.length);
        const promo = DB.promotions.find((r) => r.ruleId === p.promotionId);
        return `<tr>
          <td class="num muted">${p.id}</td>
          <td><div class="strong">${esc(p.name)}</div>
            <div class="small muted mono">${esc(p.code)}</div></td>
          <td>${tag(p.type, 'primary')}</td>
          <td class="num">${items} 项</td>
          <td class="num"><div class="strong">¥${p.currentPrice}</div><div class="small muted" style="text-decoration:line-through">¥${p.originalPrice}</div></td>
          <td class="num">${p.sales}</td>
          <td class="small">${promo ? esc(promo.ruleName) : '<span class="muted">—</span>'}</td>
          <td>${dictTag(DICT.packageStatus, p.status)}</td>
          <td class="nowrap">
            <button class="btn sm" onclick="App.pkgForm(${p.id})">编辑</button>
            <button class="btn sm" onclick="App.pkgToggle(${p.id})">${p.status === 1 ? '下架' : '上架'}</button>
            <button class="btn sm ghost" onclick="App.go('c/detail?id=${p.id}')">预览</button>
          </td>
        </tr>`;
      }), { empty: '没有符合条件的套餐' })}
        ${pager(list.length, page, size, 'misPkgPage')}
      </div>`,
  };
};

/* ---------- 订单管理 ---------- */
MIS_PAGES.orders = () => {
  const kw = state.mis.orderKeyword.trim();
  const list = DB.orders
    .filter((o) => !kw || o.outTradeNo.includes(kw) || o.goodsTitle.includes(kw) || o.customerName.includes(kw))
    .filter((o) => !state.mis.orderStatus || String(o.orderStatus) === state.mis.orderStatus);
  const size = 8;
  const page = Math.min(state.mis.orderPage, Math.max(1, Math.ceil(list.length / size)));
  const slice = list.slice((page - 1) * size, page * size);
  const expand = state.mis.orderExpand;
  return {
    title: '订单管理', crumb: '商品与交易',
    desc: '含「同步付款结果」「线下退款」「删除（仅超管）」三个特殊操作，均写操作审计日志',
    body: `
      <div class="card">
        <div class="filters">
          <div class="field" style="min-width:220px"><label>订单号 / 商品 / 客户</label>
            <input class="input" id="order-kw" value="${esc(kw)}" placeholder="如：MN202612 / 王超伟"
              onkeydown="if(event.key==='Enter')App.misOrderSearch(this.value)" /></div>
          <div class="field"><label>订单状态</label>
            <select class="select" onchange="App.misOrderStatus(this.value)">
              <option value="">全部</option>
              ${Object.entries(DICT.orderStatus).map(([k, v]) => `<option value="${k}" ${state.mis.orderStatus === k ? 'selected' : ''}>${v.text}</option>`).join('')}
            </select></div>
          <button class="btn" onclick="App.misOrderSearch(document.getElementById('order-kw').value)">查询</button>
          <button class="btn" onclick="App.misOrderReset()">重置</button>
          <button class="btn" style="margin-left:auto" onclick="App.toastMsg('原型：导出 Excel（POI）','')">导出</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr>
              <th style="width:34px"></th><th>订单号</th><th>客户</th><th>商品</th><th class="t-right">金额</th>
              <th>状态</th><th>下单时间</th><th>预约</th><th class="nowrap">操作</th>
            </tr></thead>
            <tbody>
              ${slice.map((o) => {
        const ap = DB.appointments.filter((a) => a.orderId === o.orderId);
        const open = expand === o.orderId;
        return `<tr>
          <td><span style="cursor:pointer;color:var(--ink-3)" onclick="App.orderExpand(${o.orderId})">${open ? '▾' : '▸'}</span></td>
          <td class="mono small">${esc(o.outTradeNo)}</td>
          <td>${esc(o.customerName)}</td>
          <td style="max-width:230px"><div class="ellipsis">${esc(o.goodsTitle)}</div>
            <div class="small muted">× ${o.quantity} · 快照 ${esc(o.snapshotId)}</div></td>
          <td class="t-right num strong">¥${o.totalAmount.toFixed(2)}</td>
          <td>${dictTag(DICT.orderStatus, o.orderStatus)}</td>
          <td class="mono small">${esc(o.createTime)}</td>
          <td class="small">${ap.length ? ap.map((a) => esc(a.appointmentDate)).join('<br>') : '<span class="muted">—</span>'}</td>
          <td class="nowrap">
            <button class="btn sm" onclick="App.orderPreview(${o.orderId})">预览</button>
            ${o.orderStatus === 1 || o.orderStatus === 2 ? `<button class="btn sm ghost" onclick="App.syncPay(${o.orderId})">同步付款</button>` : ''}
            ${o.orderStatus === 3 || o.orderStatus === 5 ? `<button class="btn sm danger" onclick="App.offlineRefund(${o.orderId})">线下退款</button>` : ''}
            <button class="btn sm" onclick="App.orderDelete(${o.orderId})">删除</button>
          </td>
        </tr>
        ${open ? `<tr><td colspan="9" style="background:#fafbfd;padding:14px 18px">
          <div class="grid c3" style="gap:14px">
            <div><div class="small muted">支付流水号</div><div class="mono">${esc(o.transactionId || '—')}</div>
              <div class="small muted mt8">退款单号</div><div class="mono">${esc(o.outRefundNo || '—')}</div></div>
            <div><div class="small muted">下单日期 / 退款日期</div>
              <div>${esc(o.createDate)} / ${esc(o.refundDate || '—')}</div>
              <div class="small muted mt8">商品单价</div><div>¥${o.goodsPrice.toFixed(2)}</div></div>
            <div><div class="small muted">预约记录</div>
              ${ap.length ? ap.map((a) => `<div>${esc(a.appointmentNo)} · ${esc(a.patientName)} · ${esc(a.appointmentDate)} · ${DICT.appointmentStatus[a.status].text}</div>`).join('')
            : '<div class="muted">未预约</div>'}</div>
          </div></td></tr>` : ''}`;
      }).join('') || `<tr><td colspan="9"><div class="empty"><div class="ico">❐</div><p>没有符合条件的订单</p></div></td></tr>`}
            </tbody>
          </table>
        </div>
        ${pager(list.length, page, size, 'misOrderPage')}
      </div>`,
  };
};

/* ---------- 体检预约管理 ---------- */
MIS_PAGES.appointments = () => {
  const kw = state.mis.apKeyword.trim();
  const list = DB.appointments
    .filter((a) => !kw || a.patientName.includes(kw) || a.idCardNo.includes(kw) || a.phone.includes(kw) || a.appointmentNo.includes(kw))
    .filter((a) => !state.mis.apStatus || String(a.status) === state.mis.apStatus)
    .filter((a) => !state.mis.apDate || a.appointmentDate === state.mis.apDate);
  const size = 8;
  const page = Math.min(state.mis.apPage, Math.max(1, Math.ceil(list.length / size)));
  const slice = list.slice((page - 1) * size, page * size);
  return {
    title: '体检预约管理', crumb: '体检业务',
    desc: '身份证与手机号默认脱敏展示，点击「查看」需二次鉴权（原型直接展示）',
    body: `
      <div class="card">
        <div class="filters">
          <div class="field" style="min-width:200px"><label>姓名 / 身份证 / 手机 / 预约号</label>
            <input class="input" id="ap-kw" value="${esc(kw)}" onkeydown="if(event.key==='Enter')App.misApSearch(this.value)" /></div>
          <div class="field"><label>到店日期</label>
            <input class="input" type="date" value="${esc(state.mis.apDate)}" onchange="App.misApDate(this.value)" /></div>
          <div class="field"><label>状态</label>
            <select class="select" onchange="App.misApStatus(this.value)">
              <option value="">全部</option>
              ${Object.entries(DICT.appointmentStatus).map(([k, v]) => `<option value="${k}" ${state.mis.apStatus === k ? 'selected' : ''}>${v.text}</option>`).join('')}
            </select></div>
          <button class="btn" onclick="App.misApSearch(document.getElementById('ap-kw').value)">查询</button>
          <button class="btn" onclick="App.misApReset()">重置</button>
        </div>
        ${tableWrap(
      ['预约编号', '体检人', '性别/年龄', '身份证', '手机号', '到店日期', '状态', '签到时间', '操作'],
      slice.map((a) => `<tr>
          <td class="mono small">${esc(a.appointmentNo)}</td>
          <td class="strong">${esc(a.patientName)}</td>
          <td class="muted">${esc(a.gender)} / ${ageOf(a.birthDate)}</td>
          <td class="mono small">${maskIdCard(a.idCardNo)}</td>
          <td class="mono small">${maskPhone(a.phone)}</td>
          <td class="mono small">${esc(a.appointmentDate)}</td>
          <td>${dictTag(DICT.appointmentStatus, a.status)}</td>
          <td class="mono small">${esc(a.checkinTime || '—')}</td>
          <td class="nowrap">
            <button class="btn sm" onclick="App.apDetail(${a.id})">查看</button>
            ${a.status === 1 ? `<button class="btn sm" onclick="App.apCheckin(${a.id})">签到</button>
              <button class="btn sm danger" onclick="App.apCancel(${a.id})">取消</button>` : ''}
          </td>
        </tr>`), { empty: '没有符合条件的预约' })}
        ${pager(list.length, page, size, 'misApPage')}
      </div>`,
  };
};

/* ---------- 签到核验台 ---------- */
MIS_PAGES.checkin = () => {
  const r = state.mis.checkinResult;
  return {
    title: '签到核验台', crumb: '体检业务',
    desc: '对接身份证读卡器 SDK（WebSocket 推送）+ 摄像头人脸比对（腾讯云人脸识别）',
    body: `
      <div class="grid c2">
        <div class="card">
          <div class="card-title">身份核验 <span class="hint">身份证读卡器 + 摄像头</span></div>
          <div class="scan-box">
            <div class="frame"></div><div class="scanline"></div>
            <span>${state.mis.checkinPhotos ? '📷 摄像头已开启，请正对镜头' : '▣ 请将身份证放置于读卡器上'}</span>
          </div>
          <div class="field mt12"><label>身份证号（模拟读卡结果）</label>
            <input class="input" id="mis-idcard" value="${esc(state.mis.checkinIdCard)}"
              placeholder="110105199607124426（今日有约·未签到）"
              onkeydown="if(event.key==='Enter')App.misDoCheckin()" /></div>
          <div class="btn-row mt12">
            <button class="btn primary" onclick="App.misDoCheckin()">读卡核验</button>
            <button class="btn" onclick="App.misToggleCam()">${state.mis.checkinPhotos ? '关闭摄像头' : '开启摄像头拍照'}</button>
            <button class="btn ghost" onclick="App.misFaceCompare()">人脸比对</button>
          </div>
          <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
            <span>核验逻辑：按身份证号 + 当天日期查预约表 → 返回 0 无预约 / -1 已签到 / 1 可签到。<br>
            读卡器通过 WebSocket 把姓名、性别、身份证号、照片推给前端。</span></div>
        </div>

        <div class="card">
          <div class="card-title">核验结果</div>
          ${r ? `
            <div class="note ${r.code === 1 ? 'success' : r.code === -1 ? 'warn' : 'danger'}">
              <span class="i">${r.code === 1 ? '✓' : '!'}</span><span>${esc(r.text)}</span></div>
            ${r.appointment ? `<div class="mt12">
              <div class="kv" style="display:flex;padding:7px 0;border-bottom:1px dashed #f0f3f7"><span class="muted" style="width:100px">预约编号</span><span class="mono">${esc(r.appointment.appointmentNo)}</span></div>
              <div class="kv" style="display:flex;padding:7px 0;border-bottom:1px dashed #f0f3f7"><span class="muted" style="width:100px">体检人</span><span>${esc(r.appointment.patientName)} · ${esc(r.appointment.gender)} · ${ageOf(r.appointment.birthDate)} 岁</span></div>
              <div class="kv" style="display:flex;padding:7px 0;border-bottom:1px dashed #f0f3f7"><span class="muted" style="width:100px">联系电话</span><span class="mono">${maskPhone(r.appointment.phone)}</span></div>
              <div class="kv" style="display:flex;padding:7px 0;border-bottom:1px dashed #f0f3f7"><span class="muted" style="width:100px">套餐</span><span>${esc((DB.orders.find((o) => o.orderId === r.appointment.orderId) || {}).goodsTitle || '—')}</span></div>
              <div class="kv" style="display:flex;padding:7px 0"><span class="muted" style="width:100px">到店日期</span><span>${esc(r.appointment.appointmentDate)}</span></div>
            </div>
            ${r.code === 1 ? `<button class="btn primary w100 mt12" onclick="App.apCheckin(${r.appointment.id});App.misDoCheckin()">确认签到</button>` : ''}
            ${r.code === -1 ? `<div class="note warn mt12"><span class="i">!</span><span>该预约已于 ${esc(r.appointment.checkinTime)} 签到，如需重新打印导检单请在预约管理页操作。</span></div>` : ''}
            ` : ''}
          ` : `<div class="empty"><div class="ico">◎</div><p>等待读卡…</p>
            <button class="btn sm mt12" onclick="App.misSimulateCard()">模拟刷身份证（取今日待签到预约）</button></div>`}
        </div>
      </div>

      <div class="card mt16">
        <div class="card-title">今日待签到 <span class="hint">${today()}</span>
          <span class="right"><a class="btn sm" href="#/mis/appointments">全部预约</a></span></div>
        ${tableWrap(['预约编号', '体检人', '到店日期', '状态', '操作'],
    DB.appointments.filter((a) => a.appointmentDate === today()).map((a) => `<tr>
            <td class="mono small">${esc(a.appointmentNo)}</td>
            <td class="strong">${esc(a.patientName)}</td>
            <td class="mono small">${esc(a.appointmentDate)}</td>
            <td>${dictTag(DICT.appointmentStatus, a.status)}</td>
            <td><button class="btn sm primary" ${a.status !== 1 ? 'disabled' : ''} onclick="App.apCheckin(${a.id})">签到</button></td>
          </tr>`), { empty: '今日没有待签到预约' })}
      </div>`,
  };
};

/* ---------- 科室检查录入 ---------- */
MIS_PAGES.deptEntry = () => {
  const dept = state.mis.entryDept;
  const group = DB.deptItems.find((d) => d.dept === dept) || DB.deptItems[0];
  const done = state.mis.entryDone[dept];
  return {
    title: '科室检查结果录入', crumb: '体检业务',
    desc: '按科室加载检查项目（med_exam_package.exam_items 按 place 分组）→ 录入结果 → 提交',
    body: `
      <div class="grid c2">
        <div class="card">
          <div class="card-title">选择科室与体检人</div>
          <div class="field"><label>科室</label>
            <select class="select" onchange="App.entryDept(this.value)">
              ${DB.deptItems.map((d) => `<option ${d.dept === dept ? 'selected' : ''}>${d.dept}</option>`).join('')}
            </select></div>
          <div class="field mt12"><label>体检人（今日已签到）</label>
            <select class="select">
              ${DB.appointments.filter((a) => a.status === 2).map((a) => `<option>${esc(a.patientName)} · ${esc(a.appointmentNo)}</option>`).join('') || '<option>暂无已签到体检人</option>'}
            </select></div>
          <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
            <span>科室医生只看得到<strong>本人体检套餐内</strong>的项目，项目来源是套餐 exam_items 按 place 过滤。</span></div>
          <div class="card mt16" style="box-shadow:none;border:1px solid var(--line)">
            <div class="small muted">调流建议（当前科室）</div>
            ${(() => {
        const scores = DB.calcDeptScores().sort((a, b) => b.score - a.score);
        const cur = scores.find((s) => s.deptName === dept);
        return `<div class="mt8">当前科室分值 <b class="mono">${cur.score}</b> · 排队 ${cur.currentCount}/${cur.maxCapacity}</div>
              <div class="small muted mt8">系统推荐下一站：<b style="color:var(--brand)">${esc(scores.filter((s) => s.currentCount < s.maxCapacity)[0].deptName)}</b></div>`;
      })()}
          </div>
        </div>

        <div class="card">
          <div class="card-title">${esc(dept)} · 检查项目 <span class="hint">${group.items.length} 项</span>
            <span class="right">${done ? tag('已提交 ' + done, 'success') : tag('待录入', 'warn')}</span></div>
          <div class="table-wrap"><table>
            <thead><tr><th>项目编码</th><th>检查项</th><th>结果</th><th>单位</th><th>参考区间</th><th>判定</th></tr></thead>
            <tbody>
              ${group.items.map((it, i) => `<tr>
                <td class="mono small">${esc(it.code)}</td>
                <td class="strong">${esc(it.item)}</td>
                <td><input class="input" style="height:28px;width:110px" value="${esc(it.result)}" id="res-${i}" /></td>
                <td class="muted small">${esc(it.unit)}</td>
                <td class="small">${esc(it.standard)}</td>
                <td>${tag(it.flag, it.flag === '正常' ? 'success' : 'danger')}</td>
              </tr>`).join('')}
            </tbody>
          </table></div>
          <div class="btn-row mt12">
            <button class="btn primary" onclick="App.submitDeptEntry()">提交科室结果</button>
            <button class="btn" onclick="App.toastMsg('原型：暂存（写入 MongoDB 草稿）','')">暂存</button>
            <span class="small muted" style="align-self:center">提交后该科室完成，进入体检报告汇总</span>
          </div>
        </div>
      </div>`,
  };
};

/* ---------- 人员调流 ---------- */
MIS_PAGES.flow = () => {
  const auto = state.mis.flowAuto === null ? DB.config.auto_flow_regulation : state.mis.flowAuto;
  const scores = DB.calcDeptScores();
  const autoBest = [...scores].sort((a, b) => b.score - a.score)[0];
  const manualBest = [...scores].sort((a, b) => (b.priority - a.priority) || (a.weight - b.weight))[0];
  const size = 8;
  const page = Math.min(state.mis.flowPage, Math.max(1, Math.ceil(scores.length / size)));
  const slice = scores.slice((page - 1) * size, page * size);
  return {
    title: '人员调流', crumb: '体检业务',
    desc: '自动模式按科室分值排序推荐；手动模式按优先级 → 权重排序',
    body: `
      <div class="grid c3">
        <div class="stat"><div class="k">当前模式</div>
          <div class="v" style="font-size:20px">${auto ? '自动调流' : '手动调流'}</div>
          <div class="d">sys_config.auto_flow_regulation = <b class="mono">${auto}</b></div></div>
        <div class="stat"><div class="k">推荐科室（当前模式）</div>
          <div class="v" style="font-size:20px;color:var(--brand)">${esc(auto ? autoBest.deptName : manualBest.deptName)}</div>
          <div class="d">${auto ? `分值 ${autoBest.score}（权重 ${autoBest.weight} · 余 ${autoBest.maxCapacity - autoBest.currentCount}）` : `优先级 ${manualBest.priority} · 权重 ${manualBest.weight}`}</div></div>
        <div class="stat"><div class="k">在检人数 / 总承载</div>
          <div class="v">${DB.departments.reduce((s, d) => s + d.currentCount, 0)}<span class="small muted">/${DB.departments.reduce((s, d) => s + d.maxCapacity, 0)}</span></div>
          <div class="d">${DB.departments.filter((d) => d.currentCount >= d.maxCapacity).length} 个科室已满载</div></div>
      </div>

      <div class="card mt16">
        <div class="card-title">科室队列 <span class="hint">分值 = (本科权重 / 权重总和) × (最大承载 − 当前人数)</span>
          <span class="right">
            <button class="btn sm" onclick="App.flowToggle()">切换为${auto ? '手动' : '自动'}调流</button>
            <button class="btn sm primary" onclick="App.flowAdd()">＋ 新增科室</button>
          </span></div>
        ${tableWrap(
      ['科室', '当前人数 / 承载', '负载', '权重', '优先级', '信标 UUID', '科室分值', '推荐', '操作'],
      slice.map((d) => {
        const pct = Math.round(d.currentCount / d.maxCapacity * 100);
        const isRec = (auto ? autoBest : manualBest).deptName === d.deptName;
        return `<tr>
            <td class="strong">${esc(d.deptName)}</td>
            <td class="num">${d.currentCount} / ${d.maxCapacity}</td>
            <td style="width:130px"><div class="bar ${pct > 90 ? 'danger' : pct > 70 ? 'warn' : 'success'}"><i style="width:${Math.min(100, pct)}%"></i></div>
              <div class="small muted">${pct}%</div></td>
            <td class="num">${d.weight}</td>
            <td class="num">${d.priority}</td>
            <td class="mono small muted">${esc(d.beaconUuid.slice(0, 12))}…</td>
            <td class="num strong" style="color:${d.score >= 0 ? 'var(--success)' : 'var(--danger)'}">${d.score}</td>
            <td>${isRec ? tag('推荐', 'primary') : ''}</td>
            <td class="nowrap">
              <button class="btn sm" onclick="App.flowEdit(${d.id})">调整</button>
              <button class="btn sm" onclick="App.flowCount(${d.id}, 1)">+1</button>
              <button class="btn sm" onclick="App.flowCount(${d.id}, -1)">-1</button>
            </td>
          </tr>`;
      }), { empty: '暂无科室' })}
        ${pager(scores.length, page, size, 'misFlowPage')}
      </div>

      <div class="grid c2 mt16">
        <div class="card">
          <div class="card-title">自动调流算法 <span class="hint">权重驱动</span></div>
          <pre class="code"><span class="c">// 科室分值：分值越高 → 越该推荐（排队压力小、且能提升吞吐）</span>
<span class="k">score</span> = (weight / totalWeight) * (maxCapacity - currentCount)

<span class="c">// 例：外科 weight=5, 50 承载, 排队 30；眼科 weight=2, 50 承载, 排队 40；总权重 26</span>
外科 = (5/26) * (50-30) ≈ <span class="s">3.85</span>   ← 推荐
眼科 = (2/26) * (50-40) ≈ <span class="s">0.77</span></pre>
          <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
            <span>公式天然偏向权重大的科室：权重大的科室决定体检中心吞吐量，不能让它闲着。排队超载时分值为负，自动被排到最后。</span></div>
        </div>
        <div class="card">
          <div class="card-title">手动调流算法 <span class="hint">优先级驱动</span></div>
          <pre class="code"><span class="c">// 1) 先按 priority 降序（数字越大越优先）</span>
<span class="c">// 2) 优先级相同 → 按 weight 升序（权重小的单人耗时短，先做完更快离场）</span>
depts.sort((a, b) =&gt; (b.priority - a.priority) || (a.weight - b.weight))
recommend = depts[<span class="s">0</span>]</pre>
          <div class="note warn mt12" style="font-size:11.5px"><span class="i">!</span>
            <span>蓝牙信标（Beacon）负责位置感知：手机收到信标 UUID + 信号强度 → 上报 crm_customer_location → 刷新各科室 current_count，两种算法都基于这个实时人数。</span></div>
        </div>
      </div>`,
  };
};

/* ---------- 体检报告管理 ---------- */
MIS_PAGES.reports = () => {
  const kw = state.mis.reportKeyword.trim();
  const list = DB.reports.filter((r) => !kw || r.patientName.includes(kw) || r.reportId.includes(kw) || r.appointmentNo.includes(kw))
    .filter((r) => !state.mis.reportStatus || String(r.status) === state.mis.reportStatus);
  const size = 8;
  const page = Math.min(state.mis.reportPage, Math.max(1, Math.ceil(list.length / size)));
  const slice = list.slice((page - 1) * size, page * size);
  return {
    title: '体检报告管理', crumb: '体检业务',
    desc: '报告生成 = 汇总各科室结果 → POI 渲染模板 → 上传 MinIO → 写 med_exam_report',
    body: `
      <div class="card">
        <div class="filters">
          <div class="field" style="min-width:210px"><label>体检人 / 报告号 / 预约号</label>
            <input class="input" id="rep-kw" value="${esc(kw)}" onkeydown="if(event.key==='Enter')App.misReportSearch(this.value)" /></div>
          <div class="field"><label>报告状态</label>
            <select class="select" onchange="App.misReportStatus(this.value)">
              <option value="">全部</option>
              ${Object.entries(DICT.reportStatus).map(([k, v]) => `<option value="${k}" ${state.mis.reportStatus === k ? 'selected' : ''}>${v.text}</option>`).join('')}
            </select></div>
          <button class="btn" onclick="App.misReportSearch(document.getElementById('rep-kw').value)">查询</button>
          <button class="btn" onclick="App.misReportReset()">重置</button>
        </div>
        ${tableWrap(
      ['报告编号', '体检人', '预约编号', '体检日期', '状态', '文件', '快递单号', '操作'],
      slice.map((r) => `<tr>
          <td class="mono small">${esc(r.reportId)}</td>
          <td class="strong">${esc(r.patientName)}</td>
          <td class="mono small muted">${esc(r.appointmentNo)}</td>
          <td class="mono small">${esc(r.examDate)}</td>
          <td>${dictTag(DICT.reportStatus, r.status)}</td>
          <td class="small">${r.fileUrl ? '<a href="javascript:;">' + esc(r.fileUrl.split('/')[0]) + '/*.pdf</a>' : '<span class="muted">—</span>'}</td>
          <td class="mono small">${esc(r.expressNo || '—')}</td>
          <td class="nowrap">
            ${r.status === 1 ? `<button class="btn sm primary" onclick="App.genReport(${r.id})">生成报告</button>` : ''}
            ${r.status === 2 ? `<button class="btn sm" onclick="App.mailForm(${r.id})">录入运单</button>` : ''}
            ${r.status >= 2 ? `<button class="btn sm ghost" onclick="App.previewReport(${r.id})">预览</button>` : ''}
          </td>
        </tr>`), { empty: '没有符合条件的报告' })}
        ${pager(list.length, page, size, 'misReportPage')}
      </div>

      <div class="card mt16">
        <div class="card-title">报告状态机</div>
        <div class="flex items-center gap16" style="flex-wrap:wrap">
          ${[['1 未生成', 'mute', '体检完成自动建记录'], ['2 已生成', 'info', 'POI 生成 PDF + 上传 MinIO'],
        ['3 已邮寄', 'success', '录入顺丰单号 + 邮寄日期']].map(([t, cls, note], i) =>
          `<div style="display:flex;align-items:center;gap:10px">
              ${i ? '<span class="muted">→</span>' : ''}
              <div style="text-align:center">
                ${tag(t, cls)}
                <div class="small muted mt8" style="max-width:150px">${note}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>`,
  };
};

/* ---------- 促销规则 ---------- */
MIS_PAGES.promotions = () => {
  return {
    title: '促销规则', crumb: '商品与交易',
    desc: '规则内容为 QLExpress 表达式，运行时编译执行；被套餐引用的规则禁止删除',
    body: `
      <div class="card">
        <div class="card-title">规则列表 <span class="hint">promotion_rule</span>
          <span class="right"><button class="btn primary" onclick="App.promoForm()">＋ 新增规则</button></span></div>
        ${tableWrap(['ID', '规则名称', '备注', '引用套餐数', '表达式预览', '操作'],
      DB.promotions.map((r) => `<tr>
            <td class="num muted">${r.ruleId}</td>
            <td class="strong">${esc(r.ruleName)}</td>
            <td class="muted small" style="max-width:240px">${esc(r.remark)}</td>
            <td class="num">${r.usedBy.length ? r.usedBy.length : '<span class="muted">0</span>'}</td>
            <td class="mono small muted ellipsis" style="max-width:260px">${esc(r.ruleContent.replace(/\n/g, ' ').slice(0, 62))}…</td>
            <td class="nowrap">
              <button class="btn sm" onclick="App.promoForm(${r.ruleId})">编辑</button>
              <button class="btn sm danger" onclick="App.promoDelete(${r.ruleId})">删除</button>
            </td>
          </tr>`))}
      </div>

      <div class="grid c2 mt16">
        <div class="card">
          <div class="card-title">规则内容示例 <span class="hint">双人同行折扣</span></div>
          <pre class="code">p = new BigDecimal(price);
n = new BigDecimal(number);
result = new BigDecimal(number/2)
            .multiply(new BigDecimal(<span class="s">"0.5"</span>))
            .multiply(p)
            .multiply(new BigDecimal(<span class="s">"2"</span>))
        .add(new BigDecimal(number%2).multiply(p));</pre>
        </div>
        <div class="card">
          <div class="card-title">为什么用规则引擎</div>
          <ul class="small" style="color:var(--ink-2);line-height:2;padding-left:18px;margin:0">
            <li>促销策略运营可配，不需要发版</li>
            <li>QLExpress 轻量、可热加载、支持 Java 语法子集</li>
            <li>规则与商品解耦：一个规则可被多个套餐引用</li>
            <li>删除前需校验引用关系，避免商品挂空规则</li>
          </ul>
        </div>
      </div>`,
  };
};

/* ---------- 预约限流日历 ---------- */
MIS_PAGES.limit = () => {
  const cal = DB.limitCalendar;
  const total = cal.reduce((s, d) => s + d.actualCount, 0);
  return {
    title: '预约限流日历', crumb: '商品与交易',
    desc: '60 天滚动窗口写入 Redis 缓存，每天 0 点定时任务追加第 61 天',
    body: `
      <div class="grid c3">
        <div class="stat"><div class="k">窗口长度</div><div class="v" style="font-size:20px">60 天</div>
          <div class="d">Redis 缓存 + MySQL 双写</div></div>
        <div class="stat"><div class="k">今日剩余名额</div><div class="v">${cal[0].maxLimit - cal[0].actualCount}</div>
          <div class="d">上限 ${cal[0].maxLimit} · 已约 ${cal[0].actualCount}</div></div>
        <div class="stat"><div class="k">窗口内累计预约</div><div class="v">${total}</div>
          <div class="d">已满天数 ${cal.filter((d) => d.isFull).length} 天</div></div>
      </div>
      <div class="card mt16">
        <div class="card-title">日历视图 <span class="hint">点击某天可调整该日名额（原型：仅提示）</span></div>
        <div style="display:grid;grid-template-columns:repeat(10,1fr);gap:6px">
          ${cal.map((d) => {
      const pct = Math.round(d.actualCount / d.maxLimit * 100);
      const bg = d.isFull ? 'var(--danger-light)' : pct > 85 ? 'var(--warn-light)' : pct > 50 ? 'var(--brand-light)' : '#f7f9fc';
      const color = d.isFull ? 'var(--danger)' : pct > 85 ? 'var(--warn)' : 'var(--ink-2)';
      return `<div onclick="App.toastMsg('${d.date}：已约 ${d.actualCount}/${d.maxLimit}','')"
          style="background:${bg};border-radius:8px;padding:8px 6px;text-align:center;cursor:pointer;border:1px solid rgba(0,0,0,.03)">
          <div style="font-size:11px;color:var(--ink-3)">${d.date.slice(5)}</div>
          <div style="font-weight:700;color:${color};font-size:13px">${d.actualCount}</div>
          <div style="font-size:10px;color:${color}">${d.isFull ? '已满' : '余' + (d.maxLimit - d.actualCount)}</div>
        </div>`;
    }).join('')}
        </div>
        <div class="note mt16" style="font-size:12px"><span class="i">ⓘ</span>
          <span><b>防超卖三道闸：</b>① 前端仅展示有余额日期（弱校验）② Redis Lua 脚本原子校验并预扣名额（强校验）③ DB 唯一约束 <code>idx_appointment_date</code> + 事务内二次校验（兜底）。</span></div>
      </div>`,
  };
};

/* ---------- 用户与权限 ---------- */
MIS_PAGES.users = () => {
  return {
    title: '用户与权限', crumb: '系统',
    desc: 'sys_user / sys_role / sys_permission 三角色权限模型，权限码形如 ORDER_MGT:MODIFY',
    body: `
      <div class="card">
        <div class="card-title">系统用户 <span class="hint">sys_user</span>
          <span class="right"><button class="btn primary" onclick="App.toastMsg('原型：新增员工表单','')">＋ 新增用户</button></span></div>
        ${tableWrap(['ID', '登录名', '姓名', '性别', '手机', '部门', '角色', '状态', '入职日期', '操作'],
      state.mis.userPage === 1 ? DB.users.map((u) => `<tr>
            <td class="num muted">${u.userId}</td>
            <td class="mono">${esc(u.username)}</td>
            <td class="strong">${esc(u.realName)}</td>
            <td class="muted">${esc(u.gender)}</td>
            <td class="mono small">${maskPhone(u.mobile)}</td>
            <td>${esc(u.deptName)}</td>
            <td class="small">${u.roleIds.map((id) => esc((DB.roles.find((r) => r.roleId === id) || {}).roleName || id)).join('、')}</td>
            <td>${dictTag(DICT.userStatus, u.userStatus)}</td>
            <td class="mono small">${esc(u.hireDate)}</td>
            <td class="nowrap"><button class="btn sm" onclick="App.toastMsg('原型：编辑用户','')">编辑</button>
              <button class="btn sm" onclick="App.toastMsg('原型：重置密码','')">重置密码</button></td>
          </tr>`) : [])}
      </div>

      <div class="grid c2 mt16">
        <div class="card">
          <div class="card-title">角色 <span class="hint">sys_role</span></div>
          ${tableWrap(['ID', '角色名', '编码', '说明'], DB.roles.map((r) => `<tr>
            <td class="num muted">${r.roleId}</td><td class="strong">${esc(r.roleName)}</td>
            <td class="mono small">${esc(r.roleCode)}</td><td class="muted small">${esc(r.remark)}</td></tr>`))}
        </div>
        <div class="card">
          <div class="card-title">权限码矩阵 <span class="hint">sys_permission · 模块 × 操作</span></div>
          ${tableWrap(['模块', '新增', '删除', '修改', '查询'], [
        ['角色管理 ROLE_MGT', '✓', '✓', '✓', '✓'],
        ['用户管理 USER_MGT', '✓', '✓', '✓', '✓'],
        ['套餐管理 CHECKUP_PKG', '✓', '✓', '✓', '✓'],
        ['订单管理 ORDER_MGT', '✓', '仅超管', '✓', '✓'],
        ['促销规则 PROMOTION', '✓', '✓', '✓', '✓'],
        ['客户档案 CLIENT_ARCHIVE', '✓', '✓', '✓', '✓'],
        ['客服 CUSTOMER_SERVICE', '✓', '—', '✓', '✓'],
      ].map((r) => `<tr>${r.map((c, i) => `<td class="${i ? 't-center' : 'strong'} small">${c}</td>`).join('')}</tr>`))}
        </div>
      </div>`,
  };
};

/* ---------- 组织架构 ---------- */
MIS_PAGES.org = () => ({
  title: '组织架构', crumb: '系统',
  desc: '门店/部门字典，用于员工归属与体检科室统计口径',
  body: `
    <div class="card">
      <div class="card-title">部门列表 <span class="hint">sys_department</span></div>
      ${tableWrap(['ID', '部门名称', '联系电话', '邮箱'], DB.departmentsOrg.map((d) => `<tr>
        <td class="num muted">${d.id}</td><td class="strong">${esc(d.deptName)}</td>
        <td class="mono small">${esc(d.telephone)}</td><td class="small muted">${esc(d.email)}</td></tr>`))}
    </div>
    <div class="card mt16">
      <div class="card-title">体检科室 <span class="hint">med_department_flow · 14 个科室</span></div>
      ${tableWrap(['ID', '科室', '承载量', '权重', '优先级', '信标 UUID'],
    DB.departments.map((d) => `<tr>
        <td class="num muted">${d.id}</td><td class="strong">${esc(d.deptName)}</td>
        <td class="num">${d.maxCapacity}</td><td class="num">${d.weight}</td><td class="num">${d.priority}</td>
        <td class="mono small muted">${esc(d.beaconUuid)}</td></tr>`))}
    </div>`,
});

/* ---------- 系统配置 ---------- */
MIS_PAGES.config = () => ({
  title: '系统配置', crumb: '系统',
  desc: 'sys_config 键值对，修改即时生效（部分需要刷新缓存）',
  body: `
    <div class="card" style="max-width:720px">
      <div class="card-title">业务参数</div>
      <div class="field"><label>每日可预约体检人数上限（appointment_number）</label>
        <input class="input" id="cfg-num" value="${DB.config.appointment_number}" /></div>
      <div class="field mt16"><label>是否开启自动调流（auto_flow_regulation）</label>
        <select class="select" id="cfg-auto">
          <option value="false" ${!DB.config.auto_flow_regulation ? 'selected' : ''}>false（手动调流）</option>
          <option value="true" ${DB.config.auto_flow_regulation ? 'selected' : ''}>true（自动调流）</option>
        </select></div>
      <div class="field mt16"><label>开放分院</label>
        <input class="input" value="${esc(DB.config.openCity)}" /></div>
      <div class="btn-row mt24">
        <button class="btn primary" onclick="App.saveConfig()">保存配置</button>
        <button class="btn" onclick="App.toastMsg('原型：配置已重新载入','')">重新载入</button>
      </div>
      <div class="note mt16" style="font-size:11.5px"><span class="i">ⓘ</span>
        <span>修改「每日上限」只影响<strong>未来新增</strong>的限流日历，不会回写已存在的 60 天缓存 —— 这是刻意设计，避免运营误操作让已售名额失效。</span></div>
    </div>`,
});

/* ---------- 客服工作台（MIS） ---------- */
MIS_PAGES.im = () => ({
  title: '客服工作台', crumb: '系统',
  desc: '腾讯云 IM：客户首次咨询时后端自动创建 IM 账号并写入 crm_customer_im',
  body: `
    <div class="grid c2" style="grid-template-columns:280px 1fr">
      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:14px 16px;border-bottom:1px solid var(--line);font-weight:600">会话列表</div>
        ${DB.customers.map((c, i) => `<div style="display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid #f4f6fa;${i === 1 ? 'background:var(--brand-light)' : ''}">
          <div style="width:32px;height:32px;border-radius:9px;background:#eef1f6;display:grid;place-items:center;flex:0 0 32px;font-size:12px">${esc(c.customerName[0])}</div>
          <div style="flex:1;min-width:0">
            <div class="flex between"><span class="strong small">${esc(c.customerName)}</span><span class="small muted">09:15</span></div>
            <div class="small muted ellipsis">${i === 1 ? '纸质报告能寄家里吗？' : '咨询体检套餐…'}</div>
          </div>
        </div>`).join('')}
      </div>
      <div class="card" style="padding:0;display:flex;flex-direction:column;min-height:460px">
        <div style="padding:14px 18px;border-bottom:1px solid var(--line);font-weight:600">李慧敏
          <span class="tag success" style="margin-left:8px">在线</span></div>
        <div style="flex:1;padding:16px 18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto">
          ${DB.imMessages.map((m) => `<div style="display:flex;gap:8px;${m.from === 'agent' ? 'flex-direction:row-reverse' : ''}">
            <div style="width:30px;height:30px;border-radius:9px;background:${m.from === 'agent' ? 'var(--brand-light)' : '#eef1f6'};display:grid;place-items:center;flex:0 0 30px;font-size:12px">${m.from === 'agent' ? '客' : '李'}</div>
            <div style="max-width:70%">
              <div class="small muted" style="text-align:${m.from === 'agent' ? 'right' : 'left'}">${esc(m.name)} · ${esc(m.time)}</div>
              <div style="background:${m.from === 'agent' ? 'var(--brand)' : '#f4f6fa'};color:${m.from === 'agent' ? '#fff' : 'var(--ink-1)'};padding:9px 12px;border-radius:10px;margin-top:3px;font-size:13px">${esc(m.text)}</div>
            </div></div>`).join('')}
        </div>
        <div style="border-top:1px solid var(--line);padding:12px 16px;display:flex;gap:10px">
          <input class="input" style="flex:1" placeholder="输入回复…" />
          <button class="btn primary" onclick="App.toastMsg('原型：消息已发送（腾讯云 IM）','success')">发送</button>
        </div>
      </div>
    </div>`,
});

/* ============================================================
 * 交互动作（App.*）
 * ========================================================== */
const App = {
  /* --- 路由 --- */
  go(path) { go(path); },
  back(to) { go('c/' + (to || 'home')); },
  switchMode(m) {
    if (m === 'c') go('c/home'); else go('mis/dashboard');
  },
  toastMsg(msg, cls) { toast(msg, cls || ''); },
  closeModal,

  /* --- MIS 登录（F-M01） --- */
  showLogin() {
    let root = $('#login-root');
    if (!root) { root = document.createElement('div'); root.id = 'login-root'; document.body.appendChild(root); }
    root.innerHTML = `<div class="login-wrap">
      <div class="login-card">
        <h2>MIS 运营后台</h2>
        <div class="sub">美年大健康体检预约中心 · 员工账号登录</div>
        <div class="field"><label>登录名</label><input class="input" id="lg-user" value="admin" /></div>
        <div class="field"><label>密码</label><input class="input" type="password" id="lg-pwd" value="123456" /></div>
        <div class="field"><label>角色（原型演示权限差异）</label>
          <select class="select" id="lg-role">
            ${DB.roles.map((r) => `<option value="${r.roleId}">${esc(r.roleName)} · ${esc(r.roleCode)}</option>`).join('')}
          </select></div>
        <button class="btn lg primary" onclick="App.doLogin()">登 录</button>
        <div class="small muted mt12" style="line-height:1.7">
          演示账号：admin / 123456（超管）<br>
          真实实现：BCrypt 校验 → 签发 JWT（含 role_ids 与权限码）→ 接口级鉴权
        </div>
        <div class="flex mt16" style="gap:8px">
          <button class="btn sm" onclick="App.closeLogin()">返回演示</button>
          <button class="btn sm danger" onclick="App.showLoginHint()">测离职账号</button>
        </div>
      </div>
    </div>`;
  },
  closeLogin() { const r = $('#login-root'); if (r) r.innerHTML = ''; },
  showLoginHint() {
    toast('zs_li（周倩）user_status=2 已离职，登录被拒绝：账号已停用', 'danger');
  },
  doLogin() {
    const u = ($('#lg-user') || {}).value || '';
    const p = ($('#lg-pwd') || {}).value || '';
    if (!u || !p) return toast('请输入账号与密码', 'danger');
    if (u === 'admin' && p === '123456') {
      const roleId = Number(($('#lg-role') || {}).value || 0);
      const role = DB.roles.find((r) => r.roleId === roleId) || DB.roles[0];
      state.mis.roleId = roleId;
      App.closeLogin();
      toast(`登录成功：${role.roleName}（权限码已注入）`, 'success');
      render();
    } else {
      toast('账号或密码错误（演示：admin / 123456）', 'danger');
    }
  },

  /* --- C 端 --- */
  cSearch(kw) { state.c.keyword = kw || ''; state.c.listPage = 1; go('c/list'); },
  cClearFilter() { state.c.keyword = ''; state.c.catId = 0; state.c.listPage = 1; go('c/list'); },
  cListPage(p) { state.c.listPage = Math.max(1, p); render(); },
  cQty(q) { state.c.qty = Math.min(9, Math.max(1, q)); render(); },
  cOrderTab(t) { state.c.orderTab = t; render(); },

  submitOrder() {
    const name = ($('#f-name') || {}).value || '';
    const idCard = ($('#f-idcard') || {}).value || '';
    const phone = ($('#f-phone') || {}).value || '';
    const address = ($('#f-addr') || {}).value || '';
    const company = ($('#f-company') || {}).value || '';
    if (name.length < 2 || name.length > 10) return toast('姓名需 2-10 个字', 'danger');
    if (!/^\d{17}[\dXx]$/.test(idCard)) return toast('身份证号需为 18 位（末位可为 X）', 'danger');
    if (!/^1[3-9]\d{9}$/.test(phone)) return toast('手机号格式不正确', 'danger');
    if (address.length < 6) return toast('请填写完整的报告邮寄地址', 'danger');
    state.c.form = { name, idCard, phone, address, company };

    const pkg = DB.packages.find((p) => p.id === state.c.pkgId);
    const q = DB.quote(pkg.id, state.c.qty);
    const order = {
      orderId: 202600 + DB.orders.length + 1,
      outTradeNo: uid('MN'), customerId: 1, customerName: '王超伟',
      goodsId: pkg.id, goodsTitle: pkg.name, goodsPrice: pkg.currentPrice, quantity: q.qty,
      totalAmount: q.amount, transactionId: null, orderStatus: 1,
      snapshotId: uid('SNP-'), createTime: '2026-12-27 09:41:00', createDate: today(),
      appointmentNo: null,
    };
    DB.orders.unshift(order);
    state.c.payOrderId = order.orderId;
    state.c.lastOrderId = order.orderId;
    toast('订单已创建，请在 15 分钟内完成支付', 'success');
    go('c/pay', { oid: order.orderId });
  },

  paySuccess(orderId) {
    const o = DB.orders.find((x) => x.orderId === orderId);
    if (!o) return;
    o.orderStatus = 3;
    o.transactionId = uid('420000');
    toast('支付成功', 'success');
    state.c.lastOrderId = orderId;
    go('c/appointment');
  },

  startAppoint(orderId) { state.c.lastOrderId = orderId; go('c/appointment'); },
  pickDate(d) { state.c.form.appointmentDate = d; render(); },

  submitAppointment(date) {
    if (!date) return toast('请选择到店日期', 'danger');
    const cal = DB.limitCalendar.find((c) => c.date === date);
    if (cal && cal.isFull) return toast('该日期名额已满，请选择其他日期', 'danger');
    const orderId = state.c.lastOrderId || state.c.payOrderId;
    const o = DB.orders.find((x) => x.orderId === orderId);
    if (!o) return toast('未找到对应订单', 'danger');
    const f = state.c.form;
    const ap = {
      id: DB.appointments.length + 1,
      appointmentNo: uid('AP'),
      orderId: o.orderId,
      appointmentDate: date,
      patientName: f.name || '待补录',
      gender: '男',
      idCardNo: f.idCard || '',
      birthDate: '1990-01-01',
      phone: f.phone || '',
      address: f.address || '',
      company: f.company || '',
      status: 1, checkinTime: null, createTime: '2026-12-27 09:42:00',
    };
    DB.appointments.unshift(ap);
    o.orderStatus = 5;
    o.appointmentNo = ap.appointmentNo;
    if (cal) cal.actualCount += 1, cal.isFull = cal.actualCount >= cal.maxLimit;
    toast('预约成功，请按时到店', 'success');
    go('c/orderDetail', { id: o.orderId });
    state.c.orderId = o.orderId;
  },

  cancelOrder(orderId) {
    const o = DB.orders.find((x) => x.orderId === orderId);
    if (!o) return;
    if (o.orderStatus !== 1) return toast('仅未付款订单可取消', 'danger');
    o.orderStatus = 2;
    toast('订单已关闭', '');
    render();
  },

  cDoCheckin() {
    const idCard = ((($('#c-idcard') || {}).value) || '').trim();
    if (!/^\d{17}[\dXx]$/.test(idCard)) return toast('请刷身份证或输入 18 位身份证号', 'danger');
    state.c.checkinIdCard = idCard;
    const ap = DB.appointments.find((a) => a.idCardNo.toUpperCase() === idCard.toUpperCase() && a.appointmentDate === today());
    if (!ap) {
      state.c.checkinResult = { code: 0, text: '核验失败：未查到今日预约', detail: '请确认是否预约了今天、或到前台人工处理。' };
    } else if (ap.status >= 2) {
      state.c.checkinResult = { code: -1, text: '核验通过，但此前已签到', detail: `签到时间 ${ap.checkinTime}，可直接进入体检流程。`, appointment: ap };
    } else {
      state.c.checkinResult = { code: 1, text: '核验通过，可以办理签到', detail: '请确认体检人信息无误后点击确认签到。', appointment: ap };
    }
    render();
  },

  cConfirmCheckin(id) {
    const ap = DB.appointments.find((a) => a.id === id);
    if (!ap) return;
    ap.status = 2;
    ap.checkinTime = '2026-12-27 09:43:12';
    toast('签到成功，请按导检单路线体检', 'success');
    state.c.checkinResult = { code: -1, text: '核验通过，但此前已签到', detail: `签到时间 ${ap.checkinTime}`, appointment: ap };
    render();
  },

  mailReportFromC(id) {
    const r = DB.reports.find((x) => x.id === id);
    const ap = DB.appointments.find((a) => a.id === r.appointmentId) || {};
    openModal('申请纸质报告邮寄',
      `<div class="field"><label>收件人</label><input class="input" id="m-rn" value="${esc(r.patientName)}" /></div>
       <div class="field mt12"><label>联系电话</label><input class="input" id="m-rp" value="${esc(maskPhone(ap.phone || ''))}" /></div>
       <div class="field mt12"><label>收件地址</label><input class="input" id="m-ra" value="${esc(ap.address || '')}" /></div>
       <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
         <span>提交后由 MIS 端「体检报告管理 → 录入运单」回填顺丰单号，状态置为已邮寄。</span></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.toastMsg('邮寄申请已提交，客服将在 1 个工作日内处理','success');App.closeModal()">提交申请</button>`);
  },

  /* --- MIS：套餐 --- */
  misPkgSearch(kw) { state.mis.pkgKeyword = kw || ''; state.mis.pkgPage = 1; render(); },
  misPkgType(t) { state.mis.pkgType = t; state.mis.pkgPage = 1; render(); },
  misPkgStatus(s) { state.mis.pkgStatus = s; state.mis.pkgPage = 1; render(); },
  misPkgReset() { state.mis.pkgKeyword = ''; state.mis.pkgType = ''; state.mis.pkgStatus = ''; state.mis.pkgPage = 1; render(); },
  misPkgPage(p) { state.mis.pkgPage = Math.max(1, p); render(); },

  pkgToggle(id) {
    const p = DB.packages.find((x) => x.id === id);
    p.status = p.status === 1 ? 0 : 1;
    toast(p.status === 1 ? '套餐已上架' : '套餐已下架（C 端不再展示）', 'success');
    render();
  },

  pkgForm(id) {
    const p = id ? DB.packages.find((x) => x.id === id) : null;
    openModal(p ? `编辑套餐 · ${esc(p.name)}` : '新增体检套餐', `
      <div class="grid c2" style="gap:14px">
        <div class="field"><label>套餐编码</label><input class="input" value="${esc(p ? p.code : '')}" placeholder="系统生成或手填" /></div>
        <div class="field"><label>套餐名称</label><input class="input" value="${esc(p ? p.name : '')}" /></div>
        <div class="field"><label>套餐类型</label><select class="select">
          ${['不限', '父母体检', '入职体检', '职场白领', '个人高端', '中青年体检'].map((t) => `<option ${p && p.type === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select></div>
        <div class="field"><label>所属分类</label><select class="select">
          ${DB.categories.map((c) => `<option value="${c.id}" ${p && p.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select></div>
        <div class="field"><label>原价</label><input class="input" value="${p ? p.originalPrice : ''}" /></div>
        <div class="field"><label>现价</label><input class="input" value="${p ? p.currentPrice : ''}" /></div>
        <div class="field"><label>关联促销规则</label><select class="select">
          <option value="">不参与</option>
          ${DB.promotions.map((r) => `<option value="${r.ruleId}" ${p && p.promotionId === r.ruleId ? 'selected' : ''}>${esc(r.ruleName)}</option>`).join('')}
        </select></div>
        <div class="field"><label>上架状态</label><select class="select">
          <option value="1" ${!p || p.status === 1 ? 'selected' : ''}>上架</option>
          <option value="0" ${p && p.status === 0 ? 'selected' : ''}>下架</option>
        </select></div>
      </div>
      <div class="field mt12"><label>套餐描述（≤200 字）</label>
        <textarea class="input" rows="2">${esc(p ? p.desc : '')}</textarea></div>
      <div class="field mt12"><label>封面图</label>
        <div style="display:flex;gap:12px;align-items:center">
          <div style="width:96px;height:96px;border-radius:8px;${p ? coverStyle(p.id) : 'background:#f0f3f7'};display:grid;place-items:center;color:#fff;font-size:11px">${p ? coverLabel(p) : '未上传'}</div>
          <div>
            <button class="btn sm" onclick="App.toastMsg('原型：上传到 MinIO，返回预签名 URL','')">上传图片</button>
            <div class="small muted mt8">建议 800×800，≤ 2MB；存储路径 front/goods/*.jpg</div>
          </div>
        </div></div>
      <div class="field mt12"><label>检查项目（科室检查 / 实验室 / 医技 / 其他）</label>
        <textarea class="input" rows="3" placeholder="每行一条：项目名|项目说明">${p ? [...p.departmentExam, ...p.labExam, ...p.medicalExam, ...p.otherExam].map((i) => `${i.title}|${i.content}`).join('\n') : ''}</textarea></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.toastMsg('原型：已保存套餐（真实环境写 med_exam_package + 校验 md5_hash）','success');App.closeModal()">保存</button>`, 720);
  },

  /* --- MIS：订单 --- */
  misOrderSearch(kw) { state.mis.orderKeyword = kw || ''; state.mis.orderPage = 1; render(); },
  misOrderStatus(s) { state.mis.orderStatus = s; state.mis.orderPage = 1; render(); },
  misOrderReset() { state.mis.orderKeyword = ''; state.mis.orderStatus = ''; state.mis.orderPage = 1; render(); },
  misOrderPage(p) { state.mis.orderPage = Math.max(1, p); render(); },
  orderExpand(id) { state.mis.orderExpand = state.mis.orderExpand === id ? null : id; render(); },

  orderPreview(id) {
    const o = DB.orders.find((x) => x.orderId === id);
    const pkg = DB.packages.find((p) => p.id === o.goodsId);
    openModal('订单商品快照预览', `
      <div class="note"><span class="i">ⓘ</span><span>预览的是<strong>下单时的快照</strong>（${esc(o.snapshotId)}），不是当前商品库，保证历史订单可追溯。</span></div>
      <div class="mt16" style="display:flex;gap:14px">
        <div style="width:110px;height:110px;border-radius:10px;${coverStyle(o.goodsId)};display:grid;place-items:center;color:#fff;font-size:12px;flex:0 0 110px">${coverLabel(pkg || { name: o.goodsTitle })}</div>
        <div style="flex:1">
          <div class="strong">${esc(o.goodsTitle)}</div>
          <div class="small muted mt8">${esc((pkg || {}).desc || '')}</div>
          <div class="mt8"><b style="color:#e0483a;font-size:18px">¥${o.goodsPrice.toFixed(2)}</b>
            <span class="small muted">× ${o.quantity} = ¥${o.totalAmount.toFixed(2)}</span></div>
        </div>
      </div>
      ${pkg ? `<div class="mt16 small" style="line-height:1.9;color:var(--ink-2)">
        <b>科室检查：</b>${pkg.departmentExam.map((i) => esc(i.title)).join('、')}<br>
        <b>实验室检查：</b>${pkg.labExam.map((i) => esc(i.title)).join('、')}<br>
        <b>医技检查：</b>${pkg.medicalExam.map((i) => esc(i.title)).join('、')}
      </div>` : ''}`,
      `<button class="btn" onclick="App.closeModal()">关闭</button>`);
  },

  syncPay(id) {
    const o = DB.orders.find((x) => x.orderId === id);
    openModal('同步付款结果', `
      <div class="note warn"><span class="i">!</span>
        <span>客户已支付但回调丢失时使用。系统将主动向微信支付查询 <code>${esc(o.outTradeNo)}</code> 的实际状态并回写订单。</span></div>
      <div class="mt16 small muted">适用场景：订单被定时任务误判为超时关闭，但支付平台显示已支付。</div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.doPaymentSync(${id})">确认查询并更新</button>`);
  },
  doPaymentSync(id) {
    const o = DB.orders.find((x) => x.orderId === id);
    o.orderStatus = 3;
    o.transactionId = o.transactionId || uid('420000');
    closeModal(); toast('查询成功：已支付，订单状态更新为「已付款」', 'success'); render();
  },

  offlineRefund(id) {
    const o = DB.orders.find((x) => x.orderId === id);
    openModal('线下退款确认', `
      <div class="note warn"><span class="i">!</span>
        <span>用于「原路退回失败」（如银行卡注销）。请确认财务已通过网银完成转账，再执行本操作。</span></div>
      <div class="mt16">
        <div class="small muted">订单号</div><div class="mono">${esc(o.outTradeNo)}</div>
        <div class="small muted mt8">退款金额</div><div class="strong" style="color:#e0483a">¥${o.totalAmount.toFixed(2)}</div>
      </div>
      <div class="field mt12"><label>退款说明（写日志备注）</label><input class="input" placeholder="如：客户银行卡注销，已网银转账" /></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn danger" onclick="App.doOfflineRefund(${id})">确认已线下退款</button>`);
  },
  doOfflineRefund(id) {
    const o = DB.orders.find((x) => x.orderId === id);
    o.orderStatus = 4;
    o.outRefundNo = uid('RF');
    o.refundTime = '2026-12-27 09:45:00';
    o.refundDate = today();
    closeModal(); toast('订单已标记为已退款', 'success'); render();
  },

  orderDelete(id) {
    openModal('删除订单', `
      <div class="note danger"><span class="i">✕</span>
        <span>该操作仅用于清理调试数据，<strong>仅超级管理员可执行</strong>，且会写入操作日志。</span></div>
      <div class="mt16 small muted">确认删除订单 ${esc((DB.orders.find((o) => o.orderId === id) || {}).outTradeNo || '')}？</div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn danger" onclick="App.doDeleteOrder(${id})">确认删除</button>`);
  },
  doDeleteOrder(id) {
    const i = DB.orders.findIndex((o) => o.orderId === id);
    if (i > -1) DB.orders.splice(i, 1);
    closeModal(); toast('订单已删除', ''); render();
  },

  /* --- MIS：预约 --- */
  misApSearch(kw) { state.mis.apKeyword = kw || ''; state.mis.apPage = 1; render(); },
  misApStatus(s) { state.mis.apStatus = s; state.mis.apPage = 1; render(); },
  misApDate(d) { state.mis.apDate = d; state.mis.apPage = 1; render(); },
  misApReset() { state.mis.apKeyword = ''; state.mis.apStatus = ''; state.mis.apDate = ''; state.mis.apPage = 1; render(); },
  misApPage(p) { state.mis.apPage = Math.max(1, p); render(); },

  apDetail(id) {
    const a = DB.appointments.find((x) => x.id === id);
    const o = DB.orders.find((x) => x.orderId === a.orderId) || {};
    openModal('预约详情 · ' + esc(a.appointmentNo), `
      <div class="grid c2" style="gap:10px">
        ${[['体检人', a.patientName], ['性别 / 年龄', a.gender + ' / ' + ageOf(a.birthDate) + ' 岁'],
        ['身份证', a.idCardNo], ['联系电话', a.phone], ['到店日期', a.appointmentDate],
        ['状态', DICT.appointmentStatus[a.status].text], ['签到时间', a.checkinTime || '—'],
        ['关联订单', o.outTradeNo || '—'], ['套餐', o.goodsTitle || '—'], ['工作单位', a.company || '—']]
      .map(([k, v]) => `<div><div class="small muted">${k}</div><div class="strong small">${esc(v)}</div></div>`).join('')}
      </div>
      <div class="mt16"><div class="small muted">邮寄地址</div><div class="small">${esc(a.address)}</div></div>`,
      `<button class="btn" onclick="App.closeModal()">关闭</button>`);
  },

  apCheckin(id) {
    const a = DB.appointments.find((x) => x.id === id);
    a.status = 2; a.checkinTime = '2026-12-27 09:46:00';
    toast(`${a.patientName} 签到成功`, 'success'); render();
  },
  apCancel(id) {
    const a = DB.appointments.find((x) => x.id === id);
    a.status = 4;
    toast('预约已取消，名额已释放', ''); render();
  },

  /* --- MIS：核验台 --- */
  misDoCheckin() {
    const idCard = ((($('#mis-idcard') || {}).value) || '').trim();
    if (!idCard) return toast('请先刷身份证', 'danger');
    state.mis.checkinIdCard = idCard;
    const ap = DB.appointments.find((a) => a.idCardNo.toUpperCase() === idCard.toUpperCase() && a.appointmentDate === today());
    if (!ap) state.mis.checkinResult = { code: 0, text: '核验失败：未查到今日预约' };
    else if (ap.status >= 2) state.mis.checkinResult = { code: -1, text: '核验通过，但此前已签到', appointment: ap };
    else state.mis.checkinResult = { code: 1, text: '核验通过，可以办理签到', appointment: ap };
    render();
  },
  misSimulateCard() {
    const ap = DB.appointments.find((a) => a.appointmentDate === today() && a.status === 1);
    if (!ap) return toast('今天没有待签到的预约', 'danger');
    state.mis.checkinIdCard = ap.idCardNo;
    App.misDoCheckin();
  },
  misToggleCam() { state.mis.checkinPhotos = !state.mis.checkinPhotos; render(); },
  misFaceCompare() {
    toast('人脸比对：相似度 97.4%，通过（腾讯云人脸识别）', 'success');
  },

  /* --- MIS：科室录入 --- */
  entryDept(d) { state.mis.entryDept = d; render(); },
  submitDeptEntry() {
    const dept = state.mis.entryDept;
    state.mis.entryDone[dept] = '09:47';
    toast(`${dept} 结果已提交，可继续下一科室`, 'success');
    render();
  },

  /* --- MIS：调流 --- */
  misFlowPage(p) { state.mis.flowPage = Math.max(1, p); render(); },
  flowToggle() {
    const auto = state.mis.flowAuto === null ? DB.config.auto_flow_regulation : state.mis.flowAuto;
    state.mis.flowAuto = !auto;
    DB.config.auto_flow_regulation = !auto;
    toast('已切换为' + (!auto ? '自动' : '手动') + '调流', 'success');
    render();
  },
  flowCount(id, delta) {
    const d = DB.departments.find((x) => x.id === id);
    d.currentCount = Math.max(0, d.currentCount + delta);
    render();
  },
  flowEdit(id) {
    const d = DB.departments.find((x) => x.id === id);
    openModal('调整科室参数 · ' + esc(d.deptName), `
      <div class="grid c2" style="gap:14px">
        <div class="field"><label>科室名称</label><input class="input" id="e-name" value="${esc(d.deptName)}" /></div>
        <div class="field"><label>最大承载人数</label><input class="input" id="e-cap" value="${d.maxCapacity}" /></div>
        <div class="field"><label>权重（1-10，越大越耗时）</label><input class="input" id="e-weight" value="${d.weight}" /></div>
        <div class="field"><label>优先级（0-9，手动调流用）</label><input class="input" id="e-priority" value="${d.priority}" /></div>
        <div class="field"><label>当前排队人数</label><input class="input" id="e-count" value="${d.currentCount}" /></div>
        <div class="field"><label>信标 UUID</label><input class="input mono" value="${esc(d.beaconUuid)}" readonly /></div>
      </div>
      <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
        <span>权重改动会立刻影响自动调流的分值排序，请与现场护士长核对后再改。</span></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.doFlowSave(${id})">保存</button>`);
  },
  doFlowSave(id) {
    const d = DB.departments.find((x) => x.id === id);
    d.deptName = ($('#e-name') || {}).value || d.deptName;
    d.maxCapacity = Number(($('#e-cap') || {}).value) || d.maxCapacity;
    d.weight = Number(($('#e-weight') || {}).value) || d.weight;
    d.priority = Number(($('#e-priority') || {}).value) || 0;
    d.currentCount = Number(($('#e-count') || {}).value) || 0;
    closeModal(); toast('科室参数已更新', 'success'); render();
  },
  flowAdd() {
    openModal('新增科室', `
      <div class="grid c2" style="gap:14px">
        <div class="field"><label>科室名称</label><input class="input" id="n-name" placeholder="如：眼科检查" /></div>
        <div class="field"><label>最大承载人数</label><input class="input" id="n-cap" value="50" /></div>
        <div class="field"><label>权重</label><input class="input" id="n-weight" value="3" /></div>
        <div class="field"><label>优先级</label><input class="input" id="n-priority" value="0" /></div>
      </div>
      <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
        <span>信标 UUID 由硬件侧提供，新增科室后需在现场部署蓝牙信标并绑定。</span></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.doFlowAdd()">确定</button>`);
  },
  doFlowAdd() {
    const name = ($('#n-name') || {}).value;
    if (!name) return toast('请填写科室名称', 'danger');
    DB.departments.push({
      id: DB.departments.length + 1, deptName: name,
      currentCount: 0, maxCapacity: Number(($('#n-cap') || {}).value) || 50,
      weight: Number(($('#n-weight') || {}).value) || 3, priority: Number(($('#n-priority') || {}).value) || 0,
      beaconUuid: 'NEW' + Date.now().toString(16).slice(-22).toUpperCase(),
    });
    closeModal(); toast('科室已新增', 'success'); render();
  },

  /* --- MIS：报告 --- */
  misReportSearch(kw) { state.mis.reportKeyword = kw || ''; state.mis.reportPage = 1; render(); },
  misReportStatus(s) { state.mis.reportStatus = s; state.mis.reportPage = 1; render(); },
  misReportReset() { state.mis.reportKeyword = ''; state.mis.reportStatus = ''; state.mis.reportPage = 1; render(); },
  misReportPage(p) { state.mis.reportPage = Math.max(1, p); render(); },

  genReport(id) {
    const r = DB.reports.find((x) => x.id === id);
    openModal('生成体检报告', `
      <div class="note"><span class="i">ⓘ</span>
        <span>流程：汇总各科室检查结果 → POI 按模板渲染 PDF → 上传 MinIO → 回写 file_url 与状态。</span></div>
      <div class="mt16 small muted">体检人：<b>${esc(r.patientName)}</b> · 体检日期 ${esc(r.examDate)}</div>
      <div class="mt12 small muted">已录入科室结果：${DB.deptItems.map((d) => d.dept).join('、')}</div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.doGenReport(${id})">开始生成</button>`);
  },
  doGenReport(id) {
    const r = DB.reports.find((x) => x.id === id);
    r.status = 2;
    r.fileUrl = 'report/' + r.reportId + '.pdf';
    closeModal(); toast('报告已生成并上传至 MinIO', 'success'); render();
  },
  mailForm(id) {
    const r = DB.reports.find((x) => x.id === id);
    openModal('录入邮寄运单', `
      <div class="field"><label>快递单号</label><input class="input" id="m-express" placeholder="顺丰单号，如 SF1234567890" /></div>
      <div class="field mt12"><label>邮寄日期</label><input class="input" type="date" id="m-date" value="${today()}" /></div>
      <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
        <span>录入后报告状态置为「已邮寄」，C 端「我的报告」同步展示单号。</span></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.doMail(${id})">确认录入</button>`);
  },
  doMail(id) {
    const r = DB.reports.find((x) => x.id === id);
    const no = ($('#m-express') || {}).value;
    if (!no) return toast('请填写快递单号', 'danger');
    r.expressNo = no; r.expressDate = ($('#m-date') || {}).value || today(); r.status = 3;
    closeModal(); toast('运单已录入，报告状态更新为已邮寄', 'success'); render();
  },
  previewReport(id) {
    const r = DB.reports.find((x) => x.id === id);
    openModal('报告预览 · ' + esc(r.patientName), `
      <div style="border:1px solid var(--line);border-radius:10px;padding:22px;background:#fafbfd">
        <div style="text-align:center;font-size:17px;font-weight:700">美年大健康 · 健康体检报告</div>
        <div style="text-align:center" class="small muted">${esc(r.reportId)} · 体检日期 ${esc(r.examDate)}</div>
        <div class="grid c2 mt16" style="gap:8px">
          ${[['姓名', r.patientName], ['预约编号', r.appointmentNo], ['报告状态', DICT.reportStatus[r.status].text],
        ['文件路径', r.fileUrl || '—']].map(([k, v]) => `<div><div class="small muted">${k}</div><div class="small strong">${esc(v)}</div></div>`).join('')}
        </div>
        <div class="mt16">
          ${DB.deptItems.flatMap((d) => d.items).map((i) => `<div class="small" style="display:flex;padding:5px 0;border-bottom:1px dashed #eef1f6">
            <span style="flex:1">${esc(i.item)}</span>
            <span style="width:90px;text-align:right;color:${i.flag === '正常' ? 'var(--ink-1)' : '#e0483a'};font-weight:600">${esc(i.result)}</span>
            <span style="width:120px;text-align:right" class="muted">${esc(i.standard)}</span>
          </div>`).join('')}
        </div>
      </div>`,
      `<button class="btn" onclick="App.closeModal()">关闭</button>
       <button class="btn primary" onclick="App.toastMsg('原型：下载预签名 PDF','')">下载 PDF</button>`, 700);
  },

  /* --- MIS：促销 --- */
  promoForm(id) {
    const r = id ? DB.promotions.find((x) => x.ruleId === id) : null;
    openModal(r ? '编辑促销规则' : '新增促销规则', `
      <div class="field"><label>规则名称</label><input class="input" id="pr-name" value="${esc(r ? r.ruleName : '')}" /></div>
      <div class="field mt12"><label>备注说明</label><input class="input" id="pr-remark" value="${esc(r ? r.remark : '')}" /></div>
      <div class="field mt12"><label>规则内容（QLExpress 表达式）</label>
        <textarea class="input mono" id="pr-content" rows="8">${esc(r ? r.ruleContent : 'p = new BigDecimal(price);\nn = new BigDecimal(number);\nresult = n.multiply(p);')}</textarea></div>
      <div class="note mt12" style="font-size:11.5px"><span class="i">ⓘ</span>
        <span>可用变量：<code>price</code> 单价、<code>number</code> 数量；结果写入 <code>result</code>。保存前会做表达式编译校验。</span></div>`,
      `<button class="btn" onclick="App.closeModal()">取消</button>
       <button class="btn primary" onclick="App.doPromoSave(${id || 'null'})">保存</button>`, 700);
  },
  doPromoSave(id) {
    const name = ($('#pr-name') || {}).value;
    if (!name) return toast('请填写规则名称', 'danger');
    if (id) {
      const r = DB.promotions.find((x) => x.ruleId === id);
      r.ruleName = name;
      r.remark = ($('#pr-remark') || {}).value;
      r.ruleContent = ($('#pr-content') || {}).value;
    } else {
      DB.promotions.push({
        ruleId: Math.max(...DB.promotions.map((p) => p.ruleId)) + 1, ruleName: name,
        remark: ($('#pr-remark') || {}).value, ruleContent: ($('#pr-content') || {}).value, usedBy: [],
      });
    }
    closeModal(); toast('规则已保存', 'success'); render();
  },
  promoDelete(id) {
    const r = DB.promotions.find((x) => x.ruleId === id);
    if (r.usedBy.length) {
      return openModal('无法删除', `
        <div class="note danger"><span class="i">✕</span>
          <span>规则「${esc(r.ruleName)}」正被 <b>${r.usedBy.length}</b> 个套餐引用，禁止删除。<br>
          请先在套餐管理中取消关联后再删除。</span></div>`,
        `<button class="btn" onclick="App.closeModal()">知道了</button>`);
    }
    DB.promotions = DB.promotions.filter((x) => x.ruleId !== id);
    toast('规则已删除', ''); render();
  },

  /* --- MIS：配置 --- */
  saveConfig() {
    DB.config.appointment_number = Number(($('#cfg-num') || {}).value) || 200;
    DB.config.auto_flow_regulation = (($('#cfg-auto') || {}).value) === 'true';
    toast('配置已保存并刷新缓存', 'success'); render();
  },
};

/* ---------------- 启动 ---------------- */
window.addEventListener('hashchange', render);
window.App = App;
document.addEventListener('DOMContentLoaded', () => {
  if (!location.hash) location.hash = '#/c/home';
  render();
});
