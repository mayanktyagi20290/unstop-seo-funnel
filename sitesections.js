// Site Sections hub: Overall / B2B SEO / B2E SEO / Deep Dive over the employer inventory (/employers/).
// Reuses the Search Console rows already loaded by the app (pages, query x page, previous period) and the GA4
// page model from unstop-view.js. No numbers are invented: anything the loaded data cannot answer shows an empty state.
(function () {
  'use strict';
  const { V, esc, ui } = window.CW_VIEWS;
  const { head, table, drawTable, TABLES, C, accHead, urlCell } = ui;
  const CW = window.CW, fmtN = CW.fmtN;

  // ── classification (B2B regex first, then everything else under /employers/ is B2E) ──
  const B2B_RX = /^\/employers\/(free-job-posting-site-in-.*|hire-.*|ai-sourcing-agent\/jobs-internships-listings-jobboard)\/?$/i;
  const pathOnly = u => String(u || '').replace(/^https?:\/\/[^/]+/i, '').split(/[?#]/)[0] || '/';
  const isEmp = p => /^\/employers(\/|$)/i.test(p);
  const segOf = p => !isEmp(p) ? null : B2B_RX.test(p) ? 'b2b' : 'b2e';
  const SLUG = {
    'hiring-talent-platform': 'Hiring Talent Platform', 'employer-branding': 'Employer Branding', 'brand-and-advertise': 'Brand & Advertise',
    'campus-hiring': 'Campus Hiring', 'lateral-hiring': 'Lateral Hiring', 'virtual-hiring': 'Virtual Hiring',
    'ai-sourcing-agent': 'AI Sourcing Agent', 'ai-screening-agent': 'AI Screening Agent', 'ai-assessment-agent': 'AI Assessment Agent',
    'ai-proctoring-agent': 'AI Proctoring Agent', 'ai-interview-agent': 'AI Interview Agent', 'ats-software': 'ATS Software',
    'ai-calling-agent': 'AI Calling Agent', 'ai-scheduling-agent': 'AI Scheduling Agent',
    'online-assessment-platform': 'AI Assessment Agent', 'virtual-interview-platform': 'AI Interview Agent',
    'hiring-automation-platform-applicant-tracking-system-ats': 'ATS Software', 'screen-candidates-powered-by-ai': 'AI Screening Agent'
  };
  const B2E_ORDER = ['Employers home', 'Hiring Talent Platform', 'Employer Branding', 'Brand & Advertise', 'Campus Hiring', 'Lateral Hiring', 'Virtual Hiring', 'AI Sourcing Agent', 'AI Screening Agent', 'AI Assessment Agent', 'AI Proctoring Agent', 'AI Interview Agent', 'ATS Software', 'AI Calling Agent', 'AI Scheduling Agent'];
  const B2B_ORDER = ['Hire by role pages', 'Free job posting (city pages)', 'Job board page'];
  const title = x => String(x || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
  function sectionOf(p) {
    const s = segOf(p); if (!s) return null;
    const q = p.toLowerCase().replace(/\/+$/, '');
    if (s === 'b2b') return /\/employers\/hire-/.test(q) ? B2B_ORDER[0] : /free-job-posting/.test(q) ? B2B_ORDER[1] : B2B_ORDER[2];
    const k = q.split('/').filter(Boolean)[1];
    return !k ? 'Employers home' : SLUG[k] || title(k) || 'Other employer pages';
  }
  const inScope = (p, seg, sec) => { const s = segOf(p); return !!s && (seg === 'all' || seg === s) && (!sec || sectionOf(p) === sec); };

  // ── helpers ──
  const STOP = new Set('a an the for and or to in of on at by with from is are how what why do does can i me my your best top free online software platform'.split(' '));
  const tok = t => String(t || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w && !STOP.has(w));
  const Q_RX = /\b(what|how|why|which|where|when|can|is|are|does|do|should|who|best|vs|versus|difference between)\b|\?$/i;
  const stageOf = q => /\b(price|pricing|cost|demo|buy|trial|quote|vendor|provider|company|companies|service|services|software|tool|tools|platform)\b/i.test(q) ? 'BOFU' : /\b(best|top|vs|versus|compare|comparison|alternative|alternatives|review|reviews|which)\b/i.test(q) ? 'MOFU' : 'TOFU';
  const STAGE_REC = { TOFU: 'Add a direct answer + FAQ block, link to the product page', MOFU: 'Add a comparison table / criteria section', BOFU: 'Add a demo/pricing CTA and proof (case study)' };
  const wavg = (rows, k) => { const w = rows.reduce((a, r) => a + r.impr, 0); return w ? rows.reduce((a, r) => a + r[k] * r.impr, 0) / w : 0; };
  const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const fin = (o) => { o.ctr = o.impr ? o.clicks / o.impr * 100 : 0; o.pos = o.impr ? o.pw / o.impr : 0; return o; };
  const fp = () => { const h = location.hash, i = h.indexOf('?'); return new URLSearchParams(i >= 0 ? h.slice(i + 1) : ''); };
  const href = o => '#sitesec?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v)).toString();
  const SEGS = [['all', 'Overall'], ['b2b', 'B2B SEO'], ['b2e', 'B2E SEO'], ['deep', 'Deep Dive']];

  function css() {
    if (document.getElementById('ss-css')) return;
    const s = document.createElement('style'); s.id = 'ss-css';
    s.textContent = `.ss-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}.ss-tabs a{padding:7px 16px;border-radius:999px;border:1px solid #2a3a31;color:inherit;text-decoration:none;font-weight:600}.ss-tabs a.on{background:#1f9d55;border-color:#1f9d55;color:#fff}
.ss-wrap{background:#0e1512;border-radius:14px;padding:18px;color:#e8f2ec}.ss-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:14px}
.ss-card{display:block;background:#15211b;border:1px solid #223a2c;border-radius:12px;padding:14px;text-decoration:none;color:#e8f2ec;transition:.15s}.ss-card:hover{border-color:#3ddc84;transform:translateY(-2px)}
.ss-card.hot{border-color:#2ea866;box-shadow:0 0 0 1px #2ea86655 inset,0 6px 18px #0a3a1f66}.ss-card.dim{opacity:.55}
.ss-card h3{margin:0 0 8px;font-size:15px;color:#fff}.ss-card .big{font-size:26px;font-weight:700;color:#3ddc84;line-height:1}.ss-card small{color:#9db3a5}
.ss-row{display:flex;justify-content:space-between;margin-top:10px;font-size:12px;color:#c4d6cb}.ss-row b{display:block;color:#fff;font-size:14px}
.ss-bar{height:4px;background:#1f3328;border-radius:3px;margin-top:10px}.ss-bar i{display:block;height:4px;background:#3ddc84;border-radius:3px}
.ss-h{margin:18px 0 10px;color:#9db3a5;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.ss-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:8px 0 14px}.ss-kpi div{border:1px solid #2a3a31;border-radius:10px;padding:10px}.ss-kpi span{font-size:12px;opacity:.7;display:block}.ss-kpi b{font-size:20px;display:block}.ss-kpi small{display:block;font-size:12px;font-weight:400}
.ss-note{border-left:3px solid #f29900;padding:8px 12px;margin:8px 0;background:#f2990014}.ss-sel{margin:0 0 12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}`;
    document.head.appendChild(s);
  }


  // ── live query x page rows for /employers/ (the app's site-wide pull is row-limited, so employer rows are mostly missing) ──
  const SQ = new Map();
  let rrP = false;
  const rr = () => { if (rrP) return; rrP = true; setTimeout(() => { rrP = false; window.dispatchEvent(new HashChangeEvent('hashchange')); }, 0); };
  function ensureQP(D) {
    const src = window.CW_SOURCE; if (!src || src.kind !== 'api' || !src.gsc) return null;
    const cs = D.start || src.start, ce = D.end || src.end, ps = D.prevStart, pe = D.prevEnd;
    const key = [D.site, cs, ce, ps || ''].join('|');
    let st = SQ.get(key); if (st) return st;
    st = { status: 'loading', qp: [], prev: [], err: '' }; SQ.set(key, st);
    const RX = '^https?://[^/]+/employers(/|\\?|$)';
    const pull = async (s0, e0) => {
      const out = [];
      for (let startRow = 0; startRow < 100000; startRow += 25000) {
        const d = await src.gsc.query({ startDate: s0, endDate: e0, type: 'web', dimensions: ['query', 'page'], rowLimit: 25000, startRow, dimensionFilterGroups: [{ groupType: 'and', filters: [{ dimension: 'page', operator: 'includingRegex', expression: RX }] }] });
        const rows = d.rows || []; rows.forEach(r => out.push({ q: r.keys[0], p: r.keys[1], clicks: r.clicks, impr: r.impressions, pos: r.position, ctr: r.impressions ? r.clicks / r.impressions * 100 : 0 }));
        if (rows.length < 25000) break;
      }
      return out;
    };
    Promise.all([pull(cs, ce), ps && pe ? pull(ps, pe) : Promise.resolve([])]).then(([a, b]) => { st.qp = a; st.prev = b; st.status = 'done'; rr(); }).catch(e => { st.status = 'error'; st.err = String(e && e.message || e); rr(); });
    return st;
  }

  // ── data model for the current analysis ──
  function model(A, D, seg, sec) {
    const D0 = A.data || D || {};
    const pages = (A.P || []).map(r => ({ ...r, path: r.path || pathOnly(r.p), sec: sectionOf(r.path || pathOnly(r.p)) })).filter(r => inScope(r.path, seg, sec));
    const prevPg = new Map(((A.data || D || {}).prevP || []).map(r => [r.p, r]));
    pages.forEach(r => { const pv = prevPg.get(r.p); r.prevClicks = prevPg.size ? (pv ? pv.clicks : 0) : null; r.chg = prevPg.size ? r.clicks - (pv ? pv.clicks : 0) : null; });
    const live = ensureQP(D || D0), useLive = live && live.status === 'done';
    const qp = (useLive ? live.qp : (D0.QP || [])).filter(r => inScope(pathOnly(r.p), seg, sec));
    const prevQM = new Map();
    if (useLive && live.prev.length) live.prev.filter(r => inScope(pathOnly(r.p), seg, sec)).forEach(r => { const o = prevQM.get(r.q) || { q: r.q, clicks: 0, impr: 0, pw: 0 }; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; prevQM.set(r.q, o); });
    prevQM.forEach(o => { o.pos = o.impr ? o.pw / o.impr : 0; });
    const hasPrevQ = prevQM.size > 0 || ((D0.prevQ || []).length > 0 && !useLive);
    const prevQ = prevQM.size ? prevQM : new Map(((D0.prevQ) || []).map(r => [r.q, r]));
    const prevPagesAll = (D0.prevP || []).map(r => ({ ...r, path: pathOnly(r.p) })).filter(r => inScope(r.path, seg, sec));
    const prevP = new Map((D0.prevP || []).map(r => [r.p, r]));
    const qmeta = new Map((A.Q || []).map(r => [r.q, r]));
    const m = new Map();
    qp.forEach(r => {
      const o = m.get(r.q) || { q: r.q, clicks: 0, impr: 0, pw: 0, pages: [] };
      o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr;
      o.pages.push({ p: r.p, path: pathOnly(r.p), clicks: r.clicks, impr: r.impr, pos: r.pos, ctr: r.impr ? r.clicks / r.impr * 100 : 0 });
      m.set(r.q, o);
    });
    const exp = pos => { try { return A.curve.at(pos) || 0; } catch (e) { return 0; } };
    const QA = [...m.values()].map(o => {
      fin(o); const meta = qmeta.get(o.q) || {};
      o.intent = (CW.INTENT_LABEL && CW.INTENT_LABEL[meta.intent]) || (meta.intent ? meta.intent : '-');
      const pq = prevQ.get(o.q); o.prevClicks = hasPrevQ ? (pq ? pq.clicks : 0) : null; o.chg = hasPrevQ ? o.clicks - (pq ? pq.clicks : 0) : null;
      o.brand = !!meta.brand; o.isQ = Q_RX.test(o.q); o.stage = stageOf(o.q);
      o.pages.sort((a, b) => b.impr - a.impr); o.path = o.pages[0].path; o.p = o.pages[0].p; o.sec = sectionOf(o.path);
      const tags = [];
      if (o.pos <= 3) tags.push('Defend (top 3)');
      if (o.pos > 3 && o.pos <= 10) tags.push('Push to top 3');
      if (o.pos > 10 && o.pos <= 20) tags.push('Move to page 1');
      if (o.pos <= 10 && o.impr >= 50 && exp(o.pos) > 0 && o.ctr < exp(o.pos) * 0.7) tags.push('Fix title/meta');
      if (o.pos > 20 && o.impr >= 50) tags.push('Needs a stronger page');
      o.opp = tags.join(' + ');
      return o;
    }).sort((a, b) => b.impr - a.impr);
    const ga = (window.UN_VIEW && window.UN_VIEW.gaPages && window.UN_VIEW.gaPages(D)) || null;
    const sessions = ga ? ga.filter(g => inScope(pathOnly(g.path || ''), seg, sec)).reduce((a, g) => a + (g.sessions || 0), 0) : null;
    return { pages, qp, QA, exp, sessions, live: live ? { status: live.status, n: live.qp.length, pn: live.prev.length, err: live.err } : null, qpN: qp.length, prevQ, prevP, prevPages: prevPagesAll, hasPrevPages: (D0.prevP || []).length > 0, hasPrevQ, A, D0 };
  }

  const colSecQ = { k: 'sec', l: 'Section', f: r => esc(r.sec || '-'), csv: r => r.sec || '' };
  const colsQ = [{ k: 'q', l: 'Query', cls: 'q', f: r => `<a href="#" data-qd="${esc(r.q)}">${esc(r.q)}</a>`, csv: r => r.q }, colSecQ, C.clicks, C.impr, C.ctr, C.pos, { k: 'intent', l: 'Intent', f: r => esc(r.intent), csv: r => r.intent }];
  const colSec = { k: 'sec', l: 'Section', f: r => esc(r.sec || '-'), csv: r => r.sec || '' };
  const fmtChg = (v, prev) => v == null ? '-' : (v > 0 ? '+' : '') + fmtN(v) + (prev > 0 ? ' (' + (v > 0 ? '+' : '') + Math.round(v / prev * 100) + '%)' : v > 0 ? ' (new)' : '');
  const colPrev = { k: 'prevClicks', l: 'Prev clicks', r: 1, f: r => r.prevClicks == null ? '-' : fmtN(r.prevClicks), csv: r => r.prevClicks == null ? '' : r.prevClicks };
  const colChg = { k: 'chg', l: 'Change vs prev', r: 1, f: r => fmtChg(r.chg, r.prevClicks), csv: r => r.chg == null ? '' : r.chg };
  const colOpp = { k: 'opp', l: 'Keyword opportunity', f: r => esc(r.opp || '-'), csv: r => r.opp || '' };
  const colPage = { k: 'path', l: 'Page', cls: 'u', f: r => urlCell(r.p, r.path), csv: r => r.p };
  const empty = t => `<div class="ss-note">${esc(t)}</div>`;
  const nodata = M => NODATA + (M.live ? ' [Live pull: ' + M.live.status + ', ' + M.live.n + ' employer query x page rows loaded, ' + M.qpN + ' in this selection, ' + M.live.pn + ' for the previous period' + (M.live.err ? ', error: ' + M.live.err : '') + '.]' : ' [Not a live Search Console session: only the main report data is available.]');
  const NODATA = 'No query x page data is loaded for this selection. Connect Search Console (live) or widen the dates; sample data may not include every section.';
  const tbl = (id, cols, rows, sort, ph) => rows.length ? table('t-ss-' + id, cols, rows, { sort, file: 'sitesections-' + id, searchKeys: ['q', 'path', 'name'], pageSize: 25, placeholder: ph || 'Filter' }) : empty('Nothing found for this selection in the loaded data.');
  const draw = ids => ids.forEach(i => { if (TABLES['t-ss-' + i]) drawTable('t-ss-' + i); });
  const acc = (open, ic, tone, t, d, pill, body) => `<details class="acc" ${open ? 'open' : ''}>${accHead(ic, tone, t, d, pill)}<div class="panel-b">${body}</div></details>`;

  // ── section cards ──
  const dl = (cur, prev, unit) => { if (prev == null || (prev === 0 && !cur)) return ''; const d = cur - prev, good = unit === 'pos' ? d <= 0 : d >= 0; const val = unit === 'pos' ? (d <= 0 ? '+' : '-') + Math.abs(d).toFixed(1) + ' places' : unit === 'pct' ? (d > 0 ? '+' : '') + d.toFixed(1) + ' pts' : (d > 0 ? '+' : '') + fmtN(d) + (prev > 0 ? ' (' + (d > 0 ? '+' : '') + Math.round(d / prev * 100) + '%)' : ''); return `<small style="color:${good ? '#3ddc84' : '#ff7a6b'}">${good ? '▲' : '▼'} ${val} vs prev</small>`; };
  function cardsFor(M, seg) {
    const by = new Map();
    const pv = new Map(); M.prevPages.forEach(r => { const s = sectionOf(r.path), o = pv.get(s) || { clicks: 0, impr: 0, pw: 0 }; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; pv.set(s, o); });
    M.pages.forEach(r => { const s = sectionOf(r.path), o = by.get(s) || { name: s, clicks: 0, impr: 0, pw: 0, n: 0, seg: segOf(r.path) }; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; o.n++; by.set(s, o); });
    const order = seg === 'b2b' ? B2B_ORDER : seg === 'b2e' ? B2E_ORDER : B2E_ORDER.concat(B2B_ORDER);
    const list = order.map(n => by.get(n) || { name: n, clicks: 0, impr: 0, pw: 0, n: 0, seg: B2B_ORDER.includes(n) ? 'b2b' : 'b2e' });
    [...by.values()].filter(o => !order.includes(o.name)).sort((a, b) => b.clicks - a.clicks).forEach(o => list.push(o));
    list.forEach(o => { const p = pv.get(o.name); o.prev = p && M.hasPrevPages ? fin({ ...p }) : (M.hasPrevPages ? { clicks: 0, impr: 0, ctr: 0, pos: 0 } : null); });
    return list.map(fin);
  }

  function gridHtml(M, seg) {
    const list = cardsFor(M, seg), top = Math.max(1, ...list.map(o => o.clicks));
    const hot = new Set(list.slice().sort((a, b) => b.clicks - a.clicks).slice(0, 3).filter(o => o.clicks > 0).map(o => o.name));
    return `<div class="ss-wrap"><div class="ss-grid">${list.map(o => `<a class="ss-card ${hot.has(o.name) ? 'hot' : ''} ${o.n ? '' : 'dim'}" href="${href({ seg: seg === 'all' ? 'all' : seg, s: o.name, t: 'overview' })}">
      <h3>${esc(o.name)}</h3>${o.n ? `<div class="big">${fmtN(o.clicks)}</div><small>clicks</small> ${o.prev ? dl(o.clicks, o.prev.clicks, 'n') : ''}
      <div class="ss-bar"><i style="width:${Math.round(o.clicks / top * 100)}%"></i></div>
      <div class="ss-row"><span>Impressions<b>${fmtN(o.impr)}</b></span><span>Avg position<b>${o.pos.toFixed(1)}</b></span><span>CTR<b>${o.ctr.toFixed(1)}%</b></span></div>` : '<small>No Search Console data in this range</small>'}</a>`).join('')}</div></div>`;
  }

  // ── section drill-down ──
  function opportunities(M) {
    const QA = M.QA, nonBrand = QA.filter(r => !r.brand);
    const near = nonBrand.filter(r => r.pos > 3 && r.pos <= 10 && r.impr >= 30), far = nonBrand.filter(r => r.pos > 10 && r.pos <= 20 && r.impr >= 30);
    const lowCtr = nonBrand.filter(r => r.opp.includes('Fix title/meta'));
    const dec = new Set(((M.A.decay && M.A.decay.queries) || []).map(x => x.q));
    const declining = nonBrand.filter(r => dec.has(r.q));
    const hasPrev = M.prevQ.size > 0;
    const fresh = hasPrev ? nonBrand.filter(r => !M.prevQ.has(r.q) && r.impr >= 30) : [];
    const missing = nonBrand.filter(r => r.pos > 20 && r.impr >= 50);
    const can = nonBrand.filter(r => r.pages.filter(p => p.impr >= 10 && p.pos <= 30).length >= 2).map(r => ({ ...r, np: r.pages.filter(p => p.impr >= 10 && p.pos <= 30).length, pgs: r.pages.slice(0, 4).map(p => p.path + ' (#' + p.pos.toFixed(0) + ')').join('  |  ') }));
    const bySes = M.pages.slice().sort((a, b) => b.clicks - a.clicks);
    const links = M.pages.filter(r => r.pos > 3 && r.pos <= 20 && r.impr >= 100).sort((a, b) => b.impr - a.impr).slice(0, 40).map(r => {
      const top = (M.QA.filter(q => q.p === r.p)[0] || {}).q || '';
      return { ...r, anchor: top, src: bySes.filter(s => s.p !== r.p).slice(0, 3).map(s => s.path).join('  |  ') };
    });
    return { near, far, lowCtr, declining, fresh, hasPrev, missing, can, links };
  }
  const colsQC = colsQ.concat([colPrev, colChg]);
  const colsOpp = [colsQ[0], colPage_(), colSec, C.clicks, C.impr, C.ctr, C.pos, colOpp];
  function colPage_() { return { k: 'path', l: 'Top page', cls: 'u', f: r => urlCell(r.p, r.path), csv: r => r.p }; }

  function drill(A, D, seg, sec, tab) {
    const M = model(A, D, seg, sec), O = opportunities(M);
    const nonBrand = M.QA.filter(r => !r.brand);
    const tot = fin({ clicks: sum(M.pages, 'clicks'), impr: sum(M.pages, 'impr'), pw: M.pages.reduce((a, r) => a + r.pos * r.impr, 0) });
    const TABS = [['overview', 'Overview'], ['queries', 'Search queries'], ['questions', 'Questions'], ['pages', 'Landing pages'], ['opps', 'SEO opportunities']];
    const tabs = `<div class="ss-tabs">${TABS.map(([k, l]) => `<a class="${tab === k ? 'on' : ''}" href="${href({ seg, s: sec, t: k })}">${l}</a>`).join('')}</div>`;
    const back = `<p style="margin:0 0 6px"><a href="${href({ seg })}">← All sections</a></p>`;
    let body = '', ids = [];
    const noQ = !M.QA.length ? empty(nodata(M)) : '';
    if (tab === 'overview') {
      const pt = M.hasPrevPages ? fin({ clicks: sum(M.prevPages, 'clicks'), impr: sum(M.prevPages, 'impr'), pw: M.prevPages.reduce((a, r) => a + r.pos * r.impr, 0) }) : null;
      const cm = (c, p, u) => pt ? dl(c, p, u) : '';
      const kpi = [['Clicks', fmtN(tot.clicks) + cm(tot.clicks, pt && pt.clicks, 'n')], ['Impressions', fmtN(tot.impr) + cm(tot.impr, pt && pt.impr, 'n')], ['CTR', tot.ctr.toFixed(1) + '%' + cm(tot.ctr, pt && pt.ctr, 'pct')], ['Avg position', tot.pos.toFixed(1) + cm(tot.pos, pt && pt.pos, 'pos')], ['Organic sessions (GA4)', M.sessions == null ? 'Connect GA4' : fmtN(M.sessions)], ['Ranking queries', fmtN(M.QA.length)], ['Landing pages', fmtN(M.pages.length)]];
      body = `<div class="ss-kpi">${kpi.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>` + noQ +
        acc(true, 'target', 'green', 'Top search queries', 'By impressions, with the next action for each.', nonBrand.length + ' queries', tbl('ov', colsQC.concat([colOpp]), nonBrand.slice(0, 200), 'impr')) +
        acc(false, 'target', 'indigo', 'Top landing pages', 'By clicks.', M.pages.length + ' pages', tbl('ovp', [colPage, colSec, C.clicks, colPrev, colChg, C.impr, C.ctr, C.pos], M.pages, 'clicks'));
      ids = ['ov', 'ovp'];
    } else if (tab === 'queries') {
      body = noQ + tbl('qs', colsQC.concat([colOpp]), M.QA, 'impr', 'Filter queries'); ids = ['qs'];
    } else if (tab === 'questions') {
      const qs = M.QA.filter(r => r.isQ).map(r => ({ ...r, rec: STAGE_REC[r.stage] + (r.pos > 10 ? ' (not on page 1 yet)' : r.pos > 3 ? ' (push to top 3)' : '') }));
      const colsQs = colsQC.concat([{ k: 'stage', l: 'Funnel', f: r => `<b>${r.stage}</b>`, csv: r => r.stage }, { k: 'rec', l: 'Content recommendation', f: r => esc(r.rec), csv: r => r.rec }]);
      body = noQ + `<p class="meta">Questions are queries containing: what, how, why, which, where, when, can, is, are, does, do, should, who, best, vs, difference between. Click a question to see its landing pages.</p>` + tbl('qq', colsQs, qs, 'impr', 'Filter questions'); ids = ['qq'];
    } else if (tab === 'pages') {
      const pq = new Map(); M.QA.forEach(q => q.pages.forEach(p => { const a = pq.get(p.p) || []; a.push({ q: q.q, impr: p.impr }); pq.set(p.p, a); }));
      const rows = M.pages.map(r => {
        const top = (pq.get(r.p) || []).sort((a, b) => b.impr - a.impr).slice(0, 3).map(x => x.q);
        const tags = []; if (r.pos > 3 && r.pos <= 10) tags.push('Push to top 3'); if (r.pos > 10 && r.pos <= 20) tags.push('Move to page 1'); if (r.pos <= 10 && r.impr >= 100 && M.exp(r.pos) > 0 && r.ctr < M.exp(r.pos) * 0.7) tags.push('Rewrite title/meta'); if (r.impr >= 300 && r.clicks <= 2) tags.push('Fix intent');
        return { ...r, top: top.join(' | '), opp: tags.join(' + ') };
      });
      body = tbl('pg', [colPage, colSec, C.clicks, colPrev, colChg, C.impr, C.ctr, C.pos, { k: 'top', l: 'Top queries', f: r => esc(r.top || '-'), csv: r => r.top }, colOpp], rows, 'clicks', 'Filter pages'); ids = ['pg'];
    } else {
      const sect = (id, t, d, rows, cols, sort) => acc(id === 'a', 'target', 'orange', t, d, rows.length + ' items', rows.length ? tbl('o' + id, cols, rows, sort) : empty('Nothing found in the loaded data.'));
      const dcol = [colsQ[0], colPage_(), colSec, C.clicks, C.impr, C.ctr, C.pos];
      body = noQ + sect('a', 'Positions 4-10', 'Already on page one: push to the top 3.', O.near, dcol, 'impr') + sect('b', 'Positions 11-20', 'Close to page one.', O.far, dcol, 'impr') +
        sect('c', 'High impressions, low CTR', 'Ranking on page one but clicked less than the position normally earns. Rewrite title/meta.', O.lowCtr, dcol, 'impr') +
        sect('d', 'Declining queries', 'Non-brand queries from this section that lost clicks vs the previous period (site decay list).', O.declining, dcol, 'impr') +
        (O.hasPrev ? sect('e', 'New ranking keywords', 'Queries in this section that were not in the previous period query list (the previous list is row-limited, so treat as likely new).', O.fresh, dcol, 'impr') : acc(false, 'target', 'orange', 'New ranking keywords', 'Needs the previous-period query list.', '0 items', empty('Previous-period query data is not loaded.'))) +
        sect('f', 'Missing or weak landing pages', 'Queries with real impressions where no page ranks in the top 20. Create or expand a page.', O.missing, dcol, 'impr') +
        sect('g', 'Cannibalization', 'The same query is served by two or more pages of this selection.', O.can, [colsQ[0], { k: 'np', l: 'Pages', r: 1, f: r => r.np }, { k: 'pgs', l: 'Pages competing (position)', f: r => esc(r.pgs), csv: r => r.pgs }, C.impr, C.pos], 'impr') +
        sect('h', 'Internal linking', 'Pages at positions 4-20: link to them with the anchor shown, from the strongest pages of this selection.', O.links, [colPage, colSec, { k: 'anchor', l: 'Suggested anchor', f: r => esc(r.anchor || '-'), csv: r => r.anchor }, { k: 'src', l: 'Link from', f: r => esc(r.src || '-'), csv: r => r.src }, C.impr, C.pos], 'impr');
      ids = ['oa', 'ob', 'oc', 'od', 'oe', 'of', 'og', 'oh'];
    }
    const label = (seg === 'b2b' ? 'B2B' : seg === 'b2e' ? 'B2E' : 'Overall') + ' › ' + sec;
    const html = back + head(sec, label + ': Search Console queries and pages for this section, with the next action for each.') + tabs + body + '<div id="ss-qd"></div>';
    return { html, mount: () => { draw(ids); wireQd(M); } };
  }

  // click a query: its landing pages and content opportunity
  function wireQd(M) {
    const view = document.getElementById('view'); if (!view) return;
    view.addEventListener('click', e => {
      const a = e.target.closest('[data-qd]'); if (!a) return; e.preventDefault();
      const o = M.QA.find(r => r.q === a.dataset.qd), box = document.getElementById('ss-qd'); if (!o || !box) return;
      const best = o.pages.slice().sort((x, y) => x.pos - y.pos)[0];
      const opp = best.pos <= 3 ? 'Already top 3: keep the page fresh and add FAQ/schema to defend it.' : best.pos <= 10 ? 'Page one but not top 3: add a section that answers this query exactly, add internal links with this anchor.' : best.pos <= 20 ? 'Page two: expand the page around this query and add internal links.' : 'No page ranks well: create a dedicated page or add a full section to ' + best.path + '.';
      box.innerHTML = `<div class="panel" style="margin-top:14px"><div class="panel-h"><h2>${esc(o.q)}</h2></div><div class="panel-b"><p><b>${esc(o.stage)}</b> · ${esc(o.intent)} · ${fmtN(o.clicks)} clicks · ${fmtN(o.impr)} impressions · position ${o.pos.toFixed(1)}</p><p><b>Content opportunity:</b> ${esc(opp)} ${o.isQ ? esc(STAGE_REC[o.stage]) : ''}</p>
        <table><thead><tr><th>Landing page</th><th class="r">Clicks</th><th class="r">Impressions</th><th class="r">CTR</th><th class="r">Position</th></tr></thead><tbody>${o.pages.map(p => `<tr><td>${esc(p.path)}</td><td class="r">${fmtN(p.clicks)}</td><td class="r">${fmtN(p.impr)}</td><td class="r">${p.ctr.toFixed(1)}%</td><td class="r">${p.pos.toFixed(1)}</td></tr>`).join('')}</tbody></table></div></div>`;
      box.scrollIntoView({ block: 'nearest' });
    });
  }

  // ── Deep dive ──
  function deep(A, D, dseg, sec) {
    const M = model(A, D, dseg, sec), O = opportunities(M), QA = M.QA, nb = QA.filter(r => !r.brand);
    const secList = ['', ...B2E_ORDER.concat(B2B_ORDER)];
    const selector = `<div class="ss-sel"><label>Segment <select id="ss-dseg">${[['all', 'Overall'], ['b2b', 'B2B'], ['b2e', 'B2E']].map(([k, l]) => `<option value="${k}" ${dseg === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Section <select id="ss-dsec">${secList.map(s => `<option value="${esc(s)}" ${sec === s ? 'selected' : ''}>${s || 'All sections'}</option>`).join('')}</select></label>
      <span class="meta">${M.pages.length} pages · ${QA.length} queries analysed</span></div>`;
    const group = (rows, keyF, label) => { const m = new Map(); rows.forEach(r => { const k = keyF(r); if (!k) return; const o = m.get(k) || { name: k, n: 0, clicks: 0, impr: 0, pw: 0, qs: [] }; o.qs.push(r); o.n++; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; m.set(k, o); }); return [...m.values()].map(fin).map(o => { o.top = o.qs.sort((a, b) => b.impr - a.impr).slice(0, 3).map(x => x.q).join(' | '); return o; }).sort((a, b) => b.impr - a.impr); };
    const act = (o, kind) => o.pos > 20 ? (kind === 'q' ? 'Add a FAQ section answering these questions' : 'Create a dedicated page for this topic') : o.pos > 10 ? 'Expand the ranking page around these queries and link to it' : o.pos > 3 ? 'Push to top 3: deeper answer, FAQ schema, internal links' : 'Defend: keep fresh, add related posts';
    const acols = kind => gcols(kind === 'q' ? 'Question word' : 'Cluster').concat([{ k: 'top', l: 'Top queries', f: r => esc(r.top), csv: r => r.top }, { k: 'act', l: 'Do this', f: r => esc(act(r, kind)), csv: r => act(r, kind) }]);
    const gcols = (nm) => [{ k: 'name', l: nm, f: r => esc(r.name), csv: r => r.name }, { k: 'n', l: 'Queries', r: 1, f: r => fmtN(r.n) }, C.clicks, C.impr, C.ctr, C.pos];
    // 1 clusters: head term = the most frequent term across the selection's queries
    const freq = new Map(); nb.forEach(r => new Set(tok(r.q)).forEach(w => freq.set(w, (freq.get(w) || 0) + 1)));
    const clusters = group(nb, r => { const t = tok(r.q).sort((a, b) => (freq.get(b) || 0) - (freq.get(a) || 0))[0]; return t && freq.get(t) >= 3 ? t : ''; }).filter(r => r.n >= 3);
    // 2 questions
    const qrows = nb.filter(r => r.isQ), qword = group(qrows, r => { const m = r.q.match(Q_RX); return m && m[1] ? m[1].toLowerCase() : 'other'; });
    // 4 funnel
    const stages = ['TOFU', 'MOFU', 'BOFU'].map(s => ({ ...group(nb.filter(r => r.stage === s), () => s)[0] || { name: s, n: 0, clicks: 0, impr: 0, ctr: 0, pos: 0 }, rec: STAGE_REC[s] }));
    // 8 pages with previous period
    const pagesPrev = M.pages.map(r => { const pv = M.prevP.get(r.p); return { ...r, prevClicks: pv ? pv.clicks : null, chg: pv ? r.clicks - pv.clicks : null }; });
    // 10 ranking movement
    const move = M.prevQ.size ? nb.filter(r => M.prevQ.has(r.q)).map(r => { const pv = M.prevQ.get(r.q); return { ...r, prevPos: pv.pos, dPos: pv.pos - r.pos, prevClicks: pv.clicks }; }).filter(r => Math.abs(r.dPos) >= 1).sort((a, b) => Math.abs(b.dPos) * b.impr - Math.abs(a.dPos) * a.impr) : [];
    // 11 expansion: pages that show for many queries they only rank 8-30 for
    const exp = new Map(); nb.forEach(r => r.pages.forEach(p => { if (p.pos >= 8 && p.pos <= 30 && p.impr >= 10) { const o = exp.get(p.p) || { p: p.p, path: p.path, sec: sectionOf(p.path), n: 0, impr: 0, ex: [] }; o.n++; o.impr += p.impr; if (o.ex.length < 4) o.ex.push(r.q); exp.set(p.p, o); } }));
    const expand = [...exp.values()].filter(o => o.n >= 3).sort((a, b) => b.impr - a.impr).map(o => ({ ...o, ex: o.ex.join(' | ') }));
    // 12 AEO/GEO
    const aiSet = new Set(((M.A.ai && M.A.ai.overview) || []).map(r => r.q));
    const ready = qrows.filter(r => r.pos <= 5), aeoGap = qrows.filter(r => r.pos > 5 && r.pos <= 20 && r.impr >= 20);
    const aeoAll = qrows.map(r => ({ ...r, aeo: r.pos <= 5 ? 'Answer-ready' : r.pos <= 20 ? 'Gap' : 'Not ranking', aeoAct: r.pos <= 5 ? 'Add FAQ schema + a 40-60 word direct answer at the top' : r.pos <= 20 ? 'Add a question heading with a short direct answer, then the detail' : 'Create a page or section that answers this question' }));
    const aeoCols = [colsQ[0], colPage_(), colSec, C.clicks, C.impr, C.pos, { k: 'aeo', l: 'AEO status', f: r => `<b style="color:${r.aeo === 'Answer-ready' ? '#188038' : r.aeo === 'Gap' ? '#b06000' : '#d93025'}">${r.aeo}</b>`, csv: r => r.aeo }, { k: 'stage', l: 'Funnel', f: r => r.stage, csv: r => r.stage }, { k: 'aeoAct', l: 'Do this', f: r => esc(r.aeoAct), csv: r => r.aeoAct }];
    const mod = (n, t, d, rows, cols, sort, extra) => acc(n === 1, 'target', 'indigo', n + '. ' + t, d, (rows ? rows.length + ' rows' : ''), (extra || '') + (rows && rows.length ? tbl('d' + n + (extra ? 'x' : ''), cols, rows, sort) : empty('Nothing found in the loaded data.')));
    const html = head('Deep Dive', 'Advanced SEO intelligence for the selected segment only. Every table is computed from the loaded Search Console and GA4 data; no numbers are generated.') + selector + (!QA.length ? empty(nodata(M)) : '') +
      mod(1, 'Query cluster analysis', 'Queries grouped by their most common term, with the action for each cluster.', clusters, acols('c'), 'impr') +
      mod(2, 'Question-based search analysis', 'Questions by their opening word, with the top questions and what to do. The full question list is in each section\'s Questions tab.', qword, acols('q'), 'impr') +
      mod(3, 'Search intent analysis', 'Non-brand queries by searcher intent.', group(nb, r => r.intent), gcols('Intent'), 'impr') +
      mod(4, 'TOFU / MOFU / BOFU mapping', 'Funnel stage by query wording: BOFU = price, demo, vendor, software; MOFU = best, vs, compare, alternatives; the rest TOFU.', stages, gcols('Stage').concat([{ k: 'rec', l: 'Content to build', f: r => esc(r.rec), csv: r => r.rec }]), 'impr') +
      mod(5, 'Keyword cannibalization', 'One query, several pages of this selection ranking for it.', O.can, [colsQ[0], { k: 'np', l: 'Pages', r: 1, f: r => r.np }, { k: 'pgs', l: 'Pages competing (position)', f: r => esc(r.pgs), csv: r => r.pgs }, C.impr, C.pos], 'impr') +
      mod(6, 'Content gap analysis', 'Queries with real impressions where no page ranks in the top 20.', O.missing, [colsQ[0], colPage_(), colSec, C.clicks, C.impr, C.pos], 'impr') +
      mod(7, 'Competitor keyword opportunities', 'Competitor rankings are not in Search Console, so none are shown. As a stand-in, these are your queries at positions 4-20 with high impressions, where competitors currently outrank you.', O.near.concat(O.far).sort((a, b) => b.impr - a.impr), [colsQ[0], colPage_(), colSec, C.impr, C.pos], 'impr') +
      mod(8, 'Landing page performance', 'Clicks now vs the previous period.', M.pages, [colPage, colSec, C.clicks, colPrev, colChg, C.impr, C.ctr, C.pos], 'clicks') +
      mod(9, 'Internal linking recommendations', 'Pages at positions 4-20: link to them with this anchor from the strongest pages.', O.links, [colPage, colSec, { k: 'anchor', l: 'Suggested anchor', f: r => esc(r.anchor || '-'), csv: r => r.anchor }, { k: 'src', l: 'Link from', f: r => esc(r.src || '-'), csv: r => r.src }, C.impr, C.pos], 'impr') +
      mod(10, 'Ranking movement analysis', 'Non-brand queries whose position moved by 1 or more vs the previous period.', move, [colsQ[0], colPage_(), colSec, { k: 'pos', l: 'Position now', r: 1, f: r => r.pos.toFixed(1) }, { k: 'prevPos', l: 'Before', r: 1, f: r => r.prevPos.toFixed(1) }, { k: 'dPos', l: 'Moved', r: 1, f: r => (r.dPos > 0 ? '+' : '') + r.dPos.toFixed(1) + (r.dPos > 0 ? ' up' : ' down'), csv: r => r.dPos.toFixed(1) }, C.impr], 'impr') +
      mod(11, 'Content expansion recommendations', 'Pages that show for several queries they only rank 8-30 for. Add sections covering those queries.', expand, [colPage, colSec, { k: 'n', l: 'Queries', r: 1, f: r => r.n }, { k: 'impr', l: 'Impressions', r: 1, f: r => fmtN(r.impr) }, { k: 'ex', l: 'Cover these', f: r => esc(r.ex), csv: r => r.ex }], 'impr') +
      mod(12, 'AI Overview / AEO / GEO opportunities', 'Search Console does not report AI Overview appearances. Answer-ready = question queries already in the top 5 (add FAQ schema and a short direct answer). Gaps = questions at positions 6-20.' + (aiSet.size ? ' ' + aiSet.size + ' queries are flagged as AI Overview in the loaded data.' : ''), aeoAll, aeoCols, 'impr',
        `<p class="meta">${aeoAll.length} questions: ${ready.length} answer-ready (top 5), ${aeoGap.length} gaps (6-20), ${aeoAll.length - ready.length - aeoGap.length} not ranking.</p>`);
    return { html, mount: () => {
      draw([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => 'd' + n).concat(['d12x']));
      const go = () => { location.hash = href({ seg: 'deep', d: document.getElementById('ss-dseg').value, s: document.getElementById('ss-dsec').value }).slice(1); };
      ['ss-dseg', 'ss-dsec'].forEach(id => { const el = document.getElementById(id); if (el) el.onchange = go; });
    } };
  }

  V.sitesec = (A, D) => {
    css();
    Object.keys(TABLES).filter(k => k.startsWith('t-ss')).forEach(k => delete TABLES[k]);
    const L0 = ensureQP(D || (A && A.data) || {});
    const P = fp(), seg = ['all', 'b2b', 'b2e', 'deep'].includes(P.get('seg')) ? P.get('seg') : 'all', sec = P.get('s') || '', tab = P.get('t') || 'overview';
    const tabs = `<div class="ss-tabs">${SEGS.map(([k, l]) => `<a class="${seg === k ? 'on' : ''}" href="${href({ seg: k })}">${l}</a>`).join('')}</div>`;
    const intro = head('Site Sections', 'The /employers/ inventory by product section: Overall = B2B + B2E, with no URL counted twice. Dates follow the picker at the top.');
    if (L0 && L0.status === 'loading') return { html: intro + tabs + empty('Loading employer queries and the previous period from Search Console (up to 100k rows, can take a minute)...'), mount() { } };
    const warn = L0 && L0.status === 'error' ? empty('Could not load employer queries from Search Console (' + L0.err + '). Showing only what the main report already loaded.') : '';
    if (seg === 'deep') { const dseg = ['all', 'b2b', 'b2e'].includes(P.get('d')) ? P.get('d') : 'all'; const r = deep(A, D, dseg, sec); return { html: intro + tabs + warn + r.html, mount: r.mount }; }
    if (sec) { const r = drill(A, D, seg, sec, tab); return { html: warn + r.html, mount: r.mount }; }
    const M = model(A, D, seg, '');
    const tot = fin({ clicks: sum(M.pages, 'clicks'), impr: sum(M.pages, 'impr'), pw: M.pages.reduce((a, r) => a + r.pos * r.impr, 0) });
    const pt = M.hasPrevPages ? fin({ clicks: sum(M.prevPages, 'clicks'), impr: sum(M.prevPages, 'impr'), pw: M.prevPages.reduce((a, r) => a + r.pos * r.impr, 0) }) : null;
    const cm = (c, p, u) => pt ? dl(c, p, u) : '';
    const kpi = [['Clicks', fmtN(tot.clicks) + cm(tot.clicks, pt && pt.clicks, 'n')], ['Impressions', fmtN(tot.impr) + cm(tot.impr, pt && pt.impr, 'n')], ['CTR', tot.ctr.toFixed(1) + '%' + cm(tot.ctr, pt && pt.ctr, 'pct')], ['Avg position', tot.pos.toFixed(1) + cm(tot.pos, pt && pt.pos, 'pos')], ['Pages', fmtN(M.pages.length)]];
    return { html: intro + tabs + warn + `<div class="ss-kpi">${kpi.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>` + (M.pages.length ? '' : empty('No /employers/ pages found in the loaded Search Console data for this range.')) + gridHtml(M, seg), mount() { } };
  };
})();
