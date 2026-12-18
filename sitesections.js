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
  // manual overrides (path -> 'b2b' | 'b2e'), kept in this browser; normalised: lower case, no query, no trailing slash
  const nPath = p => (pathOnly(p).toLowerCase().replace(/\/+$/, '')) || '/';
  const ovrAll = () => { try { return JSON.parse(localStorage.getItem('un:seg-ovr') || '{}') || {}; } catch (e) { return {}; } };
  const autoSeg = p => !isEmp(p) ? null : B2B_RX.test(p) ? 'b2b' : 'b2e';
  const segOf = p => { if (!isEmp(p)) return null; const o = ovrAll()[nPath(p)]; return o === 'b2b' || o === 'b2e' ? o : autoSeg(p); };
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
  const Q_RX = /\b(what|how|why|which|where|when|can|is|are|does|do|should|who|best|vs|versus|difference between|benefits of|types of)\b|\?$/i;
  const stageOf = q => /\b(price|pricing|cost|demo|buy|trial|quote|vendor|provider|company|companies|service|services|software|tool|tools|platform)\b/i.test(q) ? 'BOFU' : /\b(best|top|vs|versus|compare|comparison|alternative|alternatives|review|reviews|which)\b/i.test(q) ? 'MOFU' : 'TOFU';
  const STAGE_REC = { TOFU: 'Add a direct answer + FAQ block, link to the product page', MOFU: 'Add a comparison table / criteria section', BOFU: 'Add a demo/pricing CTA and proof (case study)' };
  const wavg = (rows, k) => { const w = rows.reduce((a, r) => a + r.impr, 0); return w ? rows.reduce((a, r) => a + r[k] * r.impr, 0) / w : 0; };
  const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const fin = (o) => { o.ctr = o.impr ? o.clicks / o.impr * 100 : 0; o.pos = o.impr ? o.pw / o.impr : 0; return o; };
  const fp = () => { const h = location.hash, i = h.indexOf('?'); return new URLSearchParams(i >= 0 ? h.slice(i + 1) : ''); };
  const brxOf = A => { let x = ''; try { x = (A && A.brandRx && A.brandRx.source) || ''; } catch (e) { } x = x.replace(/\(\?[a-z]*:/g, '(').replace(/\\b/g, ''); return x && x !== '(?:)' && x !== '()' ? x : 'unstop'; };
  const curB = () => { const b = fp().get('b'); return ['nb', 'all', 'br'].includes(b) ? b : 'nb'; };
  const curSc = () => { let v = fp().get('sc'); if (!['all', 'b2b', 'b2e'].includes(v)) { try { v = localStorage.getItem('un:scope'); } catch (e) { v = null; } } return ['all', 'b2b', 'b2e'].includes(v) ? v : 'all'; };
  const href = o => '#sitesec?' + new URLSearchParams(Object.entries(Object.assign({ b: curB(), sc: curSc() }, o)).filter(([, v]) => v)).toString();
  const SEGS = [['all', 'Overall'], ['b2b', 'B2B SEO'], ['b2e', 'B2E SEO'], ['trends', 'Weekly / Monthly'], ['genai', 'Gen AI / AEO'], ['leads', 'Lead map'], ['deep', 'Deep Dive']];

  function css() {
    if (document.getElementById('ss-css')) return;
    const s = document.createElement('style'); s.id = 'ss-css';
    s.textContent = `.ss-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}.ss-tabs a{padding:7px 16px;border-radius:999px;border:1px solid #2a3a31;color:inherit;text-decoration:none;font-weight:600}.ss-tabs a.on{background:#1f9d55;border-color:#1f9d55;color:#fff}
.ss-wrap{border-radius:14px;padding:0}.ss-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:14px}
.ss-card{display:block;background:#15211b;border:1px solid #223a2c;border-radius:12px;padding:14px;text-decoration:none;color:#e8f2ec;transition:.15s}.ss-card:hover{border-color:#3ddc84;transform:translateY(-2px)}
.ss-card.hot{border-color:#2ea866;box-shadow:0 0 0 1px #2ea86655 inset,0 6px 18px #0a3a1f66}.ss-card.dim{opacity:.55}
.ss-card h3{margin:0 0 8px;font-size:15px;color:#fff}.ss-card .big{font-size:26px;font-weight:700;color:#3ddc84;line-height:1}.ss-card small{color:#9db3a5}
.ss-row{display:flex;justify-content:space-between;margin-top:10px;font-size:12px;color:#c4d6cb}.ss-row b{display:block;color:#fff;font-size:14px}
.ss-bar{height:4px;background:#1f3328;border-radius:3px;margin-top:10px}.ss-bar i{display:block;height:4px;background:#3ddc84;border-radius:3px}
.ss-h{margin:18px 0 10px;color:#9db3a5;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.ss-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:8px 0 14px}.ss-kpi div{border:1px solid #2a3a31;border-radius:10px;padding:10px}.ss-kpi span{font-size:12px;opacity:.7;display:block}.ss-kpi b{font-size:20px;display:block}.ss-kpi small{display:block;font-size:12px;font-weight:400}
.tw:has(table[id^=t-ss-]){overflow-x:auto}table[id^=t-ss-]{min-width:1000px}table[id^=t-ss-] td,table[id^=t-ss-] th{padding-top:6px;padding-bottom:6px}table[id^=t-ss-] td:first-child,table[id^=t-ss-] th:first-child{min-width:300px;max-width:420px;white-space:normal;word-break:normal;overflow-wrap:break-word}table[id^=t-ss-] td,table[id^=t-ss-] th{white-space:nowrap}table[id^=t-ss-] td:first-child{white-space:normal}.ss-tr{min-width:1100px}.ss-tr th,.ss-tr td{white-space:nowrap;padding:8px 10px}.ss-tr td:first-child,.ss-tr th:first-child{position:sticky;left:0;background:var(--surface,#10171a);min-width:200px;font-weight:600}.ss-tr tbody tr:nth-child(even){background:#ffffff08}.tw table#t-ss-pri{min-width:1300px}table#t-ss-pri td:nth-child(5),table#t-ss-pri td:nth-child(6){white-space:normal;min-width:280px;max-width:380px}table#t-ss-pri td:first-child,table#t-ss-pri th:first-child{min-width:230px;max-width:260px}.ss-note{border-left:3px solid #f29900;padding:8px 12px;margin:8px 0;background:#f2990014}.ss-sel{margin:0 0 12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}`;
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
    let pages = (A.P || []).map(r => ({ ...r, path: r.path || pathOnly(r.p), sec: sectionOf(r.path || pathOnly(r.p)) })).filter(r => inScope(r.path, seg, sec));
    const prevPg = new Map(((A.data || D || {}).prevP || []).map(r => [r.p, r]));
    pages.forEach(r => { const pv = prevPg.get(r.p); r.prevClicks = prevPg.size ? (pv ? pv.clicks : 0) : null; r.chg = prevPg.size ? r.clicks - (pv ? pv.clicks : 0) : null; });
    const live = ensureQP(D || D0), useLive = live && live.status === 'done';
    const qp = (useLive ? live.qp : (D0.QP || [])).filter(r => inScope(pathOnly(r.p), seg, sec));
    const prevQM = new Map();
    if (useLive && live.prev.length) live.prev.filter(r => inScope(pathOnly(r.p), seg, sec)).forEach(r => { const o = prevQM.get(r.q) || { q: r.q, clicks: 0, impr: 0, pw: 0 }; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; prevQM.set(r.q, o); });
    prevQM.forEach(o => { o.pos = o.impr ? o.pw / o.impr : 0; });
    const hasPrevQ = prevQM.size > 0 || ((D0.prevQ || []).length > 0 && !useLive);
    const prevQ = prevQM.size ? prevQM : new Map(((D0.prevQ) || []).map(r => [r.q, r]));
    let prevPagesAll = (D0.prevP || []).map(r => ({ ...r, path: pathOnly(r.p) })).filter(r => inScope(r.path, seg, sec));
    let hasPrevPg = (D0.prevP || []).length > 0;
    const BV = curB();
    if (useLive && BV !== 'all' && A.isBrand) {
      const keep = r => (BV === 'nb') === !A.isBrand(r.q);
      const agg = rows => { const mm = new Map(); rows.filter(keep).forEach(r => { const o = mm.get(r.p) || { p: r.p, clicks: 0, impr: 0, pw: 0 }; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; mm.set(r.p, o); }); mm.forEach(o => { o.pos = o.impr ? o.pw / o.impr : 0; o.ctr = o.impr ? o.clicks / o.impr * 100 : 0; }); return mm; };
      const cur = agg(live.qp), pv = agg(live.prev), base = new Map(pages.map(r => [r.p, r]));
      pages = [...cur.values()].map(o => { const b = base.get(o.p) || {}, path = pathOnly(o.p); return { ...b, ...o, path, sec: sectionOf(path) }; }).filter(r => inScope(r.path, seg, sec)).sort((a, b) => b.clicks - a.clicks);
      if (live.prev.length) { hasPrevPg = true; prevPagesAll = [...pv.values()].map(o => ({ ...o, path: pathOnly(o.p) })).filter(r => inScope(r.path, seg, sec)); pages.forEach(r => { const q = pv.get(r.p); r.prevClicks = q ? q.clicks : 0; r.chg = r.clicks - r.prevClicks; }); }
    }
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
      o.intent = (CW.INTENT_LABEL && CW.INTENT_LABEL[meta.intent]) || (meta.intent ? meta.intent : (A.isBrand && A.isBrand(o.q) ? (CW.INTENT_LABEL && CW.INTENT_LABEL.nav) || 'Branded' : '-'));
      const pq = prevQ.get(o.q); o.prevClicks = hasPrevQ ? (pq ? pq.clicks : 0) : null; o.chg = hasPrevQ ? o.clicks - (pq ? pq.clicks : 0) : null;
      o.brand = !!(meta.brand || (A.isBrand && A.isBrand(o.q))); o.isQ = Q_RX.test(o.q); o.stage = stageOf(o.q);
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
    const freq = new Map(); QA.filter(r => !r.brand).forEach(r => new Set(tok(r.q)).forEach(w => freq.set(w, (freq.get(w) || 0) + 1)));
    QA.forEach(r => {
      const t = tok(r.q).sort((a, b) => (freq.get(b) || 0) - (freq.get(a) || 0))[0];
      r.cluster = t && freq.get(t) >= 3 ? t : '(other)';
      r.bucket = r.pos <= 3 ? '1-3' : r.pos <= 10 ? '4-10' : r.pos <= 20 ? '11-20' : r.pos <= 50 ? '21-50' : '51+';
      r.words = r.q.trim().split(/\s+/).length;
      const pt = new Set(tok(r.path.replace(/[\/_-]+/g, ' '))); r.relevant = tok(r.q).some(w => pt.has(w));
      r.biz = r.stage === 'BOFU' || /transactional|commercial/i.test(r.intent);
    });
    const ga = (window.UN_VIEW && window.UN_VIEW.gaPages && window.UN_VIEW.gaPages(D)) || null;
    const sessions = ga ? ga.filter(g => inScope(pathOnly(g.path || ''), seg, sec)).reduce((a, g) => a + (g.sessions || 0), 0) : null;
    return { pages, qp, QA, exp, sessions, live: live ? { status: live.status, n: live.qp.length, pn: live.prev.length, err: live.err } : null, qpN: qp.length, prevQ, prevP, prevPages: prevPagesAll, hasPrevPages: hasPrevPg, bv: BV, hasPrevQ, prevScoped: prevQM.size > 0, A, D0 };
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
    const all = cardsFor(M, seg), list = all.filter(o => o.n).sort((a, b) => b.clicks - a.clicks), empt = all.filter(o => !o.n), top = Math.max(1, ...list.map(o => o.clicks));
    const hot = new Set(list.slice(0, 3).filter(o => o.clicks > 0).map(o => o.name));
    const lk = o => href({ seg: seg === 'all' ? 'all' : seg, s: o.name, t: 'overview' });
    return `<div class="ss-wrap"><div class="ss-grid">${list.map(o => `<a class="ss-card ${hot.has(o.name) ? 'hot' : ''}" href="${lk(o)}">
      <h3>${esc(o.name)}</h3><div class="big">${fmtN(o.clicks)}</div><small>clicks</small> ${o.prev ? dl(o.clicks, o.prev.clicks, 'n') : ''}
      <div class="ss-bar"><i style="width:${Math.round(o.clicks / top * 100)}%"></i></div>
      <div class="ss-row"><span>Impressions<b>${fmtN(o.impr)}</b></span><span>Avg position<b>${o.pos.toFixed(1)}</b></span><span>CTR<b>${o.ctr.toFixed(1)}%</b></span></div></a>`).join('')}</div>${empt.length ? `<div class="ss-note" style="margin-top:12px"><b>${empt.length} section${empt.length === 1 ? '' : 's'} with no Search Console data in this range:</b> ${empt.map(o => `<a href="${lk(o)}">${esc(o.name)}</a>`).join(', ')}.</div>` : ''}</div>`;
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


  // ── Search Query Intelligence ──
  const BUCKETS = ['1-3', '4-10', '11-20', '21-50', '51+'];
  const uniq = a => [...new Set(a)];
  const optF = (key, label, vals, test) => ({ key, label, options: vals.map(v => Array.isArray(v) ? v : [v, v]), test });
  function queryCols(M, sec) {
    const cols = [colsQ[0]];
    if (!sec) cols.push(colSec);
    const osc = r => { if (r.oscore == null) { const t = r.pos > 10 ? 10 : r.pos > 3 ? 3 : 0; r.oscore = t ? Math.round(r.impr * Math.max(0, (M.exp(t) || 0) - r.ctr) / 100) : 0; } return r.oscore; };
    cols.push(C.clicks, C.impr, C.ctr, C.pos, { k: 'stage', l: 'Funnel', f: r => esc(r.stage), csv: r => r.stage }, colPrev, colChg, { k: 'path', l: 'Top landing page', f: r => esc(r.path), csv: r => r.path }, colOpp, { k: 'oscore', l: 'Opportunity score (est. extra clicks)', r: 1, f: r => osc(r) ? '+' + fmtN(osc(r)) : '-', csv: r => osc(r) });
    return cols;
  }
  function queriesTab(M, sec) {
    const QA = M.QA, nb = QA.filter(r => !r.brand), br = QA.filter(r => r.brand), cols = queryCols(M, sec);
    const gQ = (id, rows, sort, c) => rows.length ? table('t-ss-' + id, c || cols, rows, { sort: sort || 'impr', file: 'queries-' + id, searchKeys: ['q', 'path', 'cluster'], pageSize: 25, placeholder: 'Filter queries or landing page' }) : empty('Nothing found in the loaded data.');
    const bc = BUCKETS.map(b => [b, nb.filter(r => r.bucket === b).length]);
    const strip = `<div class="ss-kpi">${[['Unique queries', fmtN(QA.length)], ['Non-branded', fmtN(nb.length)], ['Branded', fmtN(QA.length - nb.length)], ['Branded clicks', fmtN(sum(br, 'clicks')) + ' (' + (sum(QA, 'clicks') ? Math.round(sum(br, 'clicks') / sum(QA, 'clicks') * 100) : 0) + '% of clicks)'], ['Branded impressions', fmtN(sum(br, 'impr'))]].concat(bc.map(([b, n]) => ['Position ' + b, fmtN(n)])).map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><p class="meta">Each query is counted once, however many pages it ranks on. Position buckets use the non-branded queries. Average position is an aggregate of impressions, not a fixed rank.</p>`;
    const filters = [optF('intent', 'Intent', uniq(QA.map(r => r.intent)).sort(), (r, v) => r.intent === v), optF('stage', 'Funnel', ['TOFU', 'MOFU', 'BOFU'], (r, v) => r.stage === v), optF('bkt', 'Position', BUCKETS, (r, v) => r.bucket === v), optF('clk', 'Clicks', [['1', '1 or more'], ['10', '10 or more'], ['100', '100 or more']], (r, v) => r.clicks >= +v), optF('imp', 'Impressions', [['100', '100 or more'], ['1000', '1,000 or more'], ['10000', '10,000 or more']], (r, v) => r.impr >= +v)];
    if (!sec) filters.push(optF('sec', 'Section', uniq(QA.map(r => r.sec)).sort(), (r, v) => r.sec === v));
    const allT = nb.length ? table('t-ss-qall', cols, nb, { sort: 'impr', file: 'queries-all', searchKeys: ['q', 'path', 'cluster'], pageSize: 25, placeholder: 'Filter queries or landing page', filters }) : empty(nodata(M));
    const sc = M.prevScoped;
    const lost = sc ? [...M.prevQ.values()].filter(p => p.clicks >= 3 && !QA.some(r => r.q === p.q)).map(p => ({ q: p.q, clicks: 0, impr: 0, ctr: 0, pos: 0, prevClicks: p.clicks, chg: -p.clicks, path: '', sec: '', cluster: '', intent: '-', stage: stageOf(p.q), brand: false, prevPos: p.pos })).sort((a, b) => b.prevClicks - a.prevClicks) : [];
    const groups = [
      ['A', 'Top performing queries', 'Most clicks.', nb.filter(r => r.clicks > 0).sort((a, b) => b.clicks - a.clicks).slice(0, 200), 'clicks'],
      ['B', 'High impressions, low CTR', 'On page one but clicked less than the position normally earns.', nb.filter(r => r.opp.includes('Fix title/meta')), 'impr'],
      ['C', 'Positions 4-10', 'On page one, not top 3.', nb.filter(r => r.bucket === '4-10'), 'impr'],
      ['D', 'Positions 11-20', 'Page two.', nb.filter(r => r.bucket === '11-20'), 'impr'],
      ['E', 'Positions 21-50', 'Deep pages: needs a stronger page.', nb.filter(r => r.bucket === '21-50'), 'impr'],
      ['F', 'Newly discovered queries', 'Not in the previous period list for this selection.', sc ? nb.filter(r => !M.prevQ.has(r.q) && r.impr >= 20) : [], 'impr', sc],
      ['G', 'Declining queries', 'Lost 30% or more of their clicks vs the previous period.', sc ? nb.filter(r => r.prevClicks >= 5 && r.chg <= -0.3 * r.prevClicks).sort((a, b) => a.chg - b.chg) : [], 'impr', sc],
      ['H', 'Lost queries', 'Had clicks in the previous period and no impressions now.', lost, 'prevClicks', sc, [colsQ[0], { k: 'prevClicks', l: 'Prev clicks', r: 1, f: r => fmtN(r.prevClicks) }, { k: 'prevPos', l: 'Prev position', r: 1, f: r => r.prevPos.toFixed(1) }]],
      ['I', 'High business-intent queries', 'Transactional or commercial wording (price, demo, software, vendor, platform).', nb.filter(r => r.biz), 'impr'],
      ['J', 'Long-tail queries', 'Four or more words.', nb.filter(r => r.words >= 4), 'impr'],
      ['K', 'Question-based queries', 'Contain what, how, why, which, best, vs and similar.', nb.filter(r => r.isQ), 'impr'],
      ['M', 'Growing queries', 'Gained 30% or more clicks vs the previous period.', sc ? nb.filter(r => r.prevClicks >= 3 && r.chg >= 0.3 * r.prevClicks).sort((a, b) => b.chg - a.chg) : [], 'impr', sc],
      ['N', 'Close to the Top 3', 'Positions 3-5 with real impressions.', nb.filter(r => r.pos > 3 && r.pos <= 5 && r.impr >= 30), 'impr'],
      ['O', 'Close to the Top 10', 'Positions 10-13: one push puts them on page one.', nb.filter(r => r.pos > 10 && r.pos <= 13 && r.impr >= 30), 'impr'],
      ['P', 'Entering the Top 20', 'Now in the top 20, but were beyond position 20 or absent in the previous period.', sc ? nb.filter(r => r.pos <= 20 && r.impr >= 20 && (!M.prevQ.has(r.q) || M.prevQ.get(r.q).pos > 20)) : [], 'impr', sc],
      ['Q', 'Losing Top 10 positions', 'Were in the top 10 in the previous period, now below position 10.', sc ? nb.filter(r => M.prevQ.has(r.q) && M.prevQ.get(r.q).pos > 0 && M.prevQ.get(r.q).pos <= 10 && r.pos > 10) : [], 'impr', sc],
      ['R', 'Comparison queries', 'vs, compare, alternative, best or top wording.', nb.filter(r => /\b(vs|versus|compare|comparison|alternatives?|best|top)\b/i.test(r.q)), 'impr'],
      ['L', 'Queries without a relevant landing page', 'Real impressions, but the ranking page shares no words with the query or ranks beyond position 20.', nb.filter(r => r.impr >= 30 && (!r.relevant || r.pos > 20)), 'impr']
    ];
    const gh = groups.map(([k, t, d, rows, sort, ok, c]) => acc(false, 'target', 'green', k + '. ' + t, d, ok === false ? 'needs previous period' : rows.length + ' queries', ok === false ? empty('Needs the previous-period query list for this selection (live Search Console session).') : gQ('g' + k, rows, sort, c))).join('');
    const cl = new Map(); nb.forEach(r => { const o = cl.get(r.cluster) || { name: r.cluster, n: 0, clicks: 0, impr: 0, pw: 0, qs: [] }; o.n++; o.clicks += r.clicks; o.impr += r.impr; o.pw += r.pos * r.impr; o.qs.push(r); cl.set(r.cluster, o); });
    const modeOf = a => { const m = {}; a.forEach(x => { if (x) m[x] = (m[x] || 0) + 1; }); const e = Object.entries(m).sort((x, y) => y[1] - x[1])[0]; return e ? e[0] : ''; };
    const clRows = [...cl.values()].filter(o => o.n >= 2).map(fin).map(o => { const q = o.qs.slice().sort((a, b) => b.impr - a.impr), pg = {}; q.forEach(x => { if (x.path) pg[x.path] = (pg[x.path] || 0) + x.impr; }); const pgs = Object.entries(pg).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]), weak = q.filter(x => !x.relevant || x.pos > 20).length, near = q.filter(x => x.pos > 3 && x.pos <= 20).length;
      return { ...o, top: q.slice(0, 3).map(x => x.q).join(' | '), intentM: modeOf(q.map(x => x.intent)), nQ: q.filter(x => x.isQ).length, pgsM: pgs.join(' | '), gapM: weak ? weak + ' of ' + q.length + ' queries have no relevant page or rank beyond 20' : 'covered by ranking pages', actM: weak >= Math.ceil(q.length / 2) ? 'Create or expand a page for this topic' : near ? 'Push ' + near + ' queries in positions 4-20 (content, links)' : 'Maintain and add internal links' }; }).sort((a, b) => b.impr - a.impr);
    const clT = acc(false, 'target', 'violet', 'Keyword clusters', 'Related queries grouped by their most common term.', clRows.length + ' clusters', clRows.length ? table('t-ss-qcl', [{ k: 'name', l: 'Cluster', f: r => esc(r.name), csv: r => r.name }, { k: 'n', l: 'Queries', r: 1, f: r => fmtN(r.n) }, C.clicks, C.impr, C.ctr, C.pos, { k: 'intent', l: 'Main intent', f: r => esc(r.intentM || '-'), csv: r => r.intentM || '' }, { k: 'nq', l: 'Questions', r: 1, f: r => fmtN(r.nQ || 0), csv: r => r.nQ || 0 }, { k: 'pgs', l: 'Ranking pages', f: r => esc(r.pgsM || '-'), csv: r => r.pgsM || '' }, { k: 'gap', l: 'Content gap', f: r => esc(r.gapM || '-'), csv: r => r.gapM || '' }, { k: 'act', l: 'Recommended action', f: r => esc(r.actM || '-'), csv: r => r.actM || '' }, { k: 'top', l: 'Top queries', f: r => esc(r.top), csv: r => r.top }], clRows, { sort: 'impr', file: 'query-clusters', searchKeys: ['name', 'top'], pageSize: 25 }) : empty('No clusters of 2 or more queries.'));
    return { body: strip + acc(true, 'target', 'indigo', 'All queries', 'Non-branded queries only, for action. Filter by intent, funnel, position, clicks, impressions' + (sec ? '' : ', section') + ' or landing page. Branded queries are counted above and listed at the bottom for reference.', nb.length + ' queries', allT) + gh + clT + acc(false, 'target', 'teal', 'Branded queries (reference only)', 'People searching for Unstop by name. Not used for any action above.', br.length + ' queries', br.length ? table('t-ss-qbr', cols, br, { sort: 'impr', file: 'queries-branded', searchKeys: ['q', 'path'], pageSize: 25, placeholder: 'Filter branded queries' }) : empty('No branded queries in this selection.')), ids: ['qall', 'qcl', 'qbr'].concat(groups.map(g => 'g' + g[0])) };
  }

  // ── Questions & FAQ intelligence ──
  function questionsTab(M, sec) {
    const QA = M.QA, nbq = QA.filter(r => !r.brand && r.isQ);
    const qcols = [colsQ[0], C.clicks, C.impr, C.ctr, C.pos, { k: 'path', l: 'Landing page', cls: 'u', f: r => urlCell(r.p, r.path), csv: r => r.p }, { k: 'intent', l: 'Intent', f: r => esc(r.intent), csv: r => r.intent }, { k: 'stage', l: 'Funnel', f: r => r.stage, csv: r => r.stage }, colChg];
    const gT = (id, rows, sort) => rows.length ? table('t-ss-' + id, qcols, rows, { sort, file: 'questions-' + id, searchKeys: ['q', 'path'], pageSize: 25, placeholder: 'Filter questions' }) : empty('Nothing found in the loaded data.');
    const sc = M.prevScoped;
    const groups = [
      ['A', 'Top searched questions', 'Most impressions: how often Unstop appeared for the question, not its search volume.', nbq, 'impr'],
      ['C', 'Questions with the most clicks', '', nbq.filter(r => r.clicks > 0), 'clicks'],
      ['D', 'Questions with low CTR', 'Position 10 or better, clicked less than the position normally earns.', nbq.filter(r => r.opp.includes('Fix title/meta')), 'impr'],
      ['E', 'Questions at positions 4-20', 'Close to the top: add a direct answer.', nbq.filter(r => r.pos > 3 && r.pos <= 20), 'impr'],
      ['F', 'Newly emerging questions', 'Not in the previous period list for this selection.', sc ? nbq.filter(r => !M.prevQ.has(r.q) && r.impr >= 10) : [], 'impr', sc],
      ['G', 'Questions with no dedicated landing page', 'The ranking page shares no words with the question, or ranks beyond position 20.', nbq.filter(r => !r.relevant || r.pos > 20), 'impr'],
      ['H', 'Questions with commercial intent', 'Price, demo, best, vs, software, vendor wording.', nbq.filter(r => r.biz), 'impr'],
      ['I', 'Questions with informational intent', 'Learning questions.', nbq.filter(r => !r.biz), 'impr'],
      ['J', 'Questions with weak content coverage', 'Real impressions but the page is not clearly about it (no shared words) or it ranks beyond position 15.', nbq.filter(r => r.impr >= 50 && (!r.relevant || r.pos > 15)), 'impr'],
      ['K', 'Questions with AEO relevance', 'What / how / why / which / who questions ranking in the top 20: short direct answers here are the ones AI answers tend to quote.', nbq.filter(r => /^(what|how|why|which|who|when|where)\b/i.test(r.q.trim()) && r.pos <= 20 && r.impr >= 30), 'impr']
    ];
    const gh = groups.map(([k, t, d, rows, sort, ok]) => acc(k === 'A', 'target', 'indigo', k + '. ' + t, d, ok === false ? 'needs previous period' : rows.length + ' questions', ok === false ? empty('Needs the previous-period query list for this selection (live Search Console session).') : gT('f' + k, rows, sort))).join('');
    // FAQ opportunity engine
    const bySec = new Map(); M.pages.slice().sort((a, b) => b.clicks - a.clicks).forEach(p => { const a = bySec.get(p.sec) || []; a.push(p); bySec.set(p.sec, a); });
    const topic = new Map(); nbq.forEach(r => { const o = topic.get(r.cluster) || { n: 0, impr: 0 }; o.n++; o.impr += r.impr; topic.set(r.cluster, o); });
    const cap = q => { const t = q.trim(); return t.charAt(0).toUpperCase() + t.slice(1) + (/\?$/.test(t) || !/^(what|how|why|which|where|when|who|can|is|are|does|do|should)\b/i.test(t) ? '' : '?'); };
    const faq = nbq.filter(r => r.impr >= 20).slice(0, 150).map(r => {
      const tp = topic.get(r.cluster) || { n: 0, impr: 0 };
      const separate = r.pos > 20 && !r.relevant && tp.n >= 3 && tp.impr >= 200;
      const links = (bySec.get(r.sec) || []).filter(p => p.p !== r.p).slice(0, 2).map(p => p.path).join(' | ');
      return { ...r, answered: r.pos <= 5 ? 'Likely (ranks top 5)' : r.pos <= 10 ? 'Partly (page one)' : 'Not confirmed', decision: separate ? 'Dedicated page / guide' : 'FAQ on ' + r.path, head: cap(r.q), guide: 'Direct answer in 40-60 words first, then 2-3 supporting points' + (r.stage === 'BOFU' ? ' and a demo/pricing link' : r.stage === 'MOFU' ? ' and a short comparison' : ''), links };
    });
    const fcols = [colsQ[0], C.impr, C.pos, { k: 'path', l: 'Existing page', cls: 'u', f: r => urlCell(r.p, r.path), csv: r => r.p }, { k: 'intent', l: 'Intent', f: r => esc(r.intent), csv: r => r.intent }, { k: 'answered', l: 'Page answers it?', f: r => esc(r.answered), csv: r => r.answered }, { k: 'decision', l: 'Decision', f: r => esc(r.decision), csv: r => r.decision }, { k: 'head', l: 'Suggested FAQ heading', f: r => esc(r.head), csv: r => r.head }, { k: 'guide', l: 'Answer guidance', f: r => esc(r.guide), csv: r => r.guide }, { k: 'links', l: 'Internal links', f: r => esc(r.links || '-'), csv: r => r.links }];
    const faqT = acc(true, 'target', 'green', 'FAQ opportunity engine', 'For each question: the page that ranks, whether it likely answers it, whether it needs a FAQ or a dedicated page, a heading, answer guidance and internal links. "Page answers it?" is inferred from ranking: the page text itself is not read.', faq.length + ' questions', faq.length ? table('t-ss-faq', fcols, faq, { sort: 'impr', file: 'faq-engine', searchKeys: ['q', 'path', 'head'], pageSize: 25, placeholder: 'Filter questions' }) : empty('Nothing found in the loaded data.'));
    const strip = `<div class="ss-kpi">${[['Question queries', fmtN(nbq.length)], ['Impressions on questions', fmtN(sum(nbq, 'impr'))], ['Clicks on questions', fmtN(sum(nbq, 'clicks'))], ['FAQ opportunities', fmtN(faq.length)], ['Need a dedicated page', fmtN(faq.filter(r => r.decision.startsWith('Dedicated')).length)]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><p class="meta">Impressions show how often Unstop appeared for a question in Google. They are not the question's search volume. A question is any non-branded query containing what, how, why, which, where, when, who, can, is, are, does, do, should, best, vs, difference between, benefits of, types of, or ending in "?". Similar questions are grouped by topic so you do not create duplicate FAQ pages.</p>`;
    return { body: (QA.length ? '' : empty(nodata(M))) + strip + faqT + gh, ids: ['faq'].concat(groups.map(g => 'f' + g[0])) };
  }


  // main queries per landing page (non-branded first), with the full live list one click away
  const colSeg = { k: 'seg', l: 'B2B / B2E', f: r => { const p = pathOnly(r.p || r.path), a = autoSeg(p), o = ovrAll()[nPath(p)], cur = segOf(p); return `<select data-ovr="${esc(nPath(p))}" data-auto="${a || ''}" title="${o ? 'Manual override (auto: ' + String(a).toUpperCase() + ')' : 'Auto classified. Change to override.'}"><option value="b2b" ${cur === 'b2b' ? 'selected' : ''}>B2B</option><option value="b2e" ${cur === 'b2e' ? 'selected' : ''}>B2E</option></select>${o ? ' *' : ''}`; }, csv: r => String(segOf(pathOnly(r.p || r.path)) || '').toUpperCase() };
  const gaCol = (k, l, f) => ({ k: 'ga_' + k, l, r: 1, f: r => { const o = DMP.get(lpNorm(r.p || r.path)); return o ? fmtN(o[k] || 0) : '-'; }, csv: r => { const o = DMP.get(lpNorm(r.p || r.path)); return o ? o[k] || 0 : ''; } });
  const colProf = { k: 'prof', l: 'Profile', f: r => `<a href="${href({ seg: curSc(), t: 'page', u: nPath(r.p || r.path) })}">Open ▸</a>`, csv: r => '' };
  const pageCols = [colPage, colProf, colSeg, colSec, C.clicks, colPrev, colChg, C.impr, C.ctr, C.pos,
    { k: 'top', l: 'Main queries (position)', f: r => esc(r.top || '-'), csv: r => r.top },
    { k: 'nq', l: 'All queries', r: 1, f: r => `<a href="#" data-pg="${esc(r.p)}">${r.nq == null ? 'view' : fmtN(r.nq) + ' ▸'}</a>`, csv: r => r.nq == null ? '' : r.nq }, colOpp,
    gaCol('oSess', 'GA4 organic sessions'), gaCol('oClicks', 'Demo clicks'), gaCol('oSubmit', 'Form submissions'), gaCol('oBooking', 'Bookings'),
    leadCol('t', 'Leads (sheet, all time)'), leadCol('l28', 'Leads last 28 days'), leadCol('off', 'Official-email leads')];
  function pageRows(M) {
    const pq = new Map(); M.QA.forEach(q => q.pages.forEach(p => { const a = pq.get(p.p) || []; a.push({ q: q.q, impr: p.impr, clicks: p.clicks, pos: p.pos, brand: q.brand }); pq.set(p.p, a); }));
    return M.pages.map(r => {
      const all = (pq.get(r.p) || []).sort((a, b) => b.impr - a.impr), nb = all.filter(x => !x.brand);
      const top = nb.slice(0, 5).map(x => x.q + ' (#' + x.pos.toFixed(0) + ')').join(' | ');
      const tags = []; if (r.pos > 3 && r.pos <= 10) tags.push('Push to top 3'); if (r.pos > 10 && r.pos <= 20) tags.push('Move to page 1'); if (r.pos <= 10 && r.impr >= 100 && M.exp(r.pos) > 0 && r.ctr < M.exp(r.pos) * 0.7) tags.push('Rewrite title/meta'); if (r.impr >= 300 && r.clicks <= 2) tags.push('Fix intent');
      return { ...r, top, nq: nb.length, opp: tags.join(' + ') };
    });
  }
  // click "All queries": every query for that page straight from Search Console (up to 500), not just the loaded rows

  const barsHtml = (vals, labs, color, fmt) => { const mx = Math.max(...vals, 1); return `<div style="overflow-x:auto;padding-bottom:6px"><div style="display:flex;align-items:flex-end;min-width:max-content;gap:2px">${vals.map((y, i) => { const prev = i ? vals[i - 1] : null, ch = prev ? (y - prev) / prev * 100 : null; return `<div style="flex:0 0 70px;text-align:center;font-family:Inter,system-ui,sans-serif"><div style="font-size:13px;font-weight:700;color:#111827">${fmt(y)}</div><div style="font-size:11px;height:14px;color:${ch == null ? 'transparent' : ch >= 0 ? '#188038' : '#d93025'}">${ch == null ? '-' : (ch >= 0 ? '+' : '') + ch.toFixed(0) + '%'}</div><div style="height:${Math.max(3, y / mx * 100)}px;background:${color};border-radius:4px 4px 0 0;margin:2px 12px 0"></div><div style="border-top:2px solid #cfd6df;padding-top:4px;font-size:12px;font-weight:700;color:#111827">${labs[i][0]}</div><div style="font-size:10px;color:#5f6b7a">${labs[i][1]}</div></div>`; }).join('')}</div></div>`; };
  async function pageTrend(url, A) {
    const src = window.CW_SOURCE; if (!src || !src.gsc || !src.end) return '';
    const BV = curB(), end = new Date(src.end + 'T00:00:00Z'), iso = d => d.toISOString().slice(0, 10), start = new Date(end - 118 * 864e5), brx = brxOf(A);
    const fl = [{ dimension: 'page', operator: 'equals', expression: url }];
    const pull = async mode => { const f = fl.concat(mode === 'nb' ? [{ dimension: 'query', operator: 'excludingRegex', expression: brx }] : []); const d = await src.gsc.query({ startDate: iso(start), endDate: src.end, type: 'web', dimensions: ['date'], rowLimit: 1000, dimensionFilterGroups: [{ groupType: 'and', filters: f }] }); return d.rows || []; };
    const acc = (rows, sg, m) => rows.forEach(r => { const n = Math.floor((end - new Date(r.keys[0] + 'T00:00:00Z')) / 864e5 / 7), o = m.get(n) || { c: 0, i: 0 }; o.c += sg * r.clicks; o.i += sg * r.impressions; m.set(n, o); });
    const m = new Map();
    if (BV === 'all') acc(await pull('all'), 1, m); else if (BV === 'nb') acc(await pull('nb'), 1, m); else { acc(await pull('all'), 1, m); acc(await pull('nb'), -1, m); }
    const ws = []; for (let n = 16; n >= 0; n--) ws.push(n);
    const lab = n => { const e = new Date(end - n * 7 * 864e5), b = new Date(e - 6 * 864e5); return [n === 0 ? 'Latest' : 'W' + (17 - n), iso(b).slice(5) + '→' + iso(e).slice(5)]; };
    const labs = ws.map(lab), cv = ws.map(n => (m.get(n) || { c: 0 }).c), iv = ws.map(n => (m.get(n) || { i: 0 }).i);
    return `<h3 style="margin:12px 0 4px">Weekly clicks (${BV === 'nb' ? 'non-branded' : BV === 'br' ? 'branded' : 'all'})</h3>${barsHtml(cv, labs, '#34a853', fmtN)}<h3 style="margin:12px 0 4px">Weekly impressions</h3>${barsHtml(iv, labs, '#4285f4', fmtN)}`;
  }

  function wirePd(M) {
    const view = document.getElementById('view'); if (!view) return;
    view.addEventListener('click', async e => {
      const a = e.target.closest('[data-pg]'); if (!a) return; e.preventDefault();
      const url = a.dataset.pg, box = document.getElementById('ss-pd'); if (!box) return;
      const src = window.CW_SOURCE, name = pathOnly(url);
      box.innerHTML = `<div class="panel" style="margin-top:14px"><div class="panel-b">Loading all queries for ${esc(name)}...</div></div>`;
      let rows = null, live = false;
      if (src && src.pageQueries && src.start && src.end) { try { rows = await src.pageQueries(url, src.start, src.end); live = true; } catch (err) { rows = null; } }
      if (!rows) rows = M.qp.filter(r => r.p === url).map(r => ({ q: r.q, clicks: r.clicks, impr: r.impr, pos: r.pos }));
      rows = rows.map(r => ({ ...r, ctr: r.impr ? r.clicks / r.impr * 100 : 0, brand: M.A.isBrand ? M.A.isBrand(r.q) : false })).sort((x, y) => y.impr - x.impr);
      const all0 = rows, nb = rows.filter(r => !r.brand), bq = rows.length - nb.length; rows = nb;
      box.innerHTML = `<div class="panel" style="margin-top:14px"><div class="panel-h"><h2>${esc(name)}</h2></div><div class="panel-b"><p class="meta">${nb.length} non-branded queries${live ? ' from Search Console for the selected dates (up to 500 by impressions)' : ' from the loaded data'}; ${bq} branded queries left out.</p>
        <div class="tw"><table><thead><tr><th>Query</th><th class="r">Clicks</th><th class="r">Impressions</th><th class="r">CTR</th><th class="r">Position</th><th>Funnel</th></tr></thead><tbody>${nb.slice(0, 500).map(r => `<tr><td style="white-space:normal;min-width:260px">${esc(r.q)}</td><td class="r">${fmtN(r.clicks)}</td><td class="r">${fmtN(r.impr)}</td><td class="r">${r.ctr.toFixed(1)}%</td><td class="r">${(+r.pos).toFixed(1)}</td><td>${stageOf(r.q)}</td></tr>`).join('')}</tbody></table></div></div></div>`;
      box.scrollIntoView({ block: 'nearest' });
      pageTrend(url, M.A).then(h => { const pb = box.querySelector('.panel-b'); if (pb && h) pb.insertAdjacentHTML('afterbegin', h); }).catch(() => { });
    });
  }


  // ── keyword rankings: buckets, movement, push list ──
  function rankingsTab(M, sec) {
    const BV = curB(), QA = M.QA.filter(r => BV === 'all' ? true : (BV === 'nb' ? !r.brand : r.brand));
    const pp = q => { const o = M.prevQ.get(q); return o && o.impr ? o.pos : null; };
    QA.forEach(r => { r.prevPos = pp(r.q); r.move = r.prevPos == null ? null : r.prevPos - r.pos; });
    const B = [['Top 3', 0, 3], ['4-10', 3, 10], ['11-20', 10, 20], ['21-50', 20, 50], ['51+', 50, 1e9]];
    const bk = (l, a, b) => { const cur = QA.filter(r => r.pos > a && r.pos <= b || (a === 0 && r.pos <= b)), pv = M.hasPrevQ ? [...M.prevQ.values()].filter(o => (BV === 'all' || (BV === 'nb') === !(M.A.isBrand && M.A.isBrand(o.q))) && o.pos > a && o.pos <= b && QA.some(x => x.q === o.q)).length : null; return { l, n: cur.length, clicks: sum(cur, 'clicks'), impr: sum(cur, 'impr'), pn: pv, d: pv == null ? null : cur.length - pv }; };
    const bs = B.map(([l, a, b]) => bk(l, a, b));
    const bucketT = `<div class="tw"><table class="un-mini"><thead><tr><th>Position</th><th class="r">Keywords</th><th class="r">vs prev (same queries)</th><th class="r">Clicks</th><th class="r">Impressions</th></tr></thead><tbody>${bs.map(o => `<tr><td><b>${o.l}</b></td><td class="r">${fmtN(o.n)}</td><td class="r">${o.d == null ? '-' : `<span style="color:${o.d >= 0 ? '#188038' : '#d93025'}">${o.d >= 0 ? '+' : ''}${o.d}</span>`}</td><td class="r">${fmtN(o.clicks)}</td><td class="r">${fmtN(o.impr)}</td></tr>`).join('')}</tbody></table></div>`;
    const mv = { k: 'move', l: 'Moved', r: 1, f: r => r.move == null ? '-' : `<span style="color:${r.move >= 0 ? '#188038' : '#d93025'}">${r.move >= 0 ? '▲' : '▼'} ${Math.abs(r.move).toFixed(1)}</span>`, csv: r => r.move == null ? '' : r.move.toFixed(1) };
    const pv = { k: 'prevPos', l: 'Prev position', r: 1, f: r => r.prevPos == null ? '-' : r.prevPos.toFixed(1), csv: r => r.prevPos == null ? '' : r.prevPos.toFixed(1) };
    const cols = [colsQ[0], colSecQ, C.impr, C.clicks, C.pos, pv, mv];
    const withP = QA.filter(r => r.prevPos != null && r.impr >= 5);
    const gain3 = withP.filter(r => r.pos <= 3 && r.prevPos > 3).sort((a, b) => b.impr - a.impr);
    const gain10 = withP.filter(r => r.pos <= 10 && r.prevPos > 10).sort((a, b) => b.impr - a.impr);
    const lost10 = withP.filter(r => r.pos > 10 && r.prevPos <= 10).sort((a, b) => b.impr - a.impr);
    const lost3 = withP.filter(r => r.pos > 3 && r.prevPos <= 3).sort((a, b) => b.impr - a.impr);
    const up = withP.filter(r => r.move >= 3).sort((a, b) => b.move - a.move), down = withP.filter(r => r.move <= -3).sort((a, b) => a.move - b.move);
    const push = QA.filter(r => r.pos > 3 && r.pos <= 20 && r.impr >= 20).map(r => ({ ...r, gain: Math.round(r.impr * Math.max(0, (M.exp(3) || 10) - r.ctr) / 100) })).sort((a, b) => b.gain - a.gain);
    const gcols = cols.slice(0, 5).concat([{ k: 'gain', l: 'Extra clicks if top 3 (est.)', r: 1, f: r => fmtN(r.gain), csv: r => r.gain }, colOpp]);
    let ni = 0; const sect = (open, t, d, rows, c, so) => acc(open, 'target', 'green', t, d, rows.length + ' keywords', tbl('rk' + (ni++), c, rows, so));
    const note = M.hasPrevQ ? '' : empty('Previous-period query positions are not loaded, so movement lists are empty. Bucket counts still work.');
    const lab = BV === 'nb' ? 'Non-branded' : BV === 'br' ? 'Branded' : 'All';
    return { body: note + `<p class="hint">${lab} keywords, current vs previous period. Position is impression-weighted; queries with fewer than 5 impressions are left out of movement lists.</p>` + bucketT +
      sect(true, 'Push to top 3', 'Positions 4-20 with the most extra clicks available if they reach position 3.', push, gcols, 'gain') +
      sect(false, 'Entered top 3', 'Moved into positions 1-3 this period.', gain3, cols, 'impr') +
      sect(false, 'Entered page 1', 'Moved from page 2+ to the top 10.', gain10, cols, 'impr') +
      sect(false, 'Dropped out of top 3', 'Were in the top 3, now lower. Defend these first.', lost3, cols, 'impr') +
      sect(false, 'Dropped off page 1', 'Were in the top 10, now on page 2 or lower.', lost10, cols, 'impr') +
      sect(false, 'Improved by 3+ places', 'Biggest gainers.', up, cols, 'move') + sect(false, 'Fell by 3+ places', 'Biggest losers.', down, cols, 'move'),
      ids: ['rk0', 'rk1', 'rk2', 'rk3', 'rk4', 'rk5', 'rk6'] };
  }


  // ── what to do first: ranked actions across sections, with estimated extra clicks ──
  function priorityTab(M) {
    const BV = curB(), QA = M.QA.filter(r => !r.brand), ex = p => M.exp(p) || 0, rows = [];
    const secs = new Map(); QA.forEach(r => { const a = secs.get(r.sec) || []; a.push(r); secs.set(r.sec, a); });
    const dec = new Set(((M.A.decay && M.A.decay.queries) || []).map(x => x.q));
    const add = (sec, action, why, list, gainFn) => { if (!list.length) return; const g = Math.round(list.reduce((a, r) => a + gainFn(r), 0)); const top = list.slice().sort((a, b) => b.impr - a.impr).slice(0, 3).map(r => r.q).join(' | '); rows.push({ sec, action, why, n: list.length, gain: g, top }); };
    secs.forEach((L, sec) => {
      add(sec, 'Push to top 3', 'Positions 4-10 with real impressions: improve content, internal links, backlinks', L.filter(r => r.pos > 3 && r.pos <= 10 && r.impr >= 30), r => r.impr * Math.max(0, ex(3) - r.ctr) / 100);
      add(sec, 'Move to page 1', 'Positions 11-20: strengthen the page or add a section for the query', L.filter(r => r.pos > 10 && r.pos <= 20 && r.impr >= 30), r => r.impr * Math.max(0, ex(10) - r.ctr) / 100);
      add(sec, 'Fix title / meta', 'Page 1 but CTR is well below normal for that position', L.filter(r => r.opp.includes('Fix title/meta')), r => r.impr * Math.max(0, ex(r.pos) - r.ctr) / 100);
      add(sec, 'Recover declining queries', 'Lost clicks vs previous period', L.filter(r => dec.has(r.q)), r => Math.max(0, -(r.chg || 0)));
      add(sec, 'Create / expand a page', 'Impressions but no page ranks in the top 20', L.filter(r => r.pos > 20 && r.impr >= 50), r => r.impr * 0.02);
    });
    rows.sort((a, b) => b.gain - a.gain); rows.forEach((r, i) => r.rank = i + 1);
    const cols = [{ k: 'sec', l: '#  Section', cls: 'q', f: r => `<span style="opacity:.6;margin-right:8px">${r.rank}</span><b>${esc(r.sec || '-')}</b>`, csv: r => r.sec }, { k: 'action', l: 'Action', f: r => esc(r.action), csv: r => r.action }, { k: 'n', l: 'Keywords', r: 1, f: r => fmtN(r.n), csv: r => r.n }, { k: 'gain', l: 'Est. extra clicks / period', r: 1, f: r => '+' + fmtN(r.gain), csv: r => r.gain }, { k: 'top', l: 'Top queries', f: r => esc(r.top), csv: r => r.top }, { k: 'why', l: 'Why', f: r => esc(r.why), csv: r => r.why }];
    const tot = rows.reduce((a, r) => a + r.gain, 0);
    return { body: (BV === 'br' ? empty('Actions are always computed on non-branded queries.') : '') + `<p class="hint">Ranked by estimated extra clicks per period (impressions x CTR gap to the normal CTR of the target position; rough estimate, not a forecast). Total on the table: <b>+${fmtN(tot)}</b> clicks. Estimates overlap between actions, so do not add them blindly.</p>` + actionViews(rows, () => tbl('pri', cols, rows, 'gain', 'Filter section or action')), ids: ['pri'], rows, tot };
  }
  // ── Action Center views: list / board / priority matrix / calendar ──
  const EFFORT = { 'Fix title / meta': 1, 'Push to top 3': 2, 'Recover declining queries': 2, 'Move to page 1': 2, 'Create / expand a page': 3 };
  const EFF_L = ['', 'Low', 'Medium', 'High'], ACT_ST = ['todo', 'doing', 'done'], ACT_STL = { todo: 'To do', doing: 'In progress', done: 'Done' };
  const akey = r => 'un:act:' + (r.sec || '') + '|' + r.action;
  const aget = r => { try { return localStorage.getItem(akey(r)) || 'todo'; } catch (e) { return 'todo'; } };
  const aset = (r, v) => { try { localStorage.setItem(akey(r), v); } catch (e) { } };
  let ACT_ROWS = [];
  document.addEventListener('click', e => { const b = e.target.closest('[data-act-i]'); if (!b) return; const r = ACT_ROWS[+b.dataset.actI]; if (!r) return; aset(r, b.dataset.to); rr(); });
  function actionViews(rows, listFn) {
    const h = location.hash, i = h.indexOf('?'), P = new URLSearchParams(i >= 0 ? h.slice(i + 1) : ''), av = P.get('av') || 'list';
    ACT_ROWS = rows;
    const lnk = (k, l) => { const q = new URLSearchParams(P); q.set('av', k); return `<a class="${av === k ? 'on' : ''}" href="${h.slice(0, i >= 0 ? i : h.length)}?${q.toString()}">${l}</a>`; };
    const sw = `<div class="ss-tabs" style="margin:6px 0">${lnk('list', 'List')}${lnk('board', 'Board')}${lnk('matrix', 'Priority matrix')}${lnk('calendar', 'Calendar')}</div>`;
    const card = (r, k) => `<div class="act-c"><b>${esc(r.sec || '-')}</b><div>${esc(r.action)}</div><small>+${fmtN(r.gain)} est. clicks · ${EFF_L[EFFORT[r.action] || 2]} effort</small><div class="act-mv">${ACT_ST.filter(x => x !== aget(r)).map(x => `<button type="button" class="btn-quiet" data-act-i="${k}" data-to="${x}">${ACT_STL[x]}</button>`).join('')}</div></div>`;
    if (!document.getElementById('act-css')) { const st = document.createElement('style'); st.id = 'act-css'; st.textContent = '.act-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.act-col{border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--surface);min-height:120px}.act-col h4{margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}.act-c{border:1px solid var(--line-soft,var(--line));border-radius:6px;padding:8px;margin-bottom:6px;font-size:12.5px}.act-c small{display:block;color:var(--muted);margin:2px 0 4px}.act-mv{display:flex;gap:4px;flex-wrap:wrap}.act-mv button{padding:2px 6px;font-size:11px}.act-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.act-m .act-col{min-height:90px}@media(max-width:900px){.act-g,.act-m{grid-template-columns:1fr}}'; document.head.appendChild(st); }
    let body;
    if (av === 'board') body = `<div class="act-g">${ACT_ST.map(s => `<div class="act-col"><h4>${ACT_STL[s]}</h4>${rows.map((r, k) => aget(r) === s ? card(r, k) : '').slice(0, 400).join('') || '<small class="hint">Empty</small>'}</div>`).join('')}</div><p class="hint">Status is saved in this browser only. There is no shared owner or due date data yet.</p>`;
    else if (av === 'matrix') { const med = rows.length ? rows.map(r => r.gain).sort((a, b) => a - b)[Math.floor(rows.length / 2)] : 0, q = [['Quick wins: high impact, low effort', r => r.gain >= med && EFFORT[r.action] === 1], ['Big bets: high impact, more effort', r => r.gain >= med && EFFORT[r.action] !== 1], ['Fill-ins: lower impact, low effort', r => r.gain < med && EFFORT[r.action] === 1], ['Park for later: lower impact, more effort', r => r.gain < med && EFFORT[r.action] !== 1]]; body = `<div class="act-g" style="grid-template-columns:repeat(2,minmax(0,1fr))">${q.map(([t, f]) => `<div class="act-col"><h4>${t}</h4>${rows.map((r, k) => f(r) && aget(r) !== 'done' ? card(r, k) : '').slice(0, 300).join('') || '<small class="hint">Nothing here</small>'}</div>`).join('')}</div><p class="hint">Impact = estimated extra clicks (split at the median). Effort is a rule of thumb by action type: title/meta Low, content updates Medium, new pages High.</p>`; }
    else if (av === 'calendar') { const todo = rows.map((r, k) => [r, k]).filter(([r]) => aget(r) !== 'done').sort((a, b) => (EFFORT[a[0].action] || 2) - (EFFORT[b[0].action] || 2) || b[0].gain - a[0].gain), W = 6, per = Math.max(1, Math.ceil(Math.min(todo.length, W * 5) / W)), d0 = new Date(); body = `<div class="act-g" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Array.from({ length: W }, (_, w) => { const st = new Date(d0.getTime() + w * 7 * 864e5), items = todo.slice(w * per, w * per + per); return `<div class="act-col"><h4>Week of ${st.toISOString().slice(0, 10)}</h4>${items.map(([r, k]) => card(r, k)).join('') || '<small class="hint">Nothing scheduled</small>'}</div>`; }).join('')}</div><p class="hint">A suggested order, not a commitment: low-effort items first, then by estimated impact (${per} per week). Nothing here is synced to a real calendar.</p>`; }
    else body = listFn();
    return sw + body;
  }

  function drill(A, D, seg, sec, tab) {
    const M = model(A, D, seg, sec), O = opportunities(M);
    const nonBrand = M.QA.filter(r => !r.brand);
    const tot = fin({ clicks: sum(M.pages, 'clicks'), impr: sum(M.pages, 'impr'), pw: M.pages.reduce((a, r) => a + r.pos * r.impr, 0) });
    const TABS = [['overview', 'Overview'], ['priority', 'What to do first'], ['queries', 'Search queries'], ['questions', 'Questions & FAQs'], ['rankings', 'Keyword rankings'], ['pages', 'Landing pages'], ['opps', 'SEO opportunities'], ['demo', 'Demo intelligence']];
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
        acc(false, 'target', 'indigo', 'Top landing pages', 'By clicks.', M.pages.length + ' pages', tbl('ovp', pageCols, pageRows(M), 'clicks', 'Filter pages or main queries'));
      ids = ['ov', 'ovp'];
    } else if (tab === 'queries') {
      { const r = queriesTab(M, sec); body = r.body; ids = r.ids; }
    } else if (tab === 'questions') {
      { const r = questionsTab(M, sec); body = r.body; ids = r.ids; }
    } else if (tab === 'demo') {
      { const r = demoTab(A, D, seg); return { html: back + tabs + r.html, mount: r.mount }; }
    } else if (tab === 'priority') {
      { const r = priorityTab(M); body = r.body; ids = r.ids; }
    } else if (tab === 'rankings') {
      { const r = rankingsTab(M, sec); body = r.body; ids = r.ids; }
    } else if (tab === 'pages') {
      const rows = pageRows(M);
      body = tbl('pg', pageCols, rows, 'clicks', 'Filter pages or main queries'); ids = ['pg'];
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
    const segName = seg === 'b2b' ? 'B2B SEO' : seg === 'b2e' ? 'B2E SEO' : 'Overall', label = segName + (sec ? ' › ' + sec : '');
    const html = back + head(sec || segName, label + ': Search Console queries and pages, with the next action for each.') + tabs + body + '<div id="ss-qd"></div><div id="ss-pd"></div>';
    return { html, mount: () => { draw(ids); wireQd(M); wirePd(M); } };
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


  // ── weekly / monthly trends (live date x page pull, last ~17 weeks) ──
  const ST = new Map();
  function ensureTrend(days, cap, nb, brx) {
    const src = window.CW_SOURCE; if (!src || src.kind !== 'api' || !src.gsc) return null;
    const end = src.end, key = 'tr|' + end + '|' + days + '|' + (nb ? 'nb' : 'all'); let st = ST.get(key); if (st) return st;
    st = { status: 'loading', rows: [], err: '' }; ST.set(key, st);
    const e = new Date(end + 'T00:00:00Z'), b = new Date(e.getTime() - (days - 1) * 864e5), iso = d => d.toISOString().slice(0, 10);
    const RX = '^https?://[^/]+/employers(/|\\?|$)';
    (async () => {
      for (let startRow = 0; startRow < cap; startRow += 25000) {
        const d = await src.gsc.query({ startDate: iso(b), endDate: end, type: 'web', dimensions: ['date', 'page'], rowLimit: 25000, startRow, dimensionFilterGroups: [{ groupType: 'and', filters: [{ dimension: 'page', operator: 'includingRegex', expression: RX }].concat(nb ? [{ dimension: 'query', operator: 'excludingRegex', expression: brx }] : []) }] });
        const rs = d.rows || []; rs.forEach(r => st.rows.push({ d: r.keys[0], p: r.keys[1], clicks: r.clicks, impr: r.impressions, pos: r.position }));
        if (rs.length < 25000) break;
      }
      st.status = 'done'; rr();
    })().catch(x => { st.status = 'error'; st.err = String(x && x.message || x); rr(); });
    return st;
  }
  function trends(P, A0) {
    const dseg = curSc(), gran = P.get('g') === 'month' ? 'month' : 'week';
    const pill = (arr, cur, mk) => `<div class="ss-tabs" style="margin:6px 0">${arr.map(([k, l]) => `<a class="${cur === k ? 'on' : ''}" style="${cur === k ? 'font-weight:800' : 'font-weight:500'}" href="${mk(k)}">${l}</a>`).join('')}</div>`;
    const sel = `<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">${pill([['week', 'Weekly'], ['month', 'Monthly']], gran, k => href({ seg: 'trends', d: dseg, g: k, b: P.get('b'), n: P.get('n') }))}${pill([['', 'Last 6'], ['all', gran === 'month' ? 'All 16 months' : 'All 17 weeks']], P.get('n') === 'all' ? 'all' : '', k => href({ seg: 'trends', d: dseg, g: gran, b: P.get('b'), n: k }))}</div>`;
    const bv = ['nb', 'all', 'br'].includes(P.get('b')) ? P.get('b') : 'nb';
    const brx = brxOf(A0);
    const gT = nb => gran === 'month' ? ensureTrend(490, 500000, nb, brx) : ensureTrend(119, 200000, nb, brx);
    if (!window.CW_SOURCE || window.CW_SOURCE.kind !== 'api') return { html: sel + empty('Weekly/monthly trends need live Search Console data. Connect Search Console (live).') };
    const Tn = bv !== 'all' ? gT(true) : null, Ta = bv !== 'nb' ? gT(false) : null;
    const T = { status: [Tn, Ta].filter(Boolean).some(x => x.status === 'error') ? 'error' : [Tn, Ta].filter(Boolean).every(x => x.status === 'done') ? 'done' : 'loading', err: [Tn, Ta].filter(Boolean).map(x => x.err).join(' '), rows: [] };
    if (!T) return { html: sel + empty('Weekly/monthly trends need live Search Console data. Connect Search Console (live).') };
    if (T.status === 'loading') return { html: sel + empty('Loading daily /employers/ data from Search Console (monthly view goes back ~16 months, can take a minute)...') };
    if (T.status === 'error') return { html: sel + empty('Could not load trend data: ' + T.err) };
    const endD = new Date(window.CW_SOURCE.end + 'T00:00:00Z');
    const bucket = d => { const t = new Date(d + 'T00:00:00Z'); if (gran === 'month') return d.slice(0, 7); const n = Math.floor((endD - t) / 864e5 / 7); return 'W' + String(99 - n).padStart(2, '0'); };
    const lab = (k, last) => gran === 'month' ? k : (new Date(endD - (99 - +k.slice(1)) * 7 * 864e5 - 6 * 864e5)).toISOString().slice(5, 10) + '→' + (new Date(endD - (99 - +k.slice(1)) * 7 * 864e5)).toISOString().slice(5, 10);
    const by = new Map(); // sec -> bucket -> agg
    const srcs = bv === 'nb' ? [[Tn, 1]] : bv === 'all' ? [[Ta, 1]] : [[Ta, 1], [Tn, -1]];
    srcs.forEach(([TT, sgn]) => TT.rows.forEach(r => { const path = pathOnly(r.p), sg = segOf(path); if (!sg || (dseg !== 'all' && dseg !== sg)) return; const sc = sectionOf(path), b = bucket(r.d); [sc, '__ALL'].forEach(k => { const m = by.get(k) || new Map(); by.set(k, m); const o = m.get(b) || { clicks: 0, impr: 0, pw: 0 }; o.clicks += sgn * r.clicks; o.impr += sgn * r.impr; o.pw += sgn * r.pos * r.impr; m.set(b, o); }); }));
    const all = by.get('__ALL'); if (!all) return { html: sel + empty('No /employers/ data found.') };
    let keys = [...all.keys()].sort(); if (gran === 'week') keys = keys.filter(k => +k.slice(1) >= 99 - 16); const showAll = P.get('n') === 'all'; if (!showAll) keys = keys.slice(-6); 
    const partialFirst = gran === 'month', partialLast = gran === 'month' && keys.length;
    const chart = (m, metric, color) => { const v = keys.map(k => { const o = m.get(k); return o ? (metric === 'ctr' ? (o.impr ? o.clicks / o.impr * 100 : 0) : o[metric]) : 0; }); const mx = Math.max(...v, 1), fv = y => metric === 'ctr' ? y.toFixed(2) + '%' : fmtN(Math.round(y));
      const cols = v.map((y, i) => { const t = lab(keys[i]).split('→'), prev = i ? v[i - 1] : null, ch = prev ? (y - prev) / prev * 100 : null; return `<div style="flex:0 0 78px;text-align:center;display:flex;flex-direction:column;justify-content:flex-end;font-family:Inter,system-ui,sans-serif"><div style="font-size:14px;font-weight:700;color:#111827">${fv(y)}</div><div style="font-size:11px;height:14px;color:${ch == null ? 'transparent' : ch >= 0 ? '#188038' : '#d93025'}">${ch == null ? '-' : (ch >= 0 ? '+' : '') + ch.toFixed(0) + '%'}</div><div style="height:${Math.max(3, y / mx * 150)}px;background:${color};border-radius:4px 4px 0 0;margin:2px 14px 0"></div><div style="border-top:2px solid #cfd6df;padding-top:5px;font-size:13px;font-weight:700;color:#111827">${gran === 'month' ? esc(new Date(keys[i] + '-01T00:00:00Z').toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' })) : (i === keys.length - 1 ? 'Latest' : 'W' + (+keys[i].slice(1) - 82))}</div>${gran === 'month' ? (i === 0 || (i === keys.length - 1 && lastPart) ? '<div style="font-size:11px;color:#5f6b7a">partial</div>' : '') : `<div style="font-size:11px;color:#5f6b7a">${t[0]}<br>${t[1]}</div>`}</div>`; }).join('');
      return `<div style="overflow-x:auto;padding-bottom:6px"><div style="display:flex;align-items:flex-end;min-width:max-content;height:auto;gap:2px">${cols}</div></div>`; };
    const lastPart = gran === 'month' && window.CW_SOURCE && window.CW_SOURCE.end.slice(8) !== String(new Date(Date.UTC(+window.CW_SOURCE.end.slice(0, 4), +window.CW_SOURCE.end.slice(5, 7), 0)).getUTCDate()).padStart(2, '0'), off = lastPart ? 1 : 0, cur = keys[keys.length - 1 - off], prv = keys[keys.length - 2 - off];
    const g = (m, k) => { const o = m.get(k) || { clicks: 0, impr: 0, pw: 0 }; return fin({ ...o }); };
    const a = g(all, cur), b = g(all, prv);
    const kp = [['Clicks', fmtN(a.clicks) + dl(a.clicks, b.clicks, 'n')], ['Impressions', fmtN(a.impr) + dl(a.impr, b.impr, 'n')], ['CTR', a.ctr.toFixed(1) + '%' + dl(a.ctr, b.ctr, 'pct')], ['Avg position', a.pos.toFixed(1) + dl(a.pos, b.pos, 'pos')]];
    const order = (dseg === 'b2b' ? B2B_ORDER : dseg === 'b2e' ? B2E_ORDER : B2E_ORDER.concat(B2B_ORDER)).filter(x => by.has(x));
    const hdr = keys.map((k, i) => `<th class="r">${gran === 'month' ? esc(k) : (i === keys.length - 1 ? 'Latest' : 'W' + (+k.slice(1) - 82)) + '<br><small style="font-weight:400;opacity:.7">' + esc(lab(k)) + '</small>'}</th>`).join('');
    const rowsHtml = (metric) => order.map(sc => { const m = by.get(sc), c = m.get(cur), p = m.get(prv); const vals = keys.map(k => { const o = m.get(k); return o ? o[metric] : 0; }); const ch = (p && p[metric]) ? ((c ? c[metric] : 0) - p[metric]) / p[metric] * 100 : null; return `<tr><td>${esc(sc)}</td>${vals.map(v => `<td class="r">${fmtN(v)}</td>`).join('')}<td class="r">${ch == null ? '-' : `<span style="color:${ch >= 0 ? '#34a853' : '#ea4335'}">${ch >= 0 ? '+' : ''}${ch.toFixed(0)}%</span>`}</td></tr>`; }).join('');
    const tb = (metric, t) => `<h3 style="margin:16px 0 6px">${t} by section</h3><div class="tw"><table class="un-mini ss-tr"><thead><tr><th>Section</th>${hdr}<th class="r">${gran === 'month' ? 'MoM' : 'WoW'}</th></tr></thead><tbody>${rowsHtml(metric)}</tbody></table></div>`;
    const note = gran === 'month' ? empty('Monthly view covers ~16 months. The first and the current month are partial, so compare full months only.') : empty('Weeks end on the last Search Console date; the latest week is complete. Last point is compared with the one before it.');
    return { html: sel + note + `<div class="ss-kpi">${kp.map(([l, v]) => `<div><span>${gran === 'month' ? (lastPart ? 'Last full month' : 'Latest month') : 'Latest week'}: ${l}</span><b>${v}</b></div>`).join('')}</div><h3 style="margin:14px 0 4px">Clicks</h3>${chart(all, 'clicks', '#34a853')}<h3 style="margin:14px 0 4px">Impressions</h3>${chart(all, 'impr', '#4285f4')}<h3 style="margin:14px 0 4px">CTR %</h3>${chart(all, 'ctr', '#f29900')}` + tb('clicks', 'Clicks') + tb('impr', 'Impressions') };
  }


  // ── Gen AI / AEO: import of the Search Console "Generative AI" report CSV exports (no API confirmed) ──
  const GK = 'un:genai-csv';
  const csvRows = t => { const out = []; let row = [], cur = '', q = false; t = t.replace(/^﻿/, ''); for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); out.push(row); row = []; cur = ''; } else cur += c; } if (cur || row.length) { row.push(cur); out.push(row); } return out.filter(r => r.some(x => x.trim())); };
  const num = x => { const v = parseFloat(String(x || '').replace(/[,%\s]/g, '')); return isFinite(v) ? v : 0; };
  function parseGenai(text, name) {
    const R = csvRows(text); if (R.length < 2) return null; const h = R[0].map(x => x.trim().toLowerCase());
    const ci = h.findIndex(x => /click/.test(x)), ii = h.findIndex(x => /impression/.test(x));
    const pi = h.findIndex(x => /page|url/.test(x)), di = h.findIndex(x => /date/.test(x)), ki = h.findIndex(x => /countr/.test(x)), vi = h.findIndex(x => /device/.test(x));
    if (ci < 0 || ii < 0) return null;
    const kind = pi >= 0 ? 'pages' : di >= 0 ? 'dates' : ki >= 0 ? 'countries' : vi >= 0 ? 'devices' : null; if (!kind) return null;
    const ix = pi >= 0 ? pi : di >= 0 ? di : ki >= 0 ? ki : vi;
    return { kind, name, rows: R.slice(1).map(r => ({ k: (r[ix] || '').trim(), clicks: num(r[ci]), impr: num(r[ii]) })).filter(r => r.k) };
  }
  const gLoad = () => { try { return JSON.parse(localStorage.getItem(GK) || '{}'); } catch (e) { return {}; } };
  const gSave = o => { try { localStorage.setItem(GK, JSON.stringify(o)); } catch (e) { } };
  let GR = null, GRp = false;
  function gRepo() { if (GR || GRp) return GR; GRp = true; fetch('genai-data.json?v=' + Date.now()).then(r => r.ok ? r.json() : null).then(j => { GR = j; if (j) window.dispatchEvent(new HashChangeEvent('hashchange')); }).catch(() => { }); return null; }
  function genai() {
    const L = gLoad(), R = gRepo() || {}, G = {};
    ['pages', 'dates', 'countries', 'devices'].forEach(k => { const a = L[k], b = R[k]; G[k] = a && (!b || (a.at || '') >= (b.at || '')) ? a : b; });
    const pg = G.pages, dt = G.dates;
    const upd = [G.pages, G.dates, G.countries, G.devices].filter(Boolean).map(x => x.at || '').sort().pop() || '';
    const age = upd ? Math.floor((Date.now() - new Date(upd + 'T00:00:00Z')) / 864e5) : null;
    const fmtD = d => d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
    const dr = R.from ? ` Data covers ${fmtD(R.from)} to ${fmtD(R.to)}${R.filters && R.filters.Page ? ' (page filter: ' + esc(R.filters.Page) + ')' : ''}.` : '';
    const stamp = upd ? `<div class="ss-note" style="border-left-color:${age > 30 ? '#d93025' : '#1fa059'}"><b>Last updated: ${fmtD(upd)}</b> (${age} day${age === 1 ? '' : 's'} ago).${dr} ${age > 30 ? '<b>Data is old: export a fresh CSV/XLSX from Search Console and upload it below.</b>' : 'Next time: export again from Search Console and upload below; the newest file wins.'}</div>` : '';
    const up = stamp + `<div class="ss-note"><b>How to load data:</b> in Search Console open the <b>Generative AI</b> performance report, pick the dates, then use Export (CSV) on the <b>Pages</b> tab (and optionally Dates, Countries, Devices). Upload the file(s) here. Data stays in this browser only. This report excludes the Gemini app, and no API for it is confirmed.<br><br><input type="file" id="ss-gai-f" accept=".csv" multiple> <button class="btn" id="ss-gai-x">Clear imported data</button><div id="ss-gai-m" style="margin-top:6px"></div></div>`;
    let body = '';
    if (pg) {
      const bySec = new Map(), pages = [];
      pg.rows.forEach(r => { const path = pathOnly(r.k), sg = segOf(path); if (curSc() !== 'all' && sg !== curSc()) return; const o = { p: r.k, path, sec: sg ? sectionOf(path) : 'Other (not /employers/)', seg: sg || '', clicks: r.clicks, impr: r.impr, ctr: r.impr ? r.clicks / r.impr * 100 : 0 }; pages.push(o); const a = bySec.get(o.sec) || { sec: o.sec, clicks: 0, impr: 0, pages: 0 }; a.clicks += o.clicks; a.impr += o.impr; a.pages++; bySec.set(o.sec, a); });
      const sr = [...bySec.values()].map(o => ({ ...o, ctr: o.impr ? o.clicks / o.impr * 100 : 0 })).sort((a, b) => b.impr - a.impr);
      const scols = [{ k: 'sec', l: 'Section', cls: 'q', f: r => `<b>${esc(r.sec)}</b>`, csv: r => r.sec }, { k: 'pages', l: 'Pages', r: 1, f: r => fmtN(r.pages), csv: r => r.pages }, C.clicks, C.impr, C.ctr];
      const pcols = [{ k: 'p', l: 'Page', cls: 'q', f: r => `<a href="${esc(r.p)}" target="_blank" rel="noopener nofollow">${esc(r.path)}</a>`, csv: r => r.p }, { k: 'sec', l: 'Section', f: r => esc(r.sec), csv: r => r.sec }, C.clicks, C.impr, C.ctr];
      const emp = pages.filter(r => r.seg), tot = { clicks: sum(emp, 'clicks'), impr: sum(emp, 'impr') };
      body += `<p class="hint">Source: ${esc(pg.name)} (imported ${esc(pg.at || '')}). Generative AI report: Clicks, Impressions, CTR from AI features in Search.</p><div class="ss-kpi"><div><span>/employers/ pages cited</span><b>${fmtN(emp.length)}</b></div><div><span>Clicks (employers)</span><b>${fmtN(tot.clicks)}</b></div><div><span>Impressions (employers)</span><b>${fmtN(tot.impr)}</b></div><div><span>All pages in file</span><b>${fmtN(pages.length)}</b></div></div>` +
        acc(true, 'target', 'indigo', 'By section', 'Where AI features show your /employers/ pages.', sr.length + ' sections', tbl('gs', scols, sr, 'impr')) + acc(true, 'target', 'green', 'Pages', 'Pages in AI features, most impressions first.', pages.length + ' pages', tbl('gp', pcols, pages.sort((a, b) => b.impr - a.impr), 'impr', 'Filter pages'));
    } else body += empty('No Pages export imported yet.');
    if (dt) { const m = new Map(); dt.rows.forEach(r => { const wk = r.k.slice(0, 7); const o = m.get(wk) || { c: 0, i: 0 }; o.c += r.clicks; o.i += r.impr; m.set(wk, o); }); const ks = [...m.keys()].sort(); body += `<h3 style="margin:14px 0 4px">Monthly impressions in AI features (from Dates export)</h3>${barsHtml(ks.map(k => m.get(k).i), ks.map(k => [k, '']), '#4285f4', fmtN)}<h3 style="margin:14px 0 4px">Monthly clicks</h3>${barsHtml(ks.map(k => m.get(k).c), ks.map(k => [k, '']), '#34a853', fmtN)}`; }
    [['countries', 'Countries'], ['devices', 'Devices']].forEach(([k, l]) => { const d = G[k]; if (d) body += `<h3 style="margin:14px 0 4px">${l}</h3><div class="tw"><table class="un-mini"><thead><tr><th>${l.slice(0, -1)}</th><th class="r">Clicks</th><th class="r">Impressions</th></tr></thead><tbody>${d.rows.sort((a, b) => b.impr - a.impr).slice(0, 30).map(r => `<tr><td>${esc(r.k)}</td><td class="r">${fmtN(r.clicks)}</td><td class="r">${fmtN(r.impr)}</td></tr>`).join('')}</tbody></table></div>`; });
    return { html: up + body, ids: pg ? ['gs', 'gp'] : [], mount() {
      draw(pg ? ['gs', 'gp'] : []);
      const f = document.getElementById('ss-gai-f'), m = document.getElementById('ss-gai-m'), x = document.getElementById('ss-gai-x');
      if (f) f.onchange = async () => { const o = gLoad(), msgs = []; for (const file of f.files) { const p = parseGenai(await file.text(), file.name); if (p) { p.at = new Date().toISOString().slice(0, 10); o[p.kind] = p; msgs.push(file.name + ': ' + p.kind + ' (' + p.rows.length + ' rows)'); } else msgs.push(file.name + ': not recognised (needs Page/Date/Country/Device + Clicks + Impressions columns)'); } gSave(o); if (m) m.textContent = msgs.join(' | '); setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange')), 400); };
      if (x) x.onclick = () => { gSave({}); window.dispatchEvent(new HashChangeEvent('hashchange')); };
    } };
  }


  // ── Lead map: organic leads per landing page (sheet snapshot) joined with Search Console ──
  const LDC = {};
  function ldLoad(file) { const c = LDC[file] || (LDC[file] = { d: null, p: false }); if (c.d || c.p) return c.d; c.p = true; fetch(file + '?v=' + Date.now()).then(r => r.ok ? r.json() : null).then(j => { c.d = j; if (j) window.dispatchEvent(new HashChangeEvent('hashchange')); }).catch(() => { }); return null; }
  const leadKind = p => p === '(no page recorded)' ? 'No page recorded' : /^\/(organiser-panel|user|m\/opportunity|app)(\/|$)/.test(p) ? 'Product / logged-in' : /^\/employers(\/|$)/.test(p) ? 'Employers' : (p === '/' || /contact-us|pricing|our-|company-profile/.test(p)) ? 'Utility / generic' : 'Legacy marketing';
  function leadsView(A, D, lk) {
    const B2 = lk === 'b2b', L = ldLoad(B2 ? 'leads-b2b-data.json' : 'leads-data.json');
    if (!L) return { html: empty('Loading lead data...'), mount() { } };
    const P = fp(), gran = P.get('g') === 'month' ? 'month' : 'week', sc = B2 ? 'b2b' : curSc();
    const fmtD = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const age = Math.floor((Date.now() - new Date(L.updated + 'T00:00:00Z')) / 864e5), thr = new Date(L.through + 'T00:00:00Z');
    const iso = d => d.toISOString().slice(0, 10), NW = L.weeks, NM = L.months.length, N = gran === 'month' ? NM : NW;
    const wl = i => { const e = new Date(thr - (NW - 1 - i) * 7 * 864e5), b = new Date(e - 6 * 864e5); return { s: iso(b).slice(5), e: iso(e).slice(5) }; };
    const labs = Array.from({ length: N }, (_, i) => gran === 'month' ? [new Date(L.months[i] + '-01T00:00:00Z').toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }), ''] : [i === N - 1 ? 'Latest' : 'W' + (i + 1), wl(i).s + '→' + wl(i).e]);
    const stamp = `<div class="ss-note" style="border-left-color:${age > 30 ? '#d93025' : '#1fa059'}"><b>Lead data last updated: ${fmtD(L.updated)}</b> (${age} day${age === 1 ? '' : 's'} ago), leads counted up to <b>${fmtD(L.through)}</b>. Source: ${esc(L.source)}. ${age > 30 ? '<b>Old: ask Claude to re-pull the sheet.</b>' : 'To refresh, ask Claude to re-pull the sheet; it updates for everyone.'} Weeks end on ${fmtD(L.through)}; Search Console traffic is bucketed the same way, so leads and clicks line up.</div>` + (L.caveat ? `<div class="ss-note" style="border-left-color:#d93025"><b>Read this first:</b> ${esc(L.caveat)}</div>` : '');
    const sel = (arr, cur, mk) => `<div class="ss-tabs" style="margin:6px 0">${arr.map(([k, l]) => `<a class="${cur === k ? 'on' : ''}" style="${cur === k ? 'font-weight:800' : 'font-weight:500'}" href="${mk(k)}">${l}</a>`).join('')}</div>`;
    const showAll = P.get('n') === 'all', off = showAll ? 0 : Math.max(0, N - 6), segN = B2 ? 'leadsb2b' : 'leads';
    const ctl = sel([['week', 'Weekly'], ['month', 'Monthly']], gran, k => href({ seg: segN, g: k, n: P.get('n') })) + sel([['', 'Last 6'], ['all', gran === 'month' ? 'All 16 months' : 'All 17 weeks']], showAll ? 'all' : '', k => href({ seg: segN, g: gran, n: k }));
    // Search Console traffic (all queries: leads come from branded + non-branded visits)
    const brx = brxOf(A), src = window.CW_SOURCE, live = src && src.kind === 'api' && src.gsc;
    const T = live ? (gran === 'month' ? ensureTrend(500, 500000, false, brx) : ensureTrend(126, 200000, false, brx)) : null;
    const clk = new Map(), clk28 = new Map(), clkP28 = new Map(); let gOk = !!(T && T.status === 'done');
    if (gOk) T.rows.forEach(r => { const p = pathOnly(r.p).toLowerCase().replace(/\/$/, '') || '/'; const d = Math.floor((thr - new Date(r.d + 'T00:00:00Z')) / 864e5); if (d < 0) return; const a = clk.get(p) || new Array(N).fill(0); const bi = gran === 'month' ? L.months.indexOf(r.d.slice(0, 7)) : (d < NW * 7 ? NW - 1 - Math.floor(d / 7) : -1); if (bi >= 0) a[bi] += r.clicks; clk.set(p, a); if (d < 28) clk28.set(p, (clk28.get(p) || 0) + r.clicks); else if (d < 56) clkP28.set(p, (clkP28.get(p) || 0) + r.clicks); });
    const gnote = !live ? empty('Search Console traffic needs live data (Connect Search Console). Lead numbers below still work.') : T.status === 'loading' ? empty('Loading Search Console traffic by date...') : T.status === 'error' ? empty('Could not load Search Console traffic: ' + T.err) : '';
    const sum = a => a.reduce((x, y) => x + y, 0), arr = a => gran === 'month' ? a.m : a.w;
    const rows = L.pages.map(r => { const kind = leadKind(r.p), sg = segOf(r.p), c = clk.get(r.p) || new Array(N).fill(0), la = arr(r); return { p: r.p, kind, sg, sec: kind === 'Employers' ? sectionOf(r.p) : kind, off: r.off, camp: r.camp, non: r.non, la, ca: c, leads: sum(la), clicks: sum(c), w: r.w, l28: sum(r.w.slice(NW - 4)), p28: sum(r.w.slice(NW - 8, NW - 4)), c28: clk28.get(r.p) || 0, cp28: clkP28.get(r.p) || 0, hasG: clk.has(r.p) }; });
    const have = new Set(rows.map(r => r.p));
    clk.forEach((c, p) => { if (!have.has(p) && segOf(p) && sum(c) > 0) rows.push({ p, kind: 'Employers', sg: segOf(p), sec: sectionOf(p), off: 0, camp: 0, non: 0, la: new Array(N).fill(0), ca: c, leads: 0, clicks: sum(c), w: new Array(NW).fill(0), l28: 0, p28: 0, c28: clk28.get(p) || 0, cp28: clkP28.get(p) || 0, hasG: true }); });
    rows.forEach(r => { r.per1k = r.clicks ? r.leads / r.clicks * 1000 : null; r.chg = r.l28 - r.p28; r.verdict = r.l28 >= 2 || (r.leads >= 8 && r.l28 >= 1) ? 'Working: bringing leads' : (r.p28 >= 2 && r.l28 === 0) ? 'Lost momentum' : (gOk && r.l28 === 0 && r.leads <= 2 && r.c28 >= 60) ? 'Traffic, no leads: fix CTA / intent' : (gOk && r.l28 >= 1 && r.c28 < 20) ? 'Leads, little SEO traffic: protect + expand' : r.leads === 0 ? 'No leads yet' : 'Watch'; });
    const emp = rows.filter(r => r.kind === 'Employers' && (B2 ? r.sg === 'b2b' : (sc === 'all' || r.sg === sc))).sort((a, b) => b.l28 - a.l28 || b.leads - a.leads || b.c28 - a.c28);
    const other = rows.filter(r => r.kind !== 'Employers').sort((a, b) => b.leads - a.leads);
    // overall bars
    const tot = gran === 'month' ? L.allM : L.allW, TY = gran === 'month' ? L.typeM : L.typeW;
    const l28 = sum(L.allW.slice(NW - 4)), p28 = sum(L.allW.slice(NW - 8, NW - 4)), TT = L.total;
    const kpi = [['Organic leads, last 28d', fmtN(l28) + dl(l28, p28, 'n')], [B2 ? 'Organic leads in sheet' : 'All-time organic leads', fmtN(TT.t)], [B2 ? 'Official email' : 'Official email (all-time)', fmtN(TT.off) + ' (' + Math.round(TT.off / TT.t * 100) + '%)'], ['Campus', fmtN(TT.camp) + ' (' + Math.round(TT.camp / TT.t * 100) + '%)'], ['Non-official', fmtN(TT.non) + ' (' + Math.round(TT.non / TT.t * 100) + '%)']];
    const empClk = a => a.reduce((x, r) => x + (r.kind === 'Employers' ? r.ca[a.i] : 0), 0);
    const clkTot = Array.from({ length: N }, (_, i) => emp.reduce((x, r) => x + (r.ca[i] || 0), 0));
    const leadsEmp = Array.from({ length: N }, (_, i) => emp.reduce((x, r) => x + (r.la[i] || 0), 0));
    const lt = (title, vals, color) => `<h3 style="margin:14px 0 4px">${title}</h3>${barsHtml(vals.slice(off), labs.slice(off), color, fmtN)}`;
    const bars = lt('All organic leads', tot, '#34a853') + lt('Official-email leads (company domains)', TY.off, '#188038') + lt('Campus leads', TY.camp, '#f29900') + lt('Non-official leads (gmail etc.)', TY.non, '#9aa0a6') +
      (L.sources ? Object.entries(L.sources).map(([n, v]) => lt('Leads by source: ' + n, gran === 'month' ? v.m : v.w, '#6b7280')).join('') : '') + (gOk ? lt('Search Console clicks, /employers/ pages in this scope', clkTot, '#4285f4') + lt('Leads from /employers/ pages in this scope', leadsEmp, '#1fa059') : '');
    // tables
    const url = { k: 'p', l: 'Landing page', cls: 'q', f: r => `<a href="https://unstop.com${esc(r.p)}" target="_blank" rel="noopener nofollow">${esc(r.p)}</a>`, csv: r => r.p };
    const num = (k, l) => ({ k, l, r: 1, f: r => fmtN(r[k] || 0), csv: r => r[k] || 0 });
    const vcol = { k: 'verdict', l: 'Verdict', f: r => `<b style="color:${/^Working/.test(r.verdict) ? '#188038' : /Lost|no leads: fix/.test(r.verdict) ? '#d93025' : 'inherit'}">${esc(r.verdict)}</b>`, csv: r => r.verdict };
    const g2 = f => gOk ? f : () => '-';
    const tvl = [url, colSec, num('c28', 'Traffic 28d (clicks)'), num('cp28', 'Prev 28d'), num('l28', 'Leads 28d'), num('p28', 'Prev 28d'), { k: 'chg', l: 'Leads change', r: 1, f: r => (r.chg > 0 ? '+' : '') + r.chg, csv: r => r.chg }, { k: 'conv', l: 'Leads per 1,000 clicks (28d)', r: 1, f: r => gOk && r.c28 ? (r.l28 / r.c28 * 1000).toFixed(1) : '-', csv: r => r.c28 ? (r.l28 / r.c28 * 1000).toFixed(1) : '' }, num('off', 'Official'), num('camp', 'Campus'), num('non', 'Non-official'), vcol];
    const mat = (key, title) => [url, colSec, { k: 'tt', l: 'Total shown', r: 1, f: r => fmtN(sum(r[key].slice(off))), csv: r => sum(r[key].slice(off)) }].concat(Array.from({ length: N - off }, (_, j) => j + off).map(i => ({ k: key + i, l: gran === 'month' ? labs[i][0] : labs[i][0] + ' ' + labs[i][1].split('→')[0], r: 1, f: r => (r[key][i] || '·') , csv: r => r[key][i] || 0 })));
    const secM = new Map(); emp.forEach(r => { const o = secM.get(r.sec) || { sec: r.sec, pages: 0, l28: 0, p28: 0, c28: 0, cp28: 0, off: 0, camp: 0, non: 0 }; o.pages++; ['l28', 'p28', 'c28', 'cp28', 'off', 'camp', 'non'].forEach(k => o[k] += r[k] || 0); secM.set(r.sec, o); });
    const srows = [...secM.values()].sort((a, b) => b.l28 - a.l28 || b.c28 - a.c28);
    const scols = [{ k: 'sec', l: 'Section', cls: 'q', f: r => `<b>${esc(r.sec)}</b>`, csv: r => r.sec }, num('pages', 'Pages'), num('c28', 'Traffic 28d'), num('cp28', 'Prev 28d'), num('l28', 'Leads 28d'), num('p28', 'Prev 28d'), { k: 'conv', l: 'Leads per 1,000 clicks', r: 1, f: r => gOk && r.c28 ? (r.l28 / r.c28 * 1000).toFixed(1) : '-', csv: r => r.c28 ? (r.l28 / r.c28 * 1000).toFixed(1) : '' }, num('off', 'Official'), num('camp', 'Campus'), num('non', 'Non-official')];
    const ocols = [url, { k: 'kind', l: 'Type of page', f: r => esc(r.kind), csv: r => r.kind }, { k: 'tt', l: 'Total', r: 1, f: r => fmtN(r.leads), csv: r => r.leads }, num('l28', 'Leads 28d'), num('p28', 'Prev 28d'), num('off', 'Official'), num('camp', 'Campus'), num('non', 'Non-official')];
    const legend = gran === 'month' ? '' : `<p class="hint">Week columns: ${labs.slice(off).map(l => l[0] + ' = ' + l[1]).join(' · ')}</p>`;
    const sumL = a => a.reduce((x, r) => x + r.leads, 0);
    let jS = 0, jC = 0, jF = 0, jh = false; DMP.forEach((o, p) => { if (inScope(p, B2 ? 'b2b' : sc, '')) { jh = true; jS += o.oSess || 0; jC += o.oClicks || 0; jF += o.oSubmit || 0; } });
    const jc28 = gOk ? emp.reduce((x, r) => x + (r.c28 || 0), 0) : null;
    const J = [['Organic search', jc28, 'Search Console clicks, 28d', gOk ? 'v' : 'n'], ['Landing page', jh ? jS : null, 'GA4 organic sessions', jh ? 'v' : 'n'], ['CTA click', jh ? jC : null, 'GA4 demo CTA clicks', jh ? 'v' : 'n'], ['Form submission', jh ? jF : null, 'GA4 form submits', jh ? 'v' : 'n'], ['Lead (organic)', l28, 'Lead sheet, last 28d', 'v'], ['Qualified lead', null, 'Needs CRM stage', 'n'], ['Opportunity', null, 'Needs CRM', 'n'], ['Revenue', null, 'Needs CRM', 'n']];
    if (!document.getElementById('jr-css')) { const st = document.createElement('style'); st.id = 'jr-css'; st.textContent = '.jr{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));background:#fff;border:1px solid #E7E8EE;border-radius:10px;margin:8px 0 14px;overflow:hidden}.jr>div{padding:12px 12px 12px 14px;border-left:1px solid #F0F1F5;min-width:0;position:relative}.jr>div:first-child{border-left:0}.jr span{display:block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#8A8FA3;font-weight:600}.jr b{display:block;font-size:22px;margin:4px 0 2px;color:#171A24;font-variant-numeric:tabular-nums}.jr small{display:block;font-size:11px;color:#6B7080}.jr em{font-style:normal;display:inline-block;margin-top:6px;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px}.jr .v em{background:#E6F6EE;color:#12724A}.jr .n b{color:#9AA0AE;font-size:15px;line-height:1.9}.jr .n em{background:#F1F2F6;color:#6B7080}.jr i{position:absolute;left:0;bottom:0;height:3px;background:#7057D9}@media(max-width:1100px){.jr{grid-template-columns:repeat(2,minmax(0,1fr))}.jr>div{border-top:1px solid #F0F1F5}}'; document.head.appendChild(st); }
    const jr = `<div class="jr">${J.map(([l, v, sub, k], i) => `<div class="${k}"><span>${l}</span><b>${v == null ? 'not connected' : fmtN(v)}</b><small>${sub}</small><em>${k === 'v' ? 'Verified data' : (i >= 5 ? 'No CRM attribution' : 'Connect source')}</em>${k === 'v' && v && J[0][1] ? `<i style="width:${Math.max(3, Math.min(100, v / Math.max(J[0][1], J[1][1] || 0, 1) * 100)).toFixed(0)}%"></i>` : ''}</div>`).join('')}</div>`;
    const html = stamp + jr + ctl + gnote + `<div class="ss-kpi">${kpi.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>` +
      `<p class="hint">Last ${N - off} ${gran === 'month' ? 'months' : 'weeks'}: ${fmtN(sumL(emp))} leads through /employers/ pages in this scope, ${fmtN(sumL(other))} through other pages (product / logged-in, old marketing URLs, contact, home), ${fmtN(L.pages.find(x => /^\(pages/.test(x.p)) ? sum(arr(L.pages.find(x => /^\(pages/.test(x.p)))) : 0)} through pages with only 1-2 leads.</p>` + bars +
      acc(true, 'target', 'green', 'Traffic vs leads, page by page', 'Clicks and leads for the last 28 days (and the 28 before). Verdict says where to act: fix the CTA where traffic has no leads, protect pages that bring leads.', emp.length + ' pages', tbl('ldt', tvl, emp, 'l28', 'Filter pages or verdict')) +
      acc(true, 'target', 'indigo', 'Leads by page, ' + (gran === 'month' ? 'month' : 'week') + ' by ' + (gran === 'month' ? 'month' : 'week'), 'Number of organic leads each page produced in each period.', emp.length + ' pages', legend + tbl('ldl', mat('la'), emp, 'tt', 'Filter pages')) +
      (gOk ? acc(false, 'target', 'indigo', 'Traffic (clicks) by page, ' + (gran === 'month' ? 'month' : 'week') + ' by ' + (gran === 'month' ? 'month' : 'week'), 'Search Console clicks (all queries) for the same periods, so you can read them next to the leads table.', emp.length + ' pages', tbl('ldc', mat('ca'), emp, 'tt', 'Filter pages')) : '') +
      acc(false, 'target', 'orange', 'By section', 'Traffic and leads rolled up per product section.', srows.length + ' sections', tbl('lds', scols, srows, 'l28')) +
      acc(false, 'target', 'orange', 'Other pages leads come from', 'Not /employers/ SEO pages: logged-in product pages, old marketing URLs, contact and home.', other.length + ' pages', tbl('ldo', ocols, other, 'tt', 'Filter pages'));
    return { html, mount() { draw(['ldt', 'ldl', 'ldc', 'lds', 'ldo']); } };
  }

  
  // ── Demo conversion intelligence (GA4 Data API, user's own OAuth token in the browser; nothing is stored server-side or in the code) ──
  const DM = { disc: new Map(), data: new Map() };
  var DMT = []; // organic demo clicks / submissions per week-ago and page, for the Command Center trend
  var DMP = new Map(); // normalised path -> organic GA4/demo totals, filled when the Demo intelligence tab has loaded
  const demoKey = (pid, a, b) => [pid, a, b].join('|');
  const ROLES = [['click', 'Demo CTA click'], ['submit', 'GA4 lead (demo form submission)'], ['booking', 'Successful demo booking'], ['contact', 'Contact sales enquiry']];
  const mapKey = pid => 'un:demo-map:' + pid;
  // defaults from the GTM container (GTM-NNBT7L): tag 'GA4 - Demo Click' sends demo_click; tag 'GA4 - Employer Demo Request Submit' sends generate_lead on the B2B form success. book_free_demo_click is paused and request_demo_click has no trigger, so they are not defaulted.
  const mapLoad = pid => { try { const m = JSON.parse(localStorage.getItem(mapKey(pid)) || 'null'); if (m) return Object.assign({ click: [], submit: [], booking: [], contact: [] }, m); } catch (e) { } return { click: ['demo_click'], submit: ['generate_lead'], booking: [], contact: [] }; };
  const mapSave = (pid, m) => { try { localStorage.setItem(mapKey(pid), JSON.stringify(m)); } catch (e) { } };
  const gaRowsOf = r => { const dn = (r.dimensionHeaders || []).map(h => h.name), mn = (r.metricHeaders || []).map(h => h.name); return (r.rows || []).map(x => { const o = {}; dn.forEach((n, i) => o[n] = x.dimensionValues[i].value); mn.forEach((n, i) => o[n] = +x.metricValues[i].value || 0); return o; }); };
  const gaDate = d => String(d).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3');
  const lpNorm = u => { let p = String(u || '').split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/i, '').toLowerCase().replace(/\/$/, ''); return p || '/'; };
  const ISORG = 'Organic Search';
  function demoCtx(A, D) {
    const GA = window.UN_VIEW && window.UN_VIEW.ga, D0 = (A && A.data) || D || {};
    let pid = ''; try { pid = localStorage.getItem('un:demo-prop') || ''; } catch (e) { }
    if (!pid && GA) { try { pid = String(GA.settings(D0.site).ga4Property || '').replace(/\D/g, ''); } catch (e) { } }
    const src = window.CW_SOURCE, start = D0.start || (src && src.start), end = D0.end || (src && src.end);
    return { GA, pid, start, end, D0 };
  }
  function demoDiscover(c) {
    const k = demoKey(c.pid, c.start, c.end); let st = DM.disc.get(k); if (st) return st;
    st = { status: 'loading', rows: [], err: '' }; DM.disc.set(k, st);
    c.GA.runReport(c.pid, { dateRanges: [{ startDate: c.start, endDate: c.end }], dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }], orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 250 })
      .then(r => { st.rows = gaRowsOf(r).map(o => ({ ev: o.eventName, count: o.eventCount, users: o.totalUsers })); st.status = 'done'; rr(); }).catch(e => { st.status = 'error'; st.err = String(e && e.message || e); rr(); });
    return st;
  }
  const gaBlocked = () => { try { const q = +localStorage.getItem('un:ga-quota') || 0; return q > Date.now() ? q : 0; } catch (z) { return 0; } };
  const gaBlockMsg = q => 'GA4 hourly quota is used up, so requests are paused until ' + new Date(q).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' to avoid burning more quota. Use Refresh GA4 data to retry earlier.';
  function demoLoad(c, map, lean) {
    const names = [].concat(map.click, map.submit, map.booking, map.contact);
    const k = demoKey(c.pid, c.start, c.end) + '|' + names.slice().sort().join(',') + (lean ? '|lean' : ''); let st = DM.data.get(k); if (st) return st;
    st = { status: 'loading', ev: [], sess: [], err: '', notes: [] }; DM.data.set(k, st);
    { const q = gaBlocked(); if (q) { st.status = 'error'; st.err = gaBlockMsg(q); return st; } }
    const lpF = { filter: { fieldName: 'landingPagePlusQueryString', stringFilter: { matchType: 'CONTAINS', value: '/employers', caseSensitive: false } } };
    const dims = (lean ? ['date', 'landingPagePlusQueryString', 'sessionDefaultChannelGroup'] : ['date', 'landingPagePlusQueryString', 'sessionDefaultChannelGroup', 'sessionSourceMedium', 'deviceCategory', 'sessionCampaignName']).map(name => ({ name }));
    const rep = (dimensions, metrics, filt) => c.GA.runReport(c.pid, { dateRanges: [{ startDate: c.start, endDate: c.end }], dimensions, metrics: metrics.map(name => ({ name })), dimensionFilter: filt, limit: 100000, pages: 3, keepEmptyRows: false });
    const evP = names.length ? rep(dims.concat([{ name: 'eventName' }]), lean ? ['sessions', 'totalUsers', 'eventCount'] : ['sessions', 'totalUsers', 'eventCount', 'keyEvents', 'engagementRate'], { andGroup: { expressions: [lpF, { filter: { fieldName: 'eventName', inListFilter: { values: names } } }] } }) : Promise.resolve({ rows: [] });
    // engagementRate is not combinable with every dimension set; fall back without it, and say so
    const sessP = (lean ? rep(dims, ['sessions', 'totalUsers'], lpF) : rep(dims, ['sessions', 'totalUsers', 'engagementRate', 'keyEvents'], lpF)).catch(e => { st.notes.push('Sessions report ran without engagementRate/keyEvents: ' + (e.message || e)); return rep(dims, ['sessions', 'totalUsers'], lpF); });
    Promise.all([evP, sessP]).then(([e, s]) => { try { localStorage.removeItem('un:ga-quota'); } catch (z) { } st.ev = gaRowsOf(e); st.sess = gaRowsOf(s); st.truncated = (e.rowCount > st.ev.length) || (s.rowCount > st.sess.length); st.status = 'done'; rr(); }).catch(x => { st.status = 'error'; st.err = String(x && x.message || x); if (/quota|rate-limit|exhaust|429/i.test(st.err)) { try { localStorage.setItem('un:ga-quota', String(Date.now() + 60 * 60 * 1000)); } catch (z) { } } rr(); });
    return st;
  }
  function demoTab(A, D, scope) {
    const c = demoCtx(A, D), head0 = '';
    if (!c.GA) return { html: empty('GA4 module not loaded yet. Reload the page.'), mount() { } };
    const connect = refHtml() + `<div class="ss-note"><b>Demo conversion intelligence</b> reads your real GA4 property with your own Google sign-in. The sign-in token lives only in this browser tab (session storage); no secret, key or token is stored in the page code or on GitHub. Numbers come only from GA4; nothing is estimated.</div>`;
    if (!c.GA.token()) return { html: connect + `<p><button class="btn-primary" id="ss-dm-conn">Connect GA4</button> <span id="ss-dm-msg"></span></p>`, mount() { const b = document.getElementById('ss-dm-conn'); if (b) b.onclick = () => { c.GA.signIn().then(() => window.dispatchEvent(new HashChangeEvent('hashchange'))).catch(e => { const m = document.getElementById('ss-dm-msg'); if (m) m.textContent = e.message; }); }; } };
    if (!c.pid) return { html: connect + `<p>Enter the GA4 property ID (numbers only, from GA4 Admin &gt; Property details): <input id="ss-dm-pid" placeholder="e.g. 123456789"> <button class="btn" id="ss-dm-pset">Save</button></p>`, mount() { const b = document.getElementById('ss-dm-pset'); if (b) b.onclick = () => { const v = (document.getElementById('ss-dm-pid').value || '').replace(/\D/g, ''); if (v) { try { localStorage.setItem('un:demo-prop', v); } catch (e) { } window.dispatchEvent(new HashChangeEvent('hashchange')); } }; } };
    const map = mapLoad(c.pid), mapped = ROLES.reduce((n, [k]) => n + map[k].length, 0);
    const disc = demoDiscover(c);
    // event mapping panel
    const rx = /demo|book|schedul|contact|sales|enquir|inquir|meeting|calendly|lead|request|talk|call/i, sug = new Set([].concat(...['demoRequest', 'contactSubmit'].map(k => { try { return (c.GA.settings(c.D0.site).events || {})[k] || []; } catch (e) { return []; } })));
    const roleOf = ev => ROLES.map(([k]) => k).find(k => map[k].includes(ev)) || '';
    let mapHtml;
    if (disc.status === 'loading') mapHtml = empty('Discovering GA4 event names for this date range...');
    else if (disc.status === 'error') mapHtml = empty('Could not read GA4 events: ' + disc.err);
    else {
      const list = disc.rows.slice().sort((a, b) => (rx.test(b.ev) ? 1 : 0) - (rx.test(a.ev) ? 1 : 0) || b.count - a.count);
      mapHtml = `<p class="hint">Pick which GA4 event means what. Each event can have one role. Events whose name looks demo / contact related are listed first. Nothing is assumed: until you map events, no demo numbers are shown.</p><div class="tw"><table class="un-mini"><thead><tr><th>GA4 event name</th><th class="r">Count (range)</th><th class="r">Users</th><th>Role</th></tr></thead><tbody>${list.slice(0, 80).map(o => `<tr><td>${esc(o.ev)} ${rx.test(o.ev) ? '<small style="color:#1fa059">looks relevant</small>' : ''} ${sug.has(o.ev) ? '<small style="color:#6b7280">in app settings</small>' : ''}</td><td class="r">${fmtN(o.count)}</td><td class="r">${fmtN(o.users)}</td><td><select data-ev="${esc(o.ev)}"><option value="">Not used</option>${ROLES.map(([k, l]) => `<option value="${k}" ${roleOf(o.ev) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div><p><button class="btn-primary" id="ss-dm-save">Save mapping and load demo report</button></p>`;
    }
    const mapPanel = acc(mapped === 0, 'target', 'orange', 'Event mapping (settings)', 'Which GA4 events mean demo CTA click, form submission, booking and contact-sales enquiry.', mapped + ' mapped', mapHtml);
    const mount0 = () => {
      refBind();
      const sv = document.getElementById('ss-dm-save'); if (sv) sv.onclick = () => { const m = { click: [], submit: [], booking: [], contact: [] }; document.querySelectorAll('select[data-ev]').forEach(s => { if (s.value) m[s.value].push(s.dataset.ev); }); mapSave(c.pid, m); window.dispatchEvent(new HashChangeEvent('hashchange')); };
    };
    if (!mapped) return { html: connect + mapPanel, mount: mount0 };
    const st = demoLoad(c, map);
    if (st.status === 'loading') return { html: connect + mapPanel + empty('Loading GA4 landing page, channel and event data (can take a minute)...'), mount: mount0 };
    if (st.status === 'error') return { html: connect + mapPanel + empty('GA4 report failed: ' + st.err), mount: mount0 };
    return demoReport(A, D, scope, c, map, st, connect + mapPanel, mount0);
  }
  function demoReport(A, D, scope, c, map, st, pre, mount0) {
    const P = fp(), roleOf = ev => ROLES.map(([k]) => k).find(k => map[k].includes(ev));
    const sg = r => segOf(lpNorm(r.landingPagePlusQueryString)), inSc = (s, sc) => !!s && (sc === 'all' || s === sc);
    const isOrg = r => r.sessionDefaultChannelGroup === ISORG;
    // 1 session base (per landing page / channel / source / device / campaign / day)
    const S = st.sess.filter(r => sg(r)), E = st.ev.filter(r => sg(r));
    const hasEng = S.length && S[0].engagementRate !== undefined;
    // events: counts per role; sessions-with-event = max across mapped events of that role in the same session group (avoids double counting when several events share a role)
    const gk = r => [r.date, r.landingPagePlusQueryString, r.sessionDefaultChannelGroup, r.sessionSourceMedium, r.deviceCategory, r.sessionCampaignName].join('\u0001');
    const evG = new Map();
    E.forEach(r => { const role = roleOf(r.eventName); if (!role) return; const k = gk(r), o = evG.get(k) || { r, click: 0, submit: 0, booking: 0, contact: 0, sClick: 0, sSubmit: 0, sBooking: 0, sContact: 0 }; o[role] += r.eventCount; o['s' + role[0].toUpperCase() + role.slice(1)] = Math.max(o['s' + role[0].toUpperCase() + role.slice(1)], r.sessions); evG.set(k, o); });
    const rowsAll = [...evG.values()].map(o => ({ ...o, date: gaDate(o.r.date), path: lpNorm(o.r.landingPagePlusQueryString), org: isOrg(o.r), ch: o.r.sessionDefaultChannelGroup, sm: o.r.sessionSourceMedium, dev: o.r.deviceCategory }));
    const sessAll = S.map(r => ({ date: gaDate(r.date), path: lpNorm(r.landingPagePlusQueryString), org: isOrg(r), ch: r.sessionDefaultChannelGroup, sm: r.sessionSourceMedium, dev: r.deviceCategory, sessions: r.sessions, users: r.totalUsers, eng: r.engagementRate, key: r.keyEvents }));
    const T = (rows, f) => rows.reduce((a, r) => a + (f(r) || 0), 0), sum = T;
    const forScope = (rows, sc) => rows.filter(r => inSc(segOf(r.path), sc));
    const tot = sc => { const e = forScope(rowsAll, sc), s = forScope(sessAll, sc), eo = e.filter(r => r.org), so = s.filter(r => r.org); const os = sum(so, r => r.sessions); return { clicks: sum(e, r => r.click), sClicks: sum(e, r => r.sClick), submit: sum(e, r => r.submit), booking: sum(e, r => r.booking), contact: sum(e, r => r.contact), oClicks: sum(eo, r => r.click), oSClicks: sum(eo, r => r.sClick), oSubmit: sum(eo, r => r.submit), oBooking: sum(eo, r => r.booking), oContact: sum(eo, r => r.contact), oSess: os, sess: sum(s, r => r.sessions) }; };
    const n = (v, ok) => ok ? fmtN(v) : '<span title="No event mapped for this role">not mapped</span>';
    const has = { click: map.click.length > 0, submit: map.submit.length > 0, booking: map.booking.length > 0, contact: map.contact.length > 0 };
    const pctS = (a, b) => b ? (a / b * 100).toFixed(2) + '%' : '-';
    const sc = scope, T0 = tot(sc);
    const kpi = [['Demo CTA clicks (all channels)', n(T0.clicks, has.click)], ['Demo form submissions', n(T0.submit, has.submit)], ['Successful demo bookings', n(T0.booking, has.booking)], ['Contact-sales enquiries', n(T0.contact, has.contact)], ['Organic demo clicks', n(T0.oClicks, has.click)], ['Organic sessions (GA4)', fmtN(T0.oSess)], ['Organic demo conversion (sessions with a demo click / organic sessions)', has.click ? pctS(T0.oSClicks, T0.oSess) : 'not mapped'], ['Organic form-submit rate (submissions / clicks)', has.click && has.submit ? pctS(T0.oSubmit, T0.oClicks) : 'not mapped']];
    if (!document.getElementById('fn-css')) { const st = document.createElement('style'); st.id = 'fn-css'; st.textContent = '.fn{border:1px solid var(--line);border-radius:16px;background:linear-gradient(135deg,#F1EDFF,#EEF6FF);padding:18px 22px;margin:8px 0 14px;color:#20243A}.fn h3{margin:0 0 2px;font-size:15px}.fn .fs{display:flex;flex-direction:column;gap:8px;margin-top:12px}.fn .fr{display:grid;grid-template-columns:200px 1fr 110px;gap:12px;align-items:center;font-size:13px}.fn .fb{height:22px;border-radius:8px;background:rgba(112,87,217,.12)}.fn .fb i{display:block;height:22px;border-radius:8px;background:linear-gradient(90deg,#7057D9,#4787C7)}.fn small{color:#667085}:root[data-theme="dark"] .fn{background:linear-gradient(135deg,#231C45,#1B2140);color:#E6EAF2;border-color:#33307a}:root[data-theme="dark"] .fn small{color:#A8B1C4}@media(max-width:800px){.fn .fr{grid-template-columns:1fr}}'; document.head.appendChild(st); }
    const fsteps = [['Organic sessions', T0.oSess, true], ['Sessions with a demo click', T0.oSClicks, has.click], ['Demo form submissions', T0.oSubmit, has.submit], ['Successful bookings', T0.oBooking, has.booking]].filter(x => x[2]);
    const FUN = `<section class="fn"><h3>Organic demo funnel</h3><small>Where organic visitors drop off between landing and a demo request (GA4, selected scope). Leads from the sheet are a separate source and are not part of this funnel.</small><div class="fs">${fsteps.map(([l, v], i) => { const base = fsteps[0][1] || 1, prev = i ? fsteps[i - 1][1] : 0; return `<div class="fr"><b>${esc(l)}</b><div class="fb"><i style="width:${Math.max(1.5, v / base * 100).toFixed(1)}%"></i></div><span><b>${fmtN(v)}</b>${i && prev ? ` <small>${(v / prev * 100).toFixed(1)}% of previous</small>` : ''}</span></div>`; }).join('')}</div></section>`;
    const cmpRows = [['all', 'Overall (B2B + B2E)'], ['b2b', 'B2B'], ['b2e', 'B2E']].map(([k, l]) => { const t = tot(k); return { seg: l, oSess: t.oSess, clicks: t.oClicks, sClicks: t.oSClicks, submit: t.oSubmit, booking: t.oBooking, contact: t.oContact, ctr: t.oSess ? t.oSClicks / t.oSess * 100 : 0, subRate: t.oClicks ? t.oSubmit / t.oClicks * 100 : 0 }; });
    const cc = [{ k: 'seg', l: 'Segment (organic)', cls: 'q', f: r => `<b>${esc(r.seg)}</b>`, csv: r => r.seg }, { k: 'oSess', l: 'Organic sessions', r: 1, f: r => fmtN(r.oSess), csv: r => r.oSess }, { k: 'clicks', l: 'Demo clicks', r: 1, f: r => n(r.clicks, has.click), csv: r => r.clicks }, { k: 'sClicks', l: 'Sessions with demo click', r: 1, f: r => n(r.sClicks, has.click), csv: r => r.sClicks }, { k: 'ctr', l: 'Demo conversion', r: 1, f: r => has.click ? r.ctr.toFixed(2) + '%' : '-', csv: r => r.ctr.toFixed(2) }, { k: 'submit', l: 'Form submissions', r: 1, f: r => n(r.submit, has.submit), csv: r => r.submit }, { k: 'subRate', l: 'Submit / click', r: 1, f: r => has.submit && has.click ? r.subRate.toFixed(1) + '%' : '-', csv: r => r.subRate.toFixed(1) }, { k: 'booking', l: 'Bookings', r: 1, f: r => n(r.booking, has.booking), csv: r => r.booking }, { k: 'contact', l: 'Contact enquiries', r: 1, f: r => n(r.contact, has.contact), csv: r => r.contact }];
    // by source / device (scope, all channels, demo clicks)
    const sE = forScope(rowsAll, sc), sS = forScope(sessAll, sc);
    const grp = (keyF, name) => { const m = new Map(); sE.forEach(r => { const k = keyF(r) || '(not set)', o = m.get(k) || { k, clicks: 0, sClicks: 0, submit: 0, booking: 0, sess: 0 }; o.clicks += r.click; o.sClicks += r.sClick; o.submit += r.submit; o.booking += r.booking; m.set(k, o); }); sS.forEach(r => { const k = keyF(r) || '(not set)', o = m.get(k) || { k, clicks: 0, sClicks: 0, submit: 0, booking: 0, sess: 0 }; o.sess += r.sessions; m.set(k, o); }); return [...m.values()].map(o => ({ ...o, name, ctr: o.sess ? o.sClicks / o.sess * 100 : 0 })).sort((a, b) => b.clicks - a.clicks || b.sess - a.sess); };
    const gcols = l => [{ k: 'k', l, cls: 'q', f: r => esc(r.k), csv: r => r.k }, { k: 'sess', l: 'Sessions', r: 1, f: r => fmtN(r.sess), csv: r => r.sess }, { k: 'clicks', l: 'Demo clicks', r: 1, f: r => fmtN(r.clicks), csv: r => r.clicks }, { k: 'ctr', l: 'Demo conversion', r: 1, f: r => r.ctr.toFixed(2) + '%', csv: r => r.ctr.toFixed(2) }, { k: 'submit', l: 'Submissions', r: 1, f: r => fmtN(r.submit), csv: r => r.submit }, { k: 'booking', l: 'Bookings', r: 1, f: r => fmtN(r.booking), csv: r => r.booking }];
    const byCh = grp(r => r.ch, 'ch'), bySm = grp(r => r.sm, 'sm'), byDev = grp(r => r.dev, 'dev');
    // pages
    const pm = new Map(), pg = p => { let o = pm.get(p); if (!o) { o = { p, path: p, seg: segOf(p), sec: sectionOf(p), oSess: 0, sess: 0, oUsers: 0, engW: 0, oClicks: 0, clicks: 0, oSClicks: 0, oSubmit: 0, oBooking: 0, oContact: 0, l7: 0, p7: 0, gcl: 0, gim: 0 }; pm.set(p, o); } return o; };
    const endD = new Date(c.end + 'T00:00:00Z'), dAgo = d => Math.floor((endD - new Date(d + 'T00:00:00Z')) / 864e5);
    forScope(sessAll, sc).forEach(r => { const o = pg(r.path); o.sess += r.sessions; if (r.org) { o.oSess += r.sessions; o.oUsers += r.users; o.engW += (r.eng || 0) * r.sessions; } });
    forScope(rowsAll, sc).forEach(r => { const o = pg(r.path); o.clicks += r.click; if (r.org) { o.oClicks += r.click; o.oSClicks += r.sClick; o.oSubmit += r.submit; o.oBooking += r.booking; o.oContact += r.contact; const d = dAgo(r.date); if (d >= 0 && d < 7) o.l7 += r.click; else if (d >= 7 && d < 14) o.p7 += r.click; } });
    const gm = new Map(); ((A && A.P) || []).forEach(r => { const p = lpNorm(r.path || r.p), o = gm.get(p) || { c: 0, i: 0, pw: 0 }; o.c += r.clicks; o.i += r.impr; o.pw += r.pos * r.impr; gm.set(p, o); });
    gm.forEach((v, p) => { if (inSc(segOf(p), sc)) { const o = pg(p); o.gcl = v.c; o.gim = v.i; o.gpos = v.i ? v.pw / v.i : 0; } });
    const bofu = new Map(); try { const M = model(A, D, scope === 'all' ? 'all' : scope, ''); M.QA.filter(q => !q.brand && q.stage === 'BOFU').forEach(q => q.pages.forEach(x => { const p = lpNorm(x.path || x.p); bofu.set(p, (bofu.get(p) || 0) + x.impr); })); } catch (e) { }
    const pages = [...pm.values()].map(o => ({ ...o, eng: o.oSess ? o.engW / o.oSess : null, ctr: o.oSess ? o.oSClicks / o.oSess * 100 : 0, subRate: o.oClicks ? o.oSubmit / o.oClicks * 100 : null, bofu: bofu.get(o.p) || 0, sessRatio: o.gcl ? o.oSess / o.gcl : null }));
    const url = { k: 'path', l: 'Landing page', cls: 'q', f: r => `<a href="#" data-dpg="${esc(r.p)}">${esc(r.p)}</a>`, csv: r => r.p };
    const num = (k, l, ok) => ({ k, l, r: 1, f: r => ok === false ? '-' : fmtN(r[k] || 0), csv: r => r[k] || 0 });
    const pc = [url, colSec, num('oSess', 'Organic sessions'), num('oClicks', 'Demo clicks', has.click), { k: 'ctr', l: 'Demo CTR', r: 1, f: r => has.click ? r.ctr.toFixed(2) + '%' : '-', csv: r => r.ctr.toFixed(2) }, num('oSubmit', 'Form submissions', has.submit), num('oBooking', 'Bookings', has.booking), num('oContact', 'Contact', has.contact)];
    const gc = [url, num('gcl', 'GSC clicks'), num('gim', 'GSC impressions'), { k: 'gpos', l: 'GSC position', r: 1, f: r => r.gpos ? r.gpos.toFixed(1) : '-', csv: r => r.gpos ? r.gpos.toFixed(1) : '' }, num('oSess', 'GA4 organic sessions'), { k: 'eng', l: 'GA4 engagement rate', r: 1, f: r => r.eng == null || !hasEng ? '-' : (r.eng * 100).toFixed(0) + '%', csv: r => r.eng == null ? '' : (r.eng * 100).toFixed(0) }, num('oClicks', 'Demo clicks', has.click), num('oSubmit', 'Demo submissions', has.submit)];
    if (sc === 'all') { DMP = new Map(pages.map(r => [r.p, r])); DMT = rowsAll.filter(r => r.org && dAgo(r.date) >= 0).map(r => ({ w: Math.floor(dAgo(r.date) / 7), p: r.path, c: r.click, s: r.submit })); }
    const pRows = pages.filter(r => r.oSess || r.oClicks || r.gim).sort((a, b) => b.oClicks - a.oClicks || b.oSess - a.oSess);
    const gRows = pages.filter(r => r.gim || r.oSess).sort((a, b) => b.gim - a.gim);
    // trends (organic + all), last 6 / all
    const gran = P.get('g') === 'month' ? 'month' : 'week', showAll = P.get('n') === 'all';
    const bk = d => gran === 'month' ? d.slice(0, 7) : 'W' + String(99 - Math.floor(dAgo(d) / 7)).padStart(2, '0');
    const tb = new Map(), tadd = (r, k, v) => { if (dAgo(r.date) < 0) return; const b = bk(r.date), o = tb.get(b) || { all: 0, org: 0, sub: 0, bk: 0 }; o[k] += v; tb.set(b, o); };
    forScope(rowsAll, sc).forEach(r => { tadd(r, 'all', r.click); if (r.org) { tadd(r, 'org', r.click); tadd(r, 'sub', r.submit); tadd(r, 'bk', r.booking); } });
    let tk = [...tb.keys()].sort(); if (!showAll) tk = tk.slice(-6);
    const lab = (k, i) => gran === 'month' ? [new Date(k + '-01T00:00:00Z').toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }), ''] : [i === tk.length - 1 ? 'Latest' : 'W' + (+k.slice(1) - 82), (() => { const e = new Date(endD - (99 - +k.slice(1)) * 7 * 864e5), b = new Date(e - 6 * 864e5); return b.toISOString().slice(5, 10) + '→' + e.toISOString().slice(5, 10); })()];
    const tl = tk.map(lab), tv = f => tk.map(k => (tb.get(k) || { all: 0, org: 0, sub: 0, bk: 0 })[f]);
    const sel = (arr, cur, mk) => `<div class="ss-tabs" style="margin:6px 0">${arr.map(([k, l]) => `<a class="${cur === k ? 'on' : ''}" style="${cur === k ? 'font-weight:800' : 'font-weight:500'}" href="${mk(k)}">${l}</a>`).join('')}</div>`;
    const ctl = sel([['week', 'Weekly'], ['month', 'Monthly']], gran, k => href({ seg: P.get('seg') || scope, t: 'demo', g: k, n: P.get('n') })) + sel([['', 'Last 6'], ['all', 'All']], showAll ? 'all' : '', k => href({ seg: P.get('seg') || scope, t: 'demo', g: gran, n: k }));
    const bars = (t, f, col) => `<h3 style="margin:14px 0 4px">${t}</h3>${barsHtml(tv(f), tl, col, fmtN)}`;
    // opportunities (organic, scope pages)
    const oTot = tot(sc), baseCtr = oTot.oSess ? oTot.oSClicks / oTot.oSess * 100 : 0, topT = pages.map(r => r.oSess).sort((a, b) => b - a)[Math.floor(pages.length * 0.25)] || 100;
    const O = [];
    if (has.click) {
      pages.filter(r => r.oSess >= Math.max(100, topT) && r.oClicks === 0).forEach(r => O.push({ t: 'High organic traffic, zero demo clicks', p: r.p, why: fmtN(r.oSess) + ' organic sessions, 0 demo clicks', act: 'Add a visible demo CTA above the fold and in the first scroll; match the CTA copy to the page intent.', k: r.oSess }));
      if (has.submit) pages.filter(r => r.oClicks >= 5 && r.subRate != null && r.subRate < 20).forEach(r => O.push({ t: 'Demo clicks but poor submission rate', p: r.p, why: r.oClicks + ' clicks, ' + r.oSubmit + ' submissions (' + r.subRate.toFixed(0) + '%)', act: 'Check the form: fewer fields, clear value statement, mobile layout, error tracking.', k: r.oClicks }));
      pages.filter(r => r.oSess >= 30 && r.oSClicks >= 3 && r.ctr >= Math.max(2 * baseCtr, 1)).forEach(r => O.push({ t: 'High demo conversion', p: r.p, why: r.ctr.toFixed(1) + '% of organic sessions click demo (segment average ' + baseCtr.toFixed(1) + '%)', act: 'Protect and scale: more internal links to this page, rank for adjacent queries, reuse its CTA pattern.', k: r.oSClicks }));
      pages.filter(r => r.p7 >= 3 && r.l7 < r.p7).forEach(r => O.push({ t: 'Losing demo clicks week over week', p: r.p, why: r.l7 + ' demo clicks in the last 7 days vs ' + r.p7 + ' the 7 days before', act: 'Check rank/position and CTA changes on this page in the last two weeks.', k: r.p7 - r.l7 }));
      pages.filter(r => r.bofu >= 300 && r.ctr < 1 && r.oSess >= 30).forEach(r => O.push({ t: 'Commercial queries, weak demo conversion', p: r.p, why: fmtN(r.bofu) + ' impressions on commercial (BOFU) queries, demo conversion ' + r.ctr.toFixed(2) + '%', act: 'Rewrite hero and CTA for buyer intent (pricing, comparison, trial), add proof and a demo block.', k: r.bofu }));
    }
    if (hasEng) pages.filter(r => r.gim >= 1000 && r.eng != null && r.oSess >= 30 && r.eng < 0.4).forEach(r => O.push({ t: 'Strong GSC impressions, weak GA4 engagement', p: r.p, why: fmtN(r.gim) + ' GSC impressions, only ' + (r.eng * 100).toFixed(0) + '% of organic sessions engaged', act: 'Intent mismatch or slow/thin page: align the title/H1 with the page, improve above-the-fold content and speed.', k: r.gim }));
    O.sort((a, b) => b.k - a.k);
    const oc = [{ k: 't', l: 'Opportunity', f: r => `<b>${esc(r.t)}</b>`, csv: r => r.t }, { k: 'p', l: 'Landing page', cls: 'q', f: r => `<a href="#" data-dpg="${esc(r.p)}">${esc(r.p)}</a>`, csv: r => r.p }, { k: 'why', l: 'Evidence (GA4 / GSC)', f: r => esc(r.why), csv: r => r.why }, { k: 'act', l: 'Recommended action', f: r => esc(r.act), csv: r => r.act }];
    const notes = (st.truncated ? empty('GA4 returned more rows than this page loads (3 pages of 100,000). Narrow the date range for exact totals.') : '') + (st.notes.length ? empty(st.notes.join(' ')) : '') + (hasEng ? '' : empty('engagementRate was not available for this report, so engagement-based opportunities are hidden.'));
    const defs = `<p class="hint">Definitions: <b>Organic</b> = GA4 default channel group "Organic Search" (session attribution of the landing session). <b>Demo CTR</b> = organic sessions with at least one demo CTA click / organic sessions (counted per session, so repeat clicks are not double counted). <b>Clicks</b> = event counts. A CTA click is never counted as a booking. GSC clicks and GA4 sessions are different things and are shown side by side, not equated. Pages are joined on the normalised path (query string, case and trailing slash removed). Range: ${esc(c.start)} to ${esc(c.end)}; GA4 events: click = ${esc(map.click.join(', ') || 'none')}; submit = ${esc(map.submit.join(', ') || 'none')}; booking = ${esc(map.booking.join(', ') || 'none')}; contact = ${esc(map.contact.join(', ') || 'none')}.</p>`;
    const html = pre + notes + defs + FUN + `<div class="ss-kpi">${kpi.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>` +
      acc(true, 'target', 'green', 'Overall vs B2B vs B2E (organic)', 'Same definitions for each segment; B2B/B2E use the app URL classification.', '3 rows', tbl('dmc', cc, cmpRows, 'oSess')) +
      acc(true, 'target', 'indigo', 'Landing pages: organic sessions, demo clicks, submissions, bookings', 'Click a page for its detailed performance. Sort any column.', pRows.length + ' pages', tbl('dmp', pc, pRows, 'oClicks', 'Filter pages') + '<div id="ss-dm-det"></div>') +
      acc(false, 'target', 'indigo', 'GSC vs GA4 by page', 'GSC clicks/impressions next to GA4 organic sessions and demo events. They are different measures.', gRows.length + ' pages', tbl('dmg', gc, gRows, 'gim', 'Filter pages')) +
      acc(true, 'target', 'orange', 'SEO opportunities from demo data', 'Rules run on the data above; thresholds are in the evidence column.', O.length + ' findings', tbl('dmo', oc, O, 'k', 'Filter opportunities')) +
      acc(false, 'target', 'green', 'Demo trend', 'Demo clicks per ' + gran + ' (all channels and organic), organic submissions and bookings.', tk.length + ' periods', ctl + (has.click ? bars('Demo clicks, all channels', 'all', '#4285f4') + bars('Demo clicks, organic', 'org', '#34a853') : '') + (has.submit ? bars('Form submissions, organic', 'sub', '#f29900') : '') + (has.booking ? bars('Successful bookings, organic', 'bk', '#188038') : '')) +
      acc(false, 'target', 'indigo', 'Demo clicks by traffic source', 'Channel group and source / medium.', byCh.length + ' channels', tbl('dmch', gcols('Channel group'), byCh, 'clicks') + tbl('dmsm', gcols('Source / medium'), bySm, 'clicks')) +
      acc(false, 'target', 'indigo', 'Demo clicks by device', 'Device category.', byDev.length + ' devices', tbl('dmdv', gcols('Device'), byDev, 'clicks'));
    const detail = path => {
      const r = pages.find(x => x.p === path); if (!r) return '';
      const e = rowsAll.filter(x => x.path === path), s = sessAll.filter(x => x.path === path);
      const wk = new Map(); e.forEach(x => { const b = bk(x.date); const o = wk.get(b) || { c: 0, oc: 0, os: 0, sb: 0 }; o.c += x.click; if (x.org) { o.oc += x.click; o.sb += x.submit; } wk.set(b, o); }); s.forEach(x => { if (!x.org) return; const b = bk(x.date), o = wk.get(b) || { c: 0, oc: 0, os: 0, sb: 0 }; o.os += x.sessions; wk.set(b, o); });
      let ks = [...wk.keys()].sort(); if (!showAll) ks = ks.slice(-6); const ls = ks.map(k => lab(k, ks.indexOf(k)));
      const mini = (t, f, col) => `<h4 style="margin:10px 0 2px">${t}</h4>${barsHtml(ks.map(k => (wk.get(k) || {})[f] || 0), ls, col, fmtN)}`;
      const chM = new Map(); e.forEach(x => { const o = chM.get(x.ch) || { ch: x.ch, c: 0, s: 0 }; o.c += x.click; chM.set(x.ch, o); }); s.forEach(x => { const o = chM.get(x.ch) || { ch: x.ch, c: 0, s: 0 }; o.s += x.sessions; chM.set(x.ch, o); });
      const devM = new Map(); e.forEach(x => { const o = devM.get(x.dev) || { d: x.dev, c: 0 }; o.c += x.click; devM.set(x.dev, o); });
      const camp = new Map(); st.ev.filter(x => lpNorm(x.landingPagePlusQueryString) === path && roleOf(x.eventName) === 'click').forEach(x => camp.set(x.sessionCampaignName || '(not set)', (camp.get(x.sessionCampaignName || '(not set)') || 0) + x.eventCount));
      const li = (a, f) => a.sort((x, y) => f(y) - f(x)).slice(0, 8).map(x => '<li>' + f.l(x) + '</li>').join('');
      return `<div class="panel" style="margin-top:14px"><div class="panel-h"><h2>${esc(path)}</h2></div><div class="panel-b"><div class="ss-kpi"><div><span>Organic sessions</span><b>${fmtN(r.oSess)}</b></div><div><span>Demo clicks (organic)</span><b>${n(r.oClicks, has.click)}</b></div><div><span>Demo CTR</span><b>${has.click ? r.ctr.toFixed(2) + '%' : '-'}</b></div><div><span>Submissions</span><b>${n(r.oSubmit, has.submit)}</b></div><div><span>Bookings</span><b>${n(r.oBooking, has.booking)}</b></div><div><span>GSC clicks / impr.</span><b>${fmtN(r.gcl)} / ${fmtN(r.gim)}</b></div></div>
        <p class="hint">Channels: ${[...chM.values()].sort((a, b) => b.s - a.s).slice(0, 6).map(x => esc(x.ch) + ' ' + fmtN(x.s) + ' sessions / ' + fmtN(x.c) + ' clicks').join(' · ') || '-'} &nbsp;|&nbsp; Devices (clicks): ${[...devM.values()].sort((a, b) => b.c - a.c).map(x => esc(x.d) + ' ' + fmtN(x.c)).join(' · ') || '-'} &nbsp;|&nbsp; Campaigns (clicks): ${[...camp.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => esc(x[0]) + ' ' + fmtN(x[1])).join(' · ') || '-'}</p>
        ${mini('Organic sessions per ' + gran, 'os', '#4285f4')}${has.click ? mini('Demo clicks (organic) per ' + gran, 'oc', '#34a853') : ''}${has.submit ? mini('Form submissions (organic) per ' + gran, 'sb', '#f29900') : ''}</div></div>`;
    };
    const mount = () => {
      mount0(); draw(['dmc', 'dmp', 'dmg', 'dmo', 'dmch', 'dmsm', 'dmdv']);
      const view = document.getElementById('view'); if (!view || view.__dmw) return; view.__dmw = true;
      view.addEventListener('click', e => { const a = e.target.closest('[data-dpg]'); if (!a) return; e.preventDefault(); const box = document.getElementById('ss-dm-det'); if (box) { box.innerHTML = detail(a.dataset.dpg); box.scrollIntoView({ block: 'nearest' }); } });
    };
    return { html, mount };
  }


  // ── Refresh GA4 + Job board funnel (listing flow) ──
  const JF = new Map();
  const refHtml = () => `<p><button class="btn" id="ss-ga-ref" title="Clears cached GA4 results and pulls fresh data">Refresh GA4 data</button> <small class="hint">Re-reads the demo and job-board numbers from GA4 now.</small></p>`;
  const refBind = () => { const b = document.getElementById('ss-ga-ref'); if (b) b.onclick = () => { try { localStorage.removeItem('un:ga-quota'); } catch (z) { } DM.disc.clear(); DM.data.clear(); JF.clear(); DMPst = null; rr(); }; };
  const JSTEPS = [['Chose type', ['listing_type_select', 'job_postmanually_listing']], ['Filled the listing', ['ai_listing_step_view', 'listing_step_view']], ['Clicked Publish', ['listing_publish_click']], ['Posted (submitted for review)', ['listing_published']]];
  const jtype = v => /intern/i.test(v || '') ? 'internship' : /job/i.test(v || '') ? 'job' : '';
  function jfLoad(c) {
    const k = c.pid; let st = JF.get(k); if (st) return st;
    st = { status: 'loading', tot: null, wk: null, mo: null, err: '', at: null }; JF.set(k, st);
    { const qb = gaBlocked(); if (qb) { st.status = 'error'; st.err = gaBlockMsg(qb); return st; } }
    const q = (per, i) => c.GA.runReport(c.pid, { dateRanges: [{ startDate: '182daysAgo', endDate: 'today' }], dimensions: (per ? [{ name: per }] : []).concat([{ name: 'customEvent:listing_type' }]), metrics: [{ name: 'totalUsers' }, { name: 'eventCount' }], dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: JSTEPS[i][1] } } }, limit: 10000 }).then(r => gaRowsOf(r));
    const all = per => Promise.all(JSTEPS.map((_, i) => q(per, i)));
    Promise.all([all(null), all('isoYearIsoWeek'), all('yearMonth')]).then(([t, w, m]) => { st.tot = t; st.wk = w; st.mo = m; st.at = new Date(); st.status = 'done'; rr(); }).catch(e => { st.status = 'error'; st.err = String(e && e.message || e); if (/quota|rate-limit|exhaust|429/i.test(st.err)) { try { localStorage.setItem('un:ga-quota', String(Date.now() + 60 * 60 * 1000)); } catch (z) { } } rr(); });
    return st;
  }
  function jobFunnel(A, D) {
    const c = demoCtx(A, D), connect = `<div class="ss-note"><b>Job board funnel</b> (job and internship posting flow) from your GA4 property, using your own Google sign-in. Nothing is stored in the page code.</div>`;
    if (!c.GA) return { html: empty('GA4 module not loaded yet. Reload the page.'), mount() { } };
    if (!c.GA.token()) return { html: connect + `<p><button class="btn-primary" id="ss-dm-conn">Connect GA4</button> <span id="ss-dm-msg"></span></p>`, mount() { const b = document.getElementById('ss-dm-conn'); if (b) b.onclick = () => { c.GA.signIn().then(() => window.dispatchEvent(new HashChangeEvent('hashchange'))).catch(e => { const m = document.getElementById('ss-dm-msg'); if (m) m.textContent = e.message; }); }; } };
    if (!c.pid) return { html: connect + `<p>Enter the GA4 property ID: <input id="ss-dm-pid"> <button class="btn" id="ss-dm-pset">Save</button></p>`, mount() { const b = document.getElementById('ss-dm-pset'); if (b) b.onclick = () => { const v = (document.getElementById('ss-dm-pid').value || '').replace(/\D/g, ''); if (v) { try { localStorage.setItem('un:demo-prop', v); } catch (e) { } window.dispatchEvent(new HashChangeEvent('hashchange')); } }; } };
    const st = jfLoad(c);
    if (st.status === 'loading') return { html: connect + empty('Loading the job board funnel from GA4...'), mount() { } };
    if (st.status === 'error') return { html: connect + empty('GA4 report failed: ' + st.err + ' (the listing_type parameter must be registered as a custom dimension in GA4).') + refHtml(), mount: refBind };
    const P = fp(), gran = P.get('g') === 'month' ? 'month' : 'week', showAll = P.get('n') === 'all';
    const fold = (rowsBySteps, per) => { const m = new Map(); rowsBySteps.forEach((rows, i) => rows.forEach(r => { const t = jtype(r['customEvent:listing_type']); if (!t) return; const k = per ? r[per] : 'all', o = m.get(k) || {}; o[t] = o[t] || [0, 0, 0, 0]; o[t][i] += r.totalUsers; m.set(k, o); })); return m; };
    const T = fold(st.tot, null).get('all') || {}, TY = ['job', 'internship'], TN = { job: 'Jobs', internship: 'Internships' };
    const pct = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '-';
    const cards = TY.map(t => { const v = T[t] || [0, 0, 0, 0]; return `<h3 style="margin:14px 0 6px">${TN[t]}: last 26 weeks</h3><div class="ss-kpi">${JSTEPS.map((s, i) => `<div><span>${i + 1}. ${s[0]}</span><b>${fmtN(v[i])}</b>${i ? `<small>${pct(v[i], v[i - 1])} of previous step</small>` : ''}</div>`).join('')}<div><span>Overall completion</span><b>${pct(v[3], v[0])}</b></div></div>`; }).join('');
    const per = gran === 'month' ? 'yearMonth' : 'isoYearIsoWeek', M = fold(gran === 'month' ? st.mo : st.wk, per);
    let ks = [...M.keys()].sort(); const nowK = ks[ks.length - 1]; if (!showAll) ks = ks.slice(-6);
    const lab = (k, i) => gran === 'month' ? [new Date(k.slice(0, 4) + '-' + k.slice(4) + '-01T00:00:00Z').toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }), k === nowK ? 'so far' : ''] : ['W' + k.slice(4), k === nowK ? 'so far' : k.slice(0, 4)];
    const ls = ks.map(lab), gv = (t, i) => ks.map(k => ((M.get(k) || {})[t] || [0, 0, 0, 0])[i]);
    const sel = (arr, cur, mk) => `<div class="ss-tabs" style="margin:6px 0">${arr.map(([k, l]) => `<a class="${cur === k ? 'on' : ''}" style="${cur === k ? 'font-weight:800' : 'font-weight:500'}" href="${mk(k)}">${l}</a>`).join('')}</div>`;
    const ctl = sel([['week', 'Weekly'], ['month', 'Monthly']], gran, k => href({ seg: 'jobfunnel', g: k, n: P.get('n') })) + sel([['', 'Last 6'], ['all', 'All']], showAll ? 'all' : '', k => href({ seg: 'jobfunnel', g: gran, n: k }));
    const bars = TY.map(t => `<h3 style="margin:14px 0 4px">${TN[t]} posted (users) per ${gran}</h3>${barsHtml(gv(t, 3), ls, t === 'job' ? '#4285f4' : '#34a853', fmtN)}`).join('');
    const tb = TY.map(t => `<h3 style="margin:14px 0 4px">${TN[t]} funnel per ${gran}</h3><div class="tw"><table class="un-mini ss-tr"><thead><tr><th>${gran === 'month' ? 'Month' : 'Week'}</th>${JSTEPS.map(s => `<th class="r">${s[0]}</th>`).join('')}<th class="r">Completion</th></tr></thead><tbody>${ks.slice().reverse().map(k => { const v = (M.get(k) || {})[t] || [0, 0, 0, 0], l = lab(k); return `<tr><td>${esc(l[0])} ${l[1] ? '<small>' + esc(l[1]) + '</small>' : ''}</td>${v.map(x => `<td class="r">${fmtN(x)}</td>`).join('')}<td class="r">${pct(v[3], v[0])}</td></tr>`; }).join('')}</tbody></table></div>`).join('');
    const note = `<p class="hint">Numbers are unique GA4 users who fired each step event in the period, split by the listing_type event parameter (contains "job" / "internship"). Steps: ${JSTEPS.map((s, i) => (i + 1) + '. ' + s[1].join(' or ')).join('; ')}. Each step is counted on its own, so a period can show a later step higher than an earlier one; this is not the strict sequential funnel of the GA4 exploration. Internship step events are assumed to match the job ones. The latest period is partial. Pulled ${st.at ? st.at.toLocaleString() : ''}.</p>`;
    return { html: connect + refHtml() + note + cards + ctl + bars + tb, mount: refBind };
  }


  const MOD = {
    'Technical SEO': 'Crawl and index status, Core Web Vitals, canonicals, schema, redirects and internal-link health per employer page. Needs a crawl source (site audit, Search Console indexing and PageSpeed data) that is not connected yet.',
    'Competitor Intelligence': 'Which competitors rank for your employer topics, their pages, SERP features and movements. Needs a rank/competitor data source (for example Semrush) that is not connected yet.',
    'Alerts': 'Data-driven alerts when clicks, rankings, demo clicks or leads move beyond a threshold. Needs the daily snapshot store, the next data layer to build.',
    'SEO Experiments': 'Log an SEO change on a page, set a before/after window and measure whether clicks, demo clicks and qualified leads moved. Needs the daily snapshot store, which is the next data layer to build.'
  };
  function soonView(P, A, D) {
    const m = P.get('m') || 'This module';
    if (m === 'Notifications') { const N = window.CW_NOTES || []; return { html: `<div class="panel"><div class="panel-h"><h2>Notifications</h2></div><div class="panel-b">${N.length ? `<div class="tw"><table class="un-mini"><thead><tr><th>Finding</th><th>Evidence</th><th></th></tr></thead><tbody>${N.map(n => `<tr><td><b>${esc(n.t)}</b></td><td>${esc(n.s || '')}</td><td><a href="${n.h}">Open</a></td></tr>`).join('')}</tbody></table></div>` : '<p>No open alerts in the loaded data.</p>'}<p class="hint">Alerts are computed from the loaded Search Console and GA4 data (pages losing 20%+ of their clicks, pages with traffic but no demo clicks, GA4 errors). They update when data refreshes or filters change.</p></div></div>`, mount() { } }; }
    if (m === 'Competitors') return { html: `<div class="panel"><div class="panel-h"><h2>Competitors and AEO / GEO</h2></div><div class="panel-b"><p>Live competitor rankings and AI citations are not connected (needs a rank source such as Semrush). Until then, copy this research prompt into any AI that can browse.</p><textarea id="cp-comp" readonly style="width:100%;min-height:200px;font:13px/1.5 inherit">${esc('Research task: find the competitors of Unstop Employers (https://unstop.com/employers/) for hiring products aimed at HR heads, TA leaders and CHROs. 1) List companies that rank in Google India for these themes: hiring platform, recruitment software, assessment tool, ATS, campus hiring, hackathon hiring, employer branding. 2) For each, give the ranking URL and what that page does better (depth, FAQs, proof, schema, demo CTA). 3) Say which of them are cited in AI answers (Google AI Overviews, ChatGPT, Perplexity, Gemini) for the same queries. 4) End with 5 concrete moves for Unstop. Do not invent competitors, rankings or citations; mark anything unverified [verify].')}</textarea><p><button class="btn" onclick="navigator.clipboard.writeText(document.getElementById('cp-comp').value).then(()=>{this.textContent='Copied'})">Copy prompt</button></p><p class="hint">Each Optimize with Claude prompt also includes a competitor section for its page.</p></div></div>`, crumbs: [] };
    if (m === 'Inbound Lead Quality') {
      const L0 = ldLoad('inbound-data.json'); if (!L0) return { html: `<div class="panel"><div class="panel-b">Loading inbound lead data...</div></div>`, mount() { } };
      const rq = P.get('r') || '6', nAll = L0.months.length, nSel = rq === 'all' ? nAll : Math.min(+rq || 6, nAll), lo = nAll - nSel, sl = a => a.slice(lo), slo = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, sl(v)]));
      const L = { ...L0, months: sl(L0.months), channel: slo(L0.channel), quality: { all: slo(L0.quality.all), organic: slo(L0.quality.organic), byChannel: Object.fromEntries(Object.entries(L0.quality.byChannel).map(([k, v]) => [k, slo(v)])) }, pageType: slo(L0.pageType), pages: slo(L0.pages), employerPages: slo(L0.employerPages), needs: slo(L0.needs), lifecycle: slo(L0.lifecycle || {}), deals: slo(L0.deals) };
      const rsel = `<div class="ss-note" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b>Show</b>${[['6', 'Latest 6 months'], ['12', 'Latest 12 months (+ 2025)'], ['all', 'All time (2025 + 2026)']].map(([k, l]) => `<a class="btn${(rq === k || (k === '6' && !['6', '12', 'all'].includes(rq))) ? ' on' : ''}" style="${(rq === k || (k === '6' && !['6', '12', 'all'].includes(rq))) ? 'background:#12141C;color:#fff;' : ''}padding:4px 10px;border-radius:7px;text-decoration:none" href="#sitesec?seg=soon&m=Inbound%20Lead%20Quality&r=${k}">${l}</a>`).join('')}<small style="margin-left:6px">Charts, tables and totals below follow this range.</small></div>`;
      const MS = L.months, mlab = x => new Date(x + '-01T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }), part = MS[MS.length - 1], sum = a => a.reduce((x, y) => x + y, 0);
      const heat = (v, mx) => v && mx ? ` style="background:rgba(112,87,217,${(0.06 + 0.34 * v / mx).toFixed(2)})"` : '';
      const grid = (title, note, obj, opt) => { opt = opt || {}; const keys = Object.keys(obj), mx = Math.max(1, ...keys.flatMap(k => obj[k])); const tot = MS.map((_, i) => sum(keys.map(k => obj[k][i])));
        return `<div class="panel"><div class="panel-h"><h2>${title}</h2></div><div class="panel-b"><p class="hint">${note}</p><div class="tw"><table class="un-mini"><thead><tr><th>${opt.first || 'Item'}</th>${MS.map(x => `<th class="r">${mlab(x)}${x === part ? '*' : ''}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>${keys.map(k => `<tr><td>${esc(k)}</td>${obj[k].map(v => `<td class="r"${heat(v, mx)}>${v || ''}</td>`).join('')}<td class="r"><b>${sum(obj[k])}</b></td></tr>`).join('')}<tr><td><b>Total</b></td>${tot.map(v => `<td class="r"><b>${v}</b></td>`).join('')}<td class="r"><b>${sum(tot)}</b></td></tr></tbody></table></div></div></div>`; };
      const Qo = L.quality.organic, g = (k) => Qo[k] || MS.map(() => 0), tl = MS.map((_, i) => sum(Object.keys(Qo).map(k => Qo[k][i])));
      const qa = g('Qualified / Nurtured'), ju = g('Junk / Irrelevant'), fu = g('In follow-up / not contacted'), du = g('Duplicate'), D = L.deals;
      const inr = v => v ? '₹' + (v >= 1e7 ? (v / 1e7).toFixed(2) + ' Cr' : (v / 1e5).toFixed(1) + ' L') : '';
      const kp = [['Organic leads', sum(tl)], ['Qualified or nurtured', sum(qa) + ' (' + (sum(qa) / sum(tl) * 100).toFixed(1) + '%)'], ['Junk or irrelevant', (sum(ju) / sum(tl) * 100).toFixed(0) + '%'], ['Meetings held', sum(D.organicMeetingsHeld)], ['Closed won', inr(sum(D.organicWon))], ['Open pipeline', inr(sum(D.organicOpen))]];
      const LC = L.lifecycle || {};
      const pc = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '';
      const SQ = LC['Sales Qualified Lead'] || MS.map(() => 0), OP = LC['Opportunity'] || MS.map(() => 0);
      const cols = [['Organic leads', i => tl[i]], ['Qualified / nurtured', i => qa[i]], ['Qualified %', i => pc(qa[i], tl[i]), (a, b) => pc(sum(qa), sum(tl))], ['Sales qualified (SQL)', i => SQ[i]], ['Meetings booked', i => D.organicMeetingsBooked[i]], ['Meetings held', i => D.organicMeetingsHeld[i]], ['Opportunity stage', i => OP[i]], ['Leads with a deal', i => D.organicWithDeal[i]], ['Closed won', i => inr(D.organicWon[i]), () => inr(sum(D.organicWon))], ['Open pipeline', i => inr(D.organicOpen[i]), () => inr(sum(D.organicOpen))], ['Junk %', i => pc(ju[i], tl[i]), () => pc(sum(ju), sum(tl))]];
      const rawTot = { 0: tl, 1: qa, 3: SQ, 4: D.organicMeetingsBooked, 5: D.organicMeetingsHeld, 6: OP, 7: D.organicWithDeal };
      const mt = `<div class="panel"><div class="panel-h"><h2>Organic funnel, month by month</h2></div><div class="panel-b"><p class="hint">Left to right is the funnel: lead, qualified, SQL, meeting, opportunity, deal, money. Months are by the date the lead came in.</p><div class="tw"><table class="un-mini"><thead><tr><th>Month</th>${cols.map(c => `<th class="r">${c[0]}</th>`).join('')}</tr></thead><tbody>${MS.map((x, i) => `<tr><td>${mlab(x)}${x === part ? '*' : ''}</td>${cols.map(c => `<td class="r">${c[1](i)}</td>`).join('')}</tr>`).join('')}<tr><td><b>Total</b></td>${cols.map((c, k) => `<td class="r"><b>${rawTot[k] ? sum(rawTot[k]) : c[2]()}</b></td>`).join('')}</tr></tbody></table></div></div></div>`;
      const A = L0, sm = a => a.reduce((x, y) => x + y, 0), nm = A.months.length, fullN = nm - 1, Qo0 = A.quality.organic, tl0 = A.months.map((_, k) => sm(Object.keys(Qo0).map(q => Qo0[q][k]))), qa0 = Qo0['Qualified / Nurtured'], ju0 = Qo0['Junk / Irrelevant'], D0 = A.deals;
      const sh = (a, b) => b ? Math.round(a / b * 100) : 0, tot0 = sm(sm(Object.values(A.channel).map(v => [sm(v)]).map(x => x)) ? Object.values(A.channel).map(v => sm(v)) : [0]);
      const orgN = sm(tl0), hlf = Math.floor(fullN / 2), seg = (a, f, e) => sm(a.slice(f, e)), e1 = hlf, e2 = fullN;
      const hi = [], wo = [];
      hi.push(`Organic is the main source: ${sm(tl0).toLocaleString('en-IN')} of ${tot0.toLocaleString('en-IN')} inbound leads (${sh(orgN, tot0)}%).`);
      hi.push(`It brings most of the deals: ${sm(D0.organicWithDeal)} of ${sm(D0.leadsWithDeal)} leads with a deal (${sh(sm(D0.organicWithDeal), sm(D0.leadsWithDeal))}%).`);
      hi.push(`And most of the money: ${inr(sm(D0.organicWon))} of ${inr(sm(D0.allWon))} closed won (${sh(sm(D0.organicWon), sm(D0.allWon))}%) and ${inr(sm(D0.organicOpen))} of ${inr(sm(D0.allOpen))} open pipeline (${sh(sm(D0.organicOpen), sm(D0.allOpen))}%).`);
      const jk = k => Math.round(ju0[k] / tl0[k] * 100), pkJ = ju0.map((_, k) => k < fullN ? jk(k) : -1), mxJ = Math.max(...pkJ), mnJ = Math.min(...pkJ.filter(x => x >= 0));
      hi.push(`Lead quality improved: junk share was ${mxJ}% at its worst (${mlab(A.months[pkJ.indexOf(mxJ)])}) and ${jk(fullN - 1)}% in ${mlab(A.months[fullN - 1])}.`);
      hi.push(`More business from fewer leads: ${mlab(A.months[0])} to ${mlab(A.months[e1 - 1])} had ${seg(tl0, 0, e1).toLocaleString('en-IN')} leads, ${seg(D0.organicWithDeal, 0, e1)} deals, ${inr(seg(D0.organicWon, 0, e1))} won and ${inr(seg(D0.organicOpen, 0, e1))} open; ${mlab(A.months[e1])} to ${mlab(A.months[e2 - 1])} had ${seg(tl0, e1, e2).toLocaleString('en-IN')} leads, ${seg(D0.organicWithDeal, e1, e2)} deals, ${inr(seg(D0.organicWon, e1, e2))} won and ${inr(seg(D0.organicOpen, e1, e2))} open.`);
      const PQ = A.pageQual || {}, ep = PQ['Employer pages'], ip = PQ['Inside the product'];
      if (ep && ip) hi.push(`Employer pages, the part SEO controls, bring the best leads: ${ep.n} leads, ${ep.good} qualified or nurtured (${sh(ep.good, ep.n)}%), against ${sh(ip.good, ip.n)}% for leads from inside the product.`);
      const bk = D0.organicMeetingsBooked, bmo = bk.indexOf(Math.max(...bk));
      hi.push(`Most meetings booked in ${mlab(A.months[bmo])} (${bk[bmo]}); most leads with a deal in ${mlab(A.months[D0.organicWithDeal.indexOf(Math.max(...D0.organicWithDeal))])} (${Math.max(...D0.organicWithDeal)}).`);
      const pkL = Math.max(...tl0.slice(0, fullN));
      wo.push(`Organic lead volume fell from ${pkL} (${mlab(A.months[tl0.indexOf(pkL)])}) to ${tl0[fullN - 1]} (${mlab(A.months[fullN - 1])}). The qualified rate stayed around ${sh(sm(qa0), orgN)}%.`);
      wo.push(`Only ${sm(D0.organicMeetingsHeld)} meetings were held against ${sm(D0.organicMeetingsBooked)} booked.`);
      wo.push(`Recent months' deals are still early, so closed won will change. Business is counted by the month the lead came in, not when the deal closed.`);
      const ml = MS.map(x => [mlab(x).split(' ')[0] + (x === part ? '*' : ''), x.slice(0, 4)]), cb = (ti, v, col, f) => { f = f || (x => String(x)); const mx = Math.max(...v, 1); return `<div class="inb-c"><h3 style="margin:0 0 6px;font-size:13.5px">${ti}</h3><div style="display:flex;align-items:flex-end;gap:3px;font-family:Inter,system-ui,sans-serif">${v.map((y, i) => `<div style="flex:1;min-width:0;text-align:center"><div style="font-size:10.5px;font-weight:700;color:#111827;white-space:nowrap">${f(y)}</div><div style="height:${Math.max(3, y / mx * 90)}px;background:${col};border-radius:3px 3px 0 0;margin:2px 2px 0"></div><div style="border-top:2px solid #cfd6df;padding-top:3px;font-size:10.5px;font-weight:600;color:#374151">${ml[i][0]}</div></div>`).join('')}</div></div>`; };
      const money = v => inr(v) || '0';
      const gr = `<div class="panel"><div class="panel-h"><h2>Charts, month by month (organic)</h2></div><div class="panel-b"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:22px">${cb('Organic leads', tl, '#34a853')}${cb('Qualified / nurtured leads', qa, '#188038')}${cb('Sales qualified (SQL)', SQ, '#4285f4')}${cb('Meetings booked', D.organicMeetingsBooked, '#f29900')}${cb('Meetings held', D.organicMeetingsHeld, '#e37400')}${cb('Leads with a deal', D.organicWithDeal, '#7057D9')}${cb('Closed won business (₹)', D.organicWon, '#188038', money)}${cb('Open pipeline (₹)', D.organicOpen, '#4285f4', money)}</div></div></div>`;
      const ins = `<div class="panel"><div class="panel-h"><h2>Summary (all months, organic)</h2></div><div class="panel-b"><h3 style="margin:0 0 4px;font-size:14px">Highlights</h3><ul>${hi.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3 style="margin:12px 0 4px;font-size:14px">Watch-outs</h3><ul>${wo.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
      const AI = L0.ai, aiHtml = AI ? (() => { const n = sm(AI.leads), q = sm(AI.qualified), pg = Object.entries(AI.pages), st = Object.entries(AI.status);
        return `<div class="panel"><div class="panel-h"><h2>Leads from AI tools (ChatGPT and others)</h2></div><div class="panel-b"><div class="ss-kpi"><div><span>Leads from AI tools</span><b>${n}</b></div><div><span>Qualified / nurtured</span><b>${q}</b></div><div><span>Meetings booked</span><b>${sm(AI.meetings)}</b></div><div><span>Leads with a deal</span><b>${sm(AI.deals)}</b></div><div><span>Sources seen</span><b>${Object.entries(AI.source).map(([k, v]) => esc(k) + ' ' + v).join(', ')}</b></div></div>
        <p class="hint">Counted only where the traffic source says an AI tool. The traffic source is filled for ${AI.trackedLeads} of ${AI.leadsSince} leads since ${AI.trackedSince}, so this is the minimum, not the full number. ${sm(AI.deals) ? '' : 'No deals or revenue from AI leads yet.'}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px"><div class="tw"><table class="un-mini"><thead><tr><th>Landing page</th><th class="r">Leads</th></tr></thead><tbody>${pg.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="r">${v}</td></tr>`).join('')}</tbody></table></div><div class="tw"><table class="un-mini"><thead><tr><th>Lead status</th><th class="r">Leads</th></tr></thead><tbody>${st.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="r">${v}</td></tr>`).join('')}</tbody></table></div></div>
        ${sl(AI.leads).some(x => x) ? cb('AI tool leads by month', sl(AI.leads), '#7057D9') : ''}</div></div>`; })() : '';
      const AD = L0.lead, Y = L0.y25, a6 = x => sl(x), cr = v => v ? '₹' + (v >= 1e7 ? (v / 1e7).toFixed(2) + ' Cr' : (v / 1e5).toFixed(1) + ' L') : '0';
      const ym = x => { const [yy, mm] = x.split('-'); return new Date(Date.UTC(+yy, +mm - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) + " '" + yy.slice(2); };
      const y25 = ((rq === 'all' || rq === '12') && Y) ? Y.months.length : 0;
      const keys = [...(y25 ? Y.months : []), ...MS], N = keys.length, pad = a => [...(y25 ? Y.months.map(() => null) : []), ...a];
      const cL = [...(y25 ? Y.organic : []), ...a6(AD.leads)], cO = [...(y25 ? Y.official : []), ...a6(AD.official)], cM = pad(a6(AD.meetings)), cH = pad(a6(AD.held)), cPN = pad(a6(AD.pipeN)), cPV = pad(a6(AD.pipeV)), cWN = pad(a6(AD.wonN)), cWV = pad(a6(AD.wonV));
      const sm2 = a => a.reduce((x, y) => x + (y || 0), 0), fv = (a, i, f) => a[i] === null ? '<span style="color:#9aa0a6">n/a</span>' : (f ? f(a[i]) : a[i]), lcM = x => x + (x === part ? '*' : '');
      const lc = [['Organic leads', cL, 1], ['Official email IDs', cO, 1], ['Meetings booked', cM, 1], ['Meetings held', cH, 1], ['Pipeline deals', cPN, 1], ['Pipeline value', cPV, 0], ['Won deals', cWN, 1], ['Revenue (closed won)', cWV, 0]];
      const lab = keys.map((x, i) => i < y25 ? ym(x) : lcM(mlab(x).split(' ')[0]) + (y25 ? " '" + x.slice(2, 4) : ''));
      const cb2 = (ti, v, col, f) => { f = f || (x => String(x)); const mx = Math.max(...v.map(z => z || 0), 1); return `<div class="inb-c"><h3 style="margin:0 0 6px;font-size:13.5px">${ti}</h3><div style="display:flex;align-items:flex-end;gap:2px;font-family:Inter,system-ui,sans-serif">${v.map((y, i) => `<div style="flex:1;min-width:0;text-align:center"><div style="font-size:${N > 14 ? 8.5 : 10.5}px;font-weight:700;color:#111827;white-space:nowrap">${y === null ? '' : f(y)}</div><div style="height:${y === null ? 0 : Math.max(3, y / mx * 90)}px;background:${col};border-radius:3px 3px 0 0;margin:2px 1px 0"></div><div style="border-top:2px solid #cfd6df;padding-top:3px;font-size:${N > 14 ? 8.5 : 10.5}px;font-weight:600;color:#374151;white-space:nowrap;overflow:hidden">${lab[i]}</div></div>`).join('')}</div></div>`; };
      const tail = a => a.slice(y25);
      const lead = `<div class="panel"><div class="panel-h"><h2>Leadership view: organic, month on month</h2></div><div class="panel-b"><div class="ss-kpi"><div><span>Organic leads</span><b>${sm2(cL).toLocaleString('en-IN')}</b></div><div><span>Official email IDs</span><b>${sm2(cO).toLocaleString('en-IN')} (${pc(sm2(cO), sm2(cL))})</b></div><div><span>Meetings booked / held</span><b>${sm2(cM)} / ${sm2(cH)}</b></div><div><span>Pipeline</span><b>${sm2(cPN)} deals, ${cr(sm2(cPV))}</b></div><div><span>Revenue</span><b>${sm2(cWN)} deals, ${cr(sm2(cWV))}</b></div></div><p class="hint">Organic channel only. Official email ID means a work email, not Gmail, Yahoo, Outlook and similar, and not unstop.com. 2026 numbers follow the Dashboard tab of the Inbound Leads sheet. Pipeline is open deals; revenue is closed won. Deals are counted in the month the lead came in. * ${mlab(part)} is a partial month.${y25 ? ' 2025 comes from the contact-form lead export (leads and official emails only, deduplicated by name and email domain); meetings, pipeline and revenue are not available for 2025.' : ''}</p><div class="tw"><table class="un-mini"><thead><tr><th>Month</th>${lc.map(c => `<th class="r">${c[0]}</th>`).join('')}</tr></thead><tbody>${keys.map((x, i) => `<tr><td>${i < y25 ? ym(x) : mlab(x) + (x === part ? '*' : '')}</td>${lc.map(c => `<td class="r">${fv(c[1], i, c[2] ? null : cr)}</td>`).join('')}</tr>`).join('')}<tr><td><b>Total</b></td>${lc.map(c => `<td class="r"><b>${c[2] ? sm2(c[1]) : cr(sm2(c[1]))}</b></td>`).join('')}</tr></tbody></table></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:22px;margin-top:16px">${cb2('Organic leads', cL, '#34a853')}${cb2('Official email IDs', cO, '#188038')}${(() => { const s = ym2 => 0; return ''; })()}${(() => { const k0 = keys; const save = lab.slice(); lab.splice(0, y25); const r = cb2('Meetings booked', tail(cM), '#f29900') + cb2('Pipeline value (₹)', tail(cPV), '#4285f4', money) + cb2('Revenue, closed won (₹)', tail(cWV), '#7057D9', money); lab.splice(0, 0, ...save.slice(0, y25)); return r; })()}</div></div></div>`;
      const yoy = (Y && AD) ? (() => { const mn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], g = (a25, a26, ti, c1, c2) => { const mx = Math.max(...a25, ...a26, 1); return `<div class="inb-c"><h3 style="margin:0 0 6px;font-size:13.5px">${ti}</h3><div style="display:flex;align-items:flex-end;gap:4px;font-family:Inter,system-ui,sans-serif">${mn.map((m, i) => `<div style="flex:1;min-width:0;text-align:center"><div style="display:flex;align-items:flex-end;gap:1px;height:112px">${[[a25[i], c1], [a26[i], c2]].map(([v, c]) => `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0"><div style="font-size:8px;font-weight:700;color:#111827">${v}</div><div style="width:100%;height:${Math.max(2, (v || 0) / mx * 90)}px;background:${c};border-radius:2px 2px 0 0"></div></div>`).join('')}</div><div style="border-top:2px solid #cfd6df;padding-top:3px;font-size:10px;font-weight:600;color:#374151">${m}${i === 11 ? '*' : ''}</div></div>`).join('')}</div></div>`; };
        const row = (n, a, b) => `<tr><td>${n}</td><td class="r">${sm2(a)}</td><td class="r">${sm2(b)}</td><td class="r"><b>${sm2(a) ? (sm2(b) / sm2(a) * 100 - 100 >= 0 ? '+' : '') + Math.round(sm2(b) / sm2(a) * 100 - 100) + '%' : ''}</b></td></tr>`;
        const T = `<div class="tw"><table class="un-mini"><thead><tr><th>Month</th><th class="r">Leads 2025</th><th class="r">Leads 2026</th><th class="r">Official IDs 2025</th><th class="r">Official IDs 2026</th></tr></thead><tbody>${mn.map((m, i) => `<tr><td>${m}${i === 11 ? '*' : ''}</td><td class="r">${Y.organic[i]}</td><td class="r">${AD.leads[i]}</td><td class="r">${Y.official[i]}</td><td class="r">${AD.official[i]}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="r"><b>${sm2(Y.organic)}</b></td><td class="r"><b>${sm2(AD.leads)}</b></td><td class="r"><b>${sm2(Y.official)}</b></td><td class="r"><b>${sm2(AD.official)}</b></td></tr></tbody></table></div>`;
        return `<div class="panel"><div class="panel-h"><h2>2025 vs 2026, organic</h2></div><div class="panel-b"><p class="hint"><span style="color:#9aa0a6">&#9632;</span> 2025 &nbsp; <span style="color:#188038">&#9632;</span> 2026. Official email IDs = work emails (not Gmail, Yahoo and similar, not unstop.com). 2025 is from the contact-form export, 2026 from the Inbound Leads Dashboard tab. * Dec 2026 is till 17 Dec.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:22px;margin-bottom:14px">${g(Y.organic, AD.leads, 'Organic leads', '#b8bec6', '#34a853')}${g(Y.official, AD.official, 'Official email IDs', '#b8bec6', '#188038')}</div>${T}</div></div>`; })() : '';
      const FO = L0.focus, focus = FO ? (() => { const seo = r => /^(Employer pages|Contact us page)$/.test(r.ptype), tag = r => !seo(r) ? ['Not SEO-controlled', '#6b7280'] : (r.won > 0 || r.deals >= 3) ? ['Working: protect and grow', '#188038'] : (r.official >= 40 && r.qualified / r.official < 0.12) ? ['Fix conversion / lead quality', '#d93025'] : (r.official < 40 && r.qualified / r.official >= 0.2) ? ['Good quality: grow traffic', '#1a73e8'] : ['Watch', '#b06000'];
        return `<div class="panel"><div class="panel-h"><h2>Where to focus: landing pages (organic, 2026)</h2></div><div class="panel-b"><p class="hint">Top landing pages by official email leads, Jan to 17 Dec 2026, independent of the range above. Qualified = status Qualified or Nurtured. Meetings and deals are counted per lead. Action tags: <b>Working</b> has won revenue or 3+ deals; <b>Fix conversion</b> has 40+ official leads but under 12% qualified; <b>Grow traffic</b> has under 40 leads but 20%+ qualified. Pages inside the product and with no page link are not controlled by SEO.</p><div class="tw"><table class="un-mini"><thead><tr><th>Landing page</th><th>Type</th><th class="r">Leads</th><th class="r">Official IDs</th><th class="r">Qualified</th><th class="r">Qualified %</th><th class="r">Meetings</th><th class="r">Deals</th><th class="r">Pipeline</th><th class="r">Won</th><th>Action</th></tr></thead><tbody>${FO.map(r => { const tg = tag(r); return `<tr><td>${esc(r.page)}</td><td>${esc(r.ptype)}</td><td class="r">${r.leads}</td><td class="r">${r.official}</td><td class="r">${r.qualified}</td><td class="r">${r.official ? Math.round(r.qualified / r.official * 100) + '%' : ''}</td><td class="r">${r.meetings}</td><td class="r">${r.deals}</td><td class="r">${r.open ? cr(r.open) : ''}</td><td class="r">${r.won ? cr(r.won) : ''}</td><td><b style="color:${tg[1]}">${tg[0]}</b></td></tr>`; }).join('')}</tbody></table></div></div></div>`; })() : '';
      const more = h => `<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;padding:10px 4px">More detail: funnel, charts, pages, channels, AI leads</summary>${h}</details>`;
      const chT = {}; Object.keys(L.channel).forEach(c => { const q = L.quality.byChannel[c] || {}, n = sum(L.channel[c]), gq = sum(q['Qualified / Nurtured'] || [0]), jq = sum(q['Junk / Irrelevant'] || [0]); chT[c] = { n, gq, jq }; });
      const cmp = `<div class="panel"><div class="panel-h"><h2>Channel comparison (organic is the main source)</h2></div><div class="panel-b"><div class="tw"><table class="un-mini"><thead><tr><th>Channel</th><th class="r">Leads</th><th class="r">Qualified %</th><th class="r">Junk %</th></tr></thead><tbody>${Object.keys(chT).map(c => `<tr${c === 'Organic' ? ' style="font-weight:700"' : ''}><td>${esc(c)}</td><td class="r">${chT[c].n}</td><td class="r">${pc(chT[c].gq, chT[c].n)}</td><td class="r">${pc(chT[c].jq, chT[c].n)}</td></tr>`).join('')}</tbody></table></div></div></div>`;
      return { html: `<div class="panel"><div class="panel-h"><h2>Inbound Lead Quality</h2></div><div class="panel-b"><div class="ss-kpi">${kp.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div><p class="hint">${esc(L.source)}. Leads from ${L.from} to ${L.through}. * ${mlab(part)} is a partial month. Organic only unless stated. Totals are for the range chosen above. Business is by the month the lead was created: closed won, and open pipeline (proposal, qualification, commit). Closed lost is not counted. Refresh by sending the new export.</p></div></div>` + rsel + lead + yoy + focus + more(ins + gr + mt + grid('Organic leads by page type', 'Where the form was filled. Employer pages are the ones SEO controls; product pages are existing users.', L.pageType, { first: 'Page type' }) + grid('Organic leads by landing page (top 15)', 'Page the lead came from.', L.pages, { first: 'Page' }) + grid('Organic leads from employer pages (top 15)', 'Only /employers/ pages.', L.employerPages, { first: 'Employer page' }) + grid('Organic leads by what they asked for', 'The need picked on the form.', L.needs, { first: 'Need' }) + grid('All leads by channel', 'Same months, every source.', L.channel, { first: 'Channel' })  + cmp + aiHtml), mount() { } };
    }
    if (m === 'Change Log') {
      const LS = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
      const E = LS('un:chlog') || [];
      const auto = []; try { for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (!key.startsWith('un:opt:')) continue; const st = LS(key); if (!st || !st.impl) continue; const id = key.slice(7), cx = LS('un:optc:' + id) || {}, im = st.impl, ch = []; if (im.updated.title && im.updated.title !== im.original.title) ch.push('Title: ' + im.original.title + ' -> ' + im.updated.title); if (im.updated.meta && im.updated.meta !== im.original.meta) ch.push('Meta: ' + im.original.meta + ' -> ' + im.updated.meta); if (im.updated.h1 && im.updated.h1 !== im.original.h1) ch.push('H1: ' + im.original.h1 + ' -> ' + im.updated.h1); auto.push({ d: im.date, page: (cx.page && cx.page.url) || (cx.opportunity && cx.opportunity.title) || id, type: (cx.opportunity && cx.opportunity.suggestedAction) || 'Optimize', what: ch.join(' | ') || 'Marked implemented in Optimize workspace', by: st.owner || 'Optimize', src: 'Optimize' }); } } catch (e) { }
      const R = [...E.map(e => ({ d: e.d, page: e.page, type: e.type, what: e.what, by: e.by, src: 'Manual' })), ...auto].sort((x, y) => y.d - x.d);
      const dt = d => new Date(d).toLocaleDateString('en-GB');
      const form = `<div class="ss-note"><b>Log a change</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><input id="cl-pg" placeholder="Page URL or path" style="flex:2;min-width:200px"><select id="cl-ty">${['Title / meta', 'Content update', 'Heading / FAQ', 'Internal links', 'CTA / form', 'New page', 'Other'].map(x => `<option>${x}</option>`).join('')}</select><input id="cl-by" placeholder="Done by" style="width:120px"><input id="cl-dt" type="date" value="${new Date().toISOString().slice(0, 10)}"></div><textarea id="cl-wh" placeholder="What changed (old -> new)" style="width:100%;min-height:60px;margin-top:6px"></textarea><p><button class="btn-primary" id="cl-add">Add to log</button> <button class="btn" id="cl-csv">Download CSV</button></p></div>`;
      const tb = R.length ? `<div class="tw"><table class="un-mini"><thead><tr><th>Date</th><th>Page</th><th>Type</th><th>What changed</th><th>By</th><th>Source</th></tr></thead><tbody>${R.map(r => `<tr><td>${dt(r.d)}</td><td>${esc(r.page)}</td><td>${esc(r.type)}</td><td>${esc(r.what)}</td><td>${esc(r.by || '')}</td><td>${r.src}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">No changes logged yet.</p>';
      return { html: `<div class="panel"><div class="panel-h"><h2>Change Log</h2></div><div class="panel-b">${form}${tb}<p class="hint">Changes marked implemented in Optimize with Claude appear here automatically. Manual entries are stored in this browser only, so download the CSV to keep a copy.</p></div></div>`, mount() { const g = id => document.getElementById(id); const add = g('cl-add'); if (add) add.onclick = () => { const pg = g('cl-pg').value.trim(), wh = g('cl-wh').value.trim(); if (!pg || !wh) return; const L = LS('un:chlog') || []; L.push({ d: new Date(g('cl-dt').value || Date.now()).getTime(), page: pg, type: g('cl-ty').value, what: wh, by: g('cl-by').value.trim() }); try { localStorage.setItem('un:chlog', JSON.stringify(L)); } catch (e) { } window.dispatchEvent(new HashChangeEvent('hashchange')); }; const cv = g('cl-csv'); if (cv) cv.onclick = () => { const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; const t = [['Date', 'Page', 'Type', 'What changed', 'By', 'Source'].join(','), ...R.map(r => [dt(r.d), r.page, r.type, r.what, r.by || '', r.src].map(q).join(','))].join('\n'); const u = URL.createObjectURL(new Blob([t], { type: 'text/csv' })), l = document.createElement('a'); l.href = u; l.download = 'seo-change-log.csv'; l.click(); }; } };
    }
    if (m === 'SEO Impact Tracker') { let M = null; try { M = model(A, D, 'all', ''); } catch (e) { }
      const R = []; try { for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (key.startsWith('un:act:') && localStorage.getItem(key) === 'done') { const [sec, act] = key.slice(7).split('|'); R.push({ sec, act, d: 0 }); } } for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (key.startsWith('un:bf:')) { try { const v = JSON.parse(localStorage.getItem(key)); if (v.done) { const q = key.slice(6), mm = /^s:(.*)\|(.*)$/.exec(q); const hit = mm && R.find(x => x.sec === mm[1] && x.act === mm[2]); if (hit) hit.d = v.done; else if (!mm) R.push({ sec: q.replace(/^[pc]:/, ''), act: /^p:/.test(q) ? 'Recover lost page traffic' : 'Fix conversion', d: v.done }); } } catch (e) { } } } } catch (e) { }
      const clk = sec => M ? M.pages.filter(p => p.sec === sec).reduce((a, p) => a + p.clicks, 0) : null, pv = sec => M && M.hasPrevPages ? M.prevPages.filter(p => p.sec === sec).reduce((a, p) => a + p.clicks, 0) : null;
      const fd = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'before tracking';
      return { html: `<div class="panel"><div class="panel-h"><h2>SEO Impact Tracker</h2></div><div class="panel-b">${R.length ? `<div class="tw"><table class="un-mini"><thead><tr><th>Completed action</th><th>Section / page</th><th>Completed</th><th class="r">Clicks (previous period)</th><th class="r">Clicks (selected period)</th></tr></thead><tbody>${R.map(x => { const c = clk(x.sec), p = pv(x.sec); return `<tr><td><b>${esc(x.act)}</b></td><td>${esc(x.sec)}</td><td>${fd(x.d)}</td><td class="r">${p == null ? '-' : fmtN(p)}</td><td class="r">${c == null ? '-' : fmtN(c)}</td></tr>`; }).join('')}</tbody></table></div>` : '<p>No completed actions recorded yet. Mark an action complete in the Daily Growth Brief or Action Center and it appears here.</p>'}<p class="hint">Search changes next to a completed action are correlation, not proof. Before and after comparison by completion date needs live daily Search Console data; this table compares the selected period with the previous one. Completion records are stored in this browser only.</p></div></div>`, mount() { } }; }
    return { html: `<div class="panel"><div class="panel-h"><h2>${esc(m)}</h2></div><div class="panel-b"><p>${esc(MOD[m] || 'Planned module.')}</p><p class="hint">Not built yet. Nothing is shown here instead of invented data. Modules that already work: Growth Command Center (Sections), Search, Page, Question, Keyword, AEO, Conversion and Lead, Content, Action Center, Reports.</p></div></div>`, mount() { } };
  }
  function ttlH() { try { return +localStorage.getItem('un:ttl') || 24; } catch (e) { return 24; } }
  if (!window.__ttlBound) { window.__ttlBound = 1; document.addEventListener('visibilitychange', () => { if (document.hidden || !window.CW_LOADED_AT) return; if (window.CW_SOURCE && window.CW_SOURCE.kind === 'api' && Date.now() - window.CW_LOADED_AT > ttlH() * 3600000) { window.CW_LOADED_AT = Date.now(); const b = document.getElementById('fl-ref'); if (b) b.click(); } }); document.addEventListener('change', e => { if (e.target && e.target.id === 'ss-ttl') { try { localStorage.setItem('un:ttl', e.target.value); } catch (x) { } } }); }
  function settingsView(A, D) {
    const c = demoCtx(A, D), ov = ovrAll(), ks = Object.keys(ov);
    const rows = ks.length ? `<div class="tw"><table class="un-mini"><thead><tr><th>Page path</th><th>Forced to</th><th></th></tr></thead><tbody>${ks.map(k => `<tr><td>${esc(k)}</td><td>${esc(ov[k].toUpperCase())}</td><td><button class="btn" data-rm="${esc(k)}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">No manual overrides. Pages are auto classified by the B2B URL pattern; change one from the B2B / B2E dropdown in Page Intelligence.</p>';
    const gsc = window.CW_SOURCE && window.CW_SOURCE.kind === 'api';
    const htmlInt = `<div class="panel"><div class="panel-h"><h2>Integrations and data freshness</h2></div><div class="panel-b"><div class="ss-note"><b>Auto-refresh window</b> <select id="ss-ttl">${[3, 6, 12, 24, 48].map(h => `<option value="${h}"${h === ttlH() ? ' selected' : ''}>${h} hours${h === 24 ? ' (recommended)' : ''}</option>`).join('')}</select> Loaded ${window.CW_LOADED_AT ? Math.round((Date.now() - window.CW_LOADED_AT) / 3600000 * 10) / 10 + ' h ago' : 'just now'}. Search Console adds one new day of data per day with a lag of about 2 days, so reloading more than once a day shows the same numbers. 24 hours is enough; use 6 to 12 only for heavy daily use. When the window passes, the app reloads the data the next time you return to this tab (live Search Console only).</div><div class="ss-kpi"><div><span>Search Console</span><b>${gsc ? 'Live' : 'Sample / file'}</b></div><div><span>GSC date range</span><b style="font-size:14px">${esc((c.D0.start || '-') + ' to ' + (c.D0.end || '-'))}</b></div><div><span>GA4 sign-in</span><b>${c.GA && c.GA.token() ? 'Connected' : 'Not connected'}</b></div><div><span>GA4 property</span><b>${esc(c.pid || 'not set')}</b></div><div><span>Lead sheet snapshot</span><b style="font-size:14px">${LI && LI.ok ? esc(LI.upd + ' (through ' + LI.thr + ')') : 'loading'}</b></div></div>
      <p>${c.GA && !c.GA.token() ? '<button class="btn-primary" id="ss-st-conn">Connect GA4</button> ' : ''}<input id="ss-st-pid" placeholder="GA4 property ID" value="${esc(c.pid || '')}"> <button class="btn" id="ss-st-pset">Save property</button></p>${refHtml()}
      <p class="hint">Event mapping (demo click, form, booking, contact) lives in Conversion &amp; Lead Intelligence &gt; Demo intelligence. Sign-in tokens stay in this browser tab only. Lead sheets are snapshots with a last-updated stamp on their own pages.</p></div></div>`;
    const htmlCfg = `<div class="panel"><div class="panel-h"><h2>Configuration: B2B / B2E classification</h2></div><div class="panel-b"><p class="hint">B2B is decided by the employer URL pattern (hire-*, free-job-posting-site-in-*, ai-sourcing-agent/jobs-internships-listings-jobboard). Everything else under /employers/ is B2E. Force a page to the other side from any landing page table; forced pages are listed here.</p>${rows}</div></div>`;
    const cfgOn = new URLSearchParams((location.hash.split('?')[1] || '')).get('t') === 'config', html = cfgOn ? htmlCfg : htmlInt;
    const mount = () => { refBind(); const cb = document.getElementById('ss-st-conn'); if (cb) cb.onclick = () => c.GA.signIn().then(() => rr()).catch(() => { }); const ps = document.getElementById('ss-st-pset'); if (ps) ps.onclick = () => { const v = (document.getElementById('ss-st-pid').value || '').replace(/\D/g, ''); if (v) { try { localStorage.setItem('un:demo-prop', v); } catch (e) { } DM.disc.clear(); DM.data.clear(); JF.clear(); rr(); } };
      document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const m = ovrAll(); delete m[b.dataset.rm]; try { localStorage.setItem('un:seg-ovr', JSON.stringify(m)); } catch (e) { } rr(); }); };
    return { html, mount };
  }


  // ── Growth Command Center (home) ──
  function commandCenter(A, D, seg, M) {
    const pri = priorityTab(M), O = opportunities(M), nb = M.QA.filter(r => !r.brand);
    const tot = fin({ clicks: sum(M.pages, 'clicks'), impr: sum(M.pages, 'impr'), pw: M.pages.reduce((a, r) => a + r.pos * r.impr, 0) });
    const pt = M.hasPrevPages ? fin({ clicks: sum(M.prevPages, 'clicks'), impr: sum(M.prevPages, 'impr'), pw: M.prevPages.reduce((a, r) => a + r.pos * r.impr, 0) }) : null;
    const cm = (c, p, u) => pt ? dl(c, p, u) : '';
    const b = n => nb.filter(r => r.pos <= n).length;
    let gs = 0, gd = 0, gb = 0, gh = false; DMP.forEach((o, p) => { if (inScope(p, seg, '')) { gh = true; gs += o.oSess || 0; gd += o.oClicks || 0; gb += o.oSubmit || 0; } });
    const nc = '<span title="Needs CRM / lead-stage data, not connected">not connected</span>';
    const kpi = [['Organic clicks', fmtN(tot.clicks) + cm(tot.clicks, pt && pt.clicks, 'n')], ['Organic impressions', fmtN(tot.impr) + cm(tot.impr, pt && pt.impr, 'n')], ['Avg CTR', tot.ctr.toFixed(1) + '%' + cm(tot.ctr, pt && pt.ctr, 'pct')], ['Avg position', tot.pos.toFixed(1) + cm(tot.pos, pt && pt.pos, 'pos')], ['Organic sessions (GA4)', M.sessions == null ? 'Connect GA4' : fmtN(M.sessions)], ['Unique ranking queries', fmtN(M.QA.length)], ['Top 3 keywords', fmtN(b(3))], ['Top 10 keywords', fmtN(b(10))], ['Top 20 keywords', fmtN(b(20))], ['Demo CTA clicks (organic)', gh ? fmtN(gd) : (DEMO_STATE || 'Open Demo intelligence')], ['Demo form submissions (organic)', gh ? fmtN(gb) : (DEMO_STATE || 'Open Demo intelligence')], ['Organic leads, last 28 days (sheet)', LI && LI.ok ? (LI.tot.parts.length === 1 && LI.tot.parts[0].k === 'B2E' ? fmtN(LI.tot.l28) + (LI.tot.p28 ? dl(LI.tot.l28, LI.tot.p28, 'n') : '') : LI.tot.parts.map(x => fmtN(x.l) + ' ' + x.k).join(' + ') + '<small>B2B history is sparse (bulk import in Nov), so no change % is shown</small>') : 'Loading leads...'], ['Leads from official email (sheet, all time)', LI && LI.ok ? fmtN(LI.tot.off) + ' of ' + fmtN(LI.tot.t) : '-'], ['MQL / SQL', nc], ['Organic pipeline / revenue', nc]];
    // B2B vs B2E
    const cmp = ['b2b', 'b2e'].map(sg => { const m = model(A, D, sg, ''), t = fin({ clicks: sum(m.pages, 'clicks'), impr: sum(m.pages, 'impr'), pw: m.pages.reduce((a, r) => a + r.pos * r.impr, 0) }), q = m.QA.filter(r => !r.brand); let ss = 0, dc = 0, sb = 0, h = false; DMP.forEach((o, p) => { if (segOf(p) === sg) { h = true; ss += o.oSess || 0; dc += o.oClicks || 0; sb += o.oSubmit || 0; } }); return { seg: sg.toUpperCase(), pages: m.pages.length, clicks: t.clicks, impr: t.impr, ctr: t.ctr, pos: t.pos, t10: q.filter(r => r.pos <= 10).length, ss: h ? ss : null, dc: h ? dc : null, sb: h ? sb : null }; });
    const cmpT = `<div class="tw"><table class="un-mini"><thead><tr><th>Segment</th><th class="r">Pages</th><th class="r">Clicks</th><th class="r">Impressions</th><th class="r">CTR</th><th class="r">Position</th><th class="r">Top 10 keywords</th><th class="r">GA4 organic sessions</th><th class="r">Demo clicks</th><th class="r">Submissions</th></tr></thead><tbody>${cmp.map(r => `<tr><td><b>${r.seg}</b></td><td class="r">${fmtN(r.pages)}</td><td class="r">${fmtN(r.clicks)}</td><td class="r">${fmtN(r.impr)}</td><td class="r">${r.ctr.toFixed(1)}%</td><td class="r">${r.pos.toFixed(1)}</td><td class="r">${fmtN(r.t10)}</td><td class="r">${r.ss == null ? '-' : fmtN(r.ss)}</td><td class="r">${r.dc == null ? '-' : fmtN(r.dc)}</td><td class="r">${r.sb == null ? '-' : fmtN(r.sb)}</td></tr>`).join('')}</tbody></table></div><p class="hint">GA4 columns load by themselves after sign-in (the demo events must be mapped in Demo intelligence).</p>`;
    // executive summary (rule based, every line links to its evidence)
    const pr = pageRows(M).filter(r => r.chg != null), lose = pr.filter(r => r.chg < 0).sort((a, c) => a.chg - c.chg).slice(0, 3), gain = pr.filter(r => r.chg > 0).sort((a, c) => c.chg - a.chg).slice(0, 3);
    const nm = r => esc(pathOnly(r.p).replace('/employers', '') || '/employers');
    const dlt = (a, p) => p ? ((a - p) / p * 100).toFixed(0) + '%' : '';
    const sign = v => (parseFloat(v) > 0 ? '+' : '') + v;
    const lk = (t, o) => `<a href="${href(o)}">${t}</a>`;
    const what = pt ? `Clicks ${fmtN(tot.clicks)} (${sign(dlt(tot.clicks, pt.clicks))} vs previous period), impressions ${fmtN(tot.impr)} (${sign(dlt(tot.impr, pt.impr))}), average position ${tot.pos.toFixed(1)} (was ${pt.pos.toFixed(1)}).` : `Clicks ${fmtN(tot.clicks)}, impressions ${fmtN(tot.impr)}, average position ${tot.pos.toFixed(1)}. No previous period is loaded, so no change is shown.`;
    const why = (lose.length ? 'Biggest losers: ' + lose.map(r => nm(r) + ' (' + fmtN(r.chg) + ')').join(', ') + '. ' : '') + (gain.length ? 'Biggest gainers: ' + gain.map(r => nm(r) + ' (+' + fmtN(r.chg) + ')').join(', ') + '. ' : '') + (O.declining.length ? O.declining.length + ' non-brand queries lost clicks. ' : '') + (!lose.length && !gain.length ? 'Page-level change needs the previous period.' : '');
    const top = pri.rows.slice(0, 3), noDemo = []; DMP.forEach((o, p) => { if (inScope(p, seg, '') && (o.oSess || 0) >= 100 && !(o.oClicks || 0)) noDemo.push(p); });
    const impact = `Estimated +${fmtN(pri.tot || 0)} clicks per period on the action list (rough, overlapping). ${gh ? noDemo.length + ' pages have 100+ organic sessions and zero demo clicks.' : 'Demo impact needs GA4 (open Demo intelligence once).'}`;
    const big = top[0] ? `${esc(top[0].sec || '-')}: ${esc(top[0].action)} (+${fmtN(top[0].gain)} est. clicks, ${fmtN(top[0].n)} keywords).` : 'No ranked actions in the loaded data.';
    const next = top.length ? '<ol style="margin:4px 0 0 18px;padding:0">' + top.map(r => `<li>${esc(r.sec || '-')}: ${esc(r.action)} (+${fmtN(r.gain)})</li>`).join('') + '</ol>' : 'Nothing ranked yet.';
    const sm = [['What happened?', what, lk('Evidence: landing pages', { seg, t: 'pages' })], ['Why did it happen?', why, lk('Evidence: search queries', { seg, t: 'queries' })], ['What is the business impact?', impact, lk('Evidence: demo intelligence', { seg, t: 'demo' })], ['Where is the biggest opportunity?', big, lk('Evidence: what to do first', { seg, t: 'priority' })], ['What should be done next?', next, lk('Evidence: SEO opportunities', { seg, t: 'opps' })]];
    const summary = sm.map(([q, a, e]) => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${q}</b><div>${a}</div><small>${e}</small></div>`).join('');
    const topOpp = `<div class="tw"><table class="un-mini"><thead><tr><th>#</th><th>Section</th><th>Action</th><th class="r">Keywords</th><th class="r">Est. extra clicks</th></tr></thead><tbody>${pri.rows.slice(0, 10).map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.sec || '-')}</b></td><td>${esc(r.action)}</td><td class="r">${fmtN(r.n)}</td><td class="r">+${fmtN(r.gain)}</td></tr>`).join('')}</tbody></table></div><p class="hint">Top 10 recommended actions and top 10 opportunities are the same ranked list: estimated extra clicks (impressions x CTR gap). ${lk('Open the full list', { seg, t: 'priority' })}</p>`;
    const com = nb.filter(r => r.stage === 'BOFU').sort((a, c) => c.impr - a.impr).slice(0, 10);
    const clk = new Map(M.pages.map(p => [nPath(p.p), p.clicks]));
    const topLead = LI && LI.ok ? [...LI.m.entries()].sort((a, c) => c[1].t - a[1].t).slice(0, 10) : [];
    const leadT = topLead.length ? `<div class="tw"><table class="un-mini"><thead><tr><th>Page where the lead came from</th><th class="r">Leads (all time)</th><th class="r">Last 28 days</th><th class="r">Official email</th><th class="r">GSC clicks (this period)</th></tr></thead><tbody>${topLead.map(([p, o]) => `<tr><td>${esc(p)} <small>${esc(leadKind(p))}</small></td><td class="r">${fmtN(o.t)}</td><td class="r">${fmtN(o.l28)}</td><td class="r">${fmtN(o.off)}</td><td class="r">${clk.has(p) ? fmtN(clk.get(p)) : '-'}</td></tr>`).join('')}</tbody></table></div><p class="hint">From the lead sheet snapshot (updated ${esc(LI.upd)}, data through ${esc(LI.thr)}). A lead is credited to the page recorded on the lead row. Many B2B leads have no page recorded.</p>` : empty(LI && LI.ok ? 'No page-level leads for this scope.' : 'Loading the lead sheet snapshot...');
    // ── compact executive layout ──
    if (!document.getElementById('cc-css')) { const st = document.createElement('style'); st.id = 'cc-css'; st.textContent = '.cc-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:6px 0 12px}.cc-k{padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--surface);min-width:0}.cc-k span{display:block;font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cc-k b{display:block;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:2px;line-height:1.2}.cc-k small{display:block;font-size:11px;color:var(--muted);margin-top:2px}.cc-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px}.cc-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px}.cc-p{border:1px solid var(--line);border-radius:8px;background:var(--surface);padding:12px 14px;min-width:0}.cc-p h3{font-size:12.5px;margin:0 0 8px;font-weight:700;letter-spacing:.01em}.cc-p ul{margin:0;padding:0;list-style:none}.cc-p li{padding:5px 0;border-top:1px solid var(--line-soft);font-size:12.5px}.cc-p li:first-child{border-top:0}.cc-p li small{display:block;color:var(--muted)}.cc-t{width:100%;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}.cc-t th{text-align:left;font-weight:600;color:var(--muted);padding:4px 6px;border-bottom:1px solid var(--line)}.cc-t td{padding:5px 6px;border-top:1px solid var(--line-soft)}.cc-t .r{text-align:right}.cc-h{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 0 6px;font-weight:700}@media(max-width:1100px){.cc-strip{grid-template-columns:repeat(3,minmax(0,1fr))}.cc-g3,.cc-g2{grid-template-columns:1fr}}'; document.head.appendChild(st); }
    const spark = (vals, col) => { if (!vals || vals.length < 2 || !vals.some(x => x > 0)) return ''; const mx = Math.max(...vals), mn = Math.min(...vals), r = mx - mn || 1, pts = vals.map((x, i) => (i / (vals.length - 1) * 160).toFixed(1) + ' ' + (32 - (x - mn) / r * 28).toFixed(1)); return `<svg class="cc-sp" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><path d="M${pts.join(' L')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
    const ck = (l, v, sub, lnk, sp) => `<div class="cc-k"><a href="${lnk || '#'}" title="Open ${esc(l)} analysis"><span>${l}</span><b${String(v).length > 9 ? ' style="font-size:14px;line-height:1.7"' : ''}>${v}</b>${sub ? '<small>' + sub + '</small>' : ''}${sp || ''}</a></div>`;
    let clkV = null, dv0 = null, lv0 = null;
    const gaOn = gh && gs > 0;
    let gsub = 0, gcl = 0; DMP.forEach((o, p) => { if (inScope(p, seg, '')) { gsub += o.oSubmit || 0; gcl += o.oSClicks || 0; } });
    const stripFn = () => { const L7 = href({ seg: seg === 'all' ? curSc() : seg, t: 'demo' }); return `<div class="cc-strip">${[
      ck('Organic clicks', fmtN(tot.clicks), pt ? dl(tot.clicks, pt.clicks, 'n').replace(/<[^>]+>/g, '').replace(/^[▲▼] /, '') : 'Google organic', href({ seg, t: 'pages' }), spark(clkV, '#7057D9')),
      ck('Organic sessions', gh ? fmtN(gs) : (DEMO_STATE || '-'), 'GA4, organic channel', href({ seg, t: 'pages' })),
      ck('Ranking queries', fmtN(nb.filter(r => r.pos <= 20).length), 'Non-brand, top 20', href({ seg, t: 'rankings' })),
      ck('Demo CTA clicks', gh ? fmtN(gd) : (DEMO_STATE || '-'), gh && gs > 0 ? (gcl / gs * 100).toFixed(2) + '% of sessions' : 'Organic, GA4', L7, spark(dv0, '#169B62')),
      ck('Leads, last 28 days', LI && LI.ok ? fmtN(LI.tot.l28) : '...', 'Lead sheet snapshot (qualified stage not connected)', href({ seg: curSc() === 'b2b' ? 'leadsb2b' : 'leads' }), spark(lv0, '#4787C7')),
      ck('Lead conversion rate', gh && gs > 0 ? (gb / gs * 100).toFixed(2) + '%' : '-', 'GA4 form submits / organic sessions', L7)].join('')}</div>`; };
    // trends (last 8 weeks)
    const W = 8, wl = i => i === 0 ? 'Latest' : 'W-' + i;
    const wLabs = Array.from({ length: W }, (_, i) => [wl(W - 1 - i), '']);
    const src = window.CW_SOURCE, TR = src && src.kind === 'api' && src.end ? ensureTrend(119, 200000, curB() !== 'all', brxOf(A)) : null;
    let clickBars = empty('Weekly clicks need live Search Console.');
    if (TR && TR.status === 'done') { const ed = new Date(src.end + 'T00:00:00Z'), v = Array(W).fill(0); TR.rows.forEach(r => { if (!inScope(pathOnly(r.p), seg, '')) return; const d = Math.floor((ed - new Date(r.d + 'T00:00:00Z')) / 864e5), w = Math.floor(d / 7); if (w >= 0 && w < W) v[W - 1 - w] += r.clicks; }); clickBars = barsHtml(v, wLabs, '#7C5CFF', fmtN); } else if (TR) clickBars = TR.status === 'error' ? empty('Could not load trend: ' + TR.err) : empty('Loading weekly clicks...');
    const dv = Array(W).fill(0), lv = Array(W).fill(0); dv0 = dv; lv0 = lv; DMT.forEach(r => { if (inScope(r.p, seg, '') && r.w < W) dv[W - 1 - r.w] += r.c; });
    const demoBars = gh ? barsHtml(dv, wLabs, '#34D399', fmtN) : empty(DEMO_STATE || 'Needs GA4 demo data.');
    let leadBars = empty('Loading leads...'); if (LI && LI.ok) { const aws = []; ['leads-data.json', 'leads-b2b-data.json'].forEach(f => { if ((f === 'leads-data.json' && seg === 'b2b') || (f === 'leads-b2b-data.json' && seg !== 'b2b')) return; const d = LDC[f] && LDC[f].d; if (d) aws.push(d.allW || []); }); aws.forEach(a => a.slice(-W).forEach((x, i, arr) => { lv[W - arr.length + i] += x; })); leadBars = barsHtml(lv, wLabs, '#FBBF24', fmtN) + (seg === 'b2b' ? '<small class="hint">B2B history is sparse before the Nov import.</small>' : seg === 'all' ? '<small class="hint">B2E leads only: B2B history is sparse before the Nov import.</small>' : ''); }
    const trendRow = `<div class="cc-g3"><div class="cc-p"><h3>Organic clicks per week (GSC)</h3>${clickBars}</div><div class="cc-p"><h3>Demo clicks per week (organic, GA4)</h3>${demoBars}</div><div class="cc-p"><h3>Leads per week (sheet)</h3>${leadBars}</div></div>`;
    // business performance
    const secM = new Map(); M.pages.forEach(p => { const o = secM.get(p.sec) || { sec: p.sec, clicks: 0, impr: 0 }; o.clicks += p.clicks; o.impr += p.impr; secM.set(p.sec, o); });
    const topSec = [...secM.values()].sort((a, c) => c.clicks - a.clicks).slice(0, 5);
    const conv = [...DMP.entries()].filter(([p, o]) => inScope(p, seg, '') && (o.oSess || 0) >= 30).map(([p, o]) => ({ p, ctr: o.oSess ? (o.oSClicks || 0) / o.oSess * 100 : 0, s: o.oSess, c: o.oClicks || 0 })).sort((a, c) => c.ctr - a.ctr).slice(0, 5);
    const bizRow = `<div class="cc-g3"><div class="cc-p"><h3>B2B vs B2E</h3><table class="cc-t"><thead><tr><th></th><th class="r">Clicks</th><th class="r">CTR</th><th class="r">Pos.</th><th class="r">Demo</th></tr></thead><tbody>${cmp.map(r => `<tr><td><b>${r.seg}</b></td><td class="r">${fmtN(r.clicks)}</td><td class="r">${r.ctr.toFixed(1)}%</td><td class="r">${r.pos.toFixed(1)}</td><td class="r">${r.dc == null ? '-' : fmtN(r.dc)}</td></tr>`).join('')}</tbody></table></div><div class="cc-p"><h3>Top sections (clicks)</h3><table class="cc-t"><tbody>${topSec.map(r => `<tr><td>${esc(r.sec || '-')}</td><td class="r">${fmtN(r.clicks)}</td></tr>`).join('') || '<tr><td>No data</td></tr>'}</tbody></table></div><div class="cc-p"><h3>Top-converting pages (organic demo CTR)</h3>${conv.length ? `<table class="cc-t"><tbody>${conv.map(r => `<tr><td><a href="${href({ seg, t: 'page', u: nPath(r.p) })}">${esc(r.p.replace('/employers', '') || '/employers')}</a></td><td class="r">${r.ctr.toFixed(1)}%</td></tr>`).join('')}</tbody></table>` : empty(DEMO_STATE || 'Needs GA4 demo data (30+ organic sessions per page).')}</div></div>`;
    // priority intelligence
    const li = (a, f) => a.length ? '<ul>' + a.map(f).join('') + '</ul>' : '<small class="hint">Nothing flagged in the loaded data.</small>';
    const crit = pr.filter(r => r.chg < 0 && r.prevClicks >= 50 && r.chg <= -0.2 * r.prevClicks).sort((a, c) => a.chg - c.chg).slice(0, 3);
    const opps3 = pri.rows.slice(0, 3);
    const risksT = O.declining.slice(0, 3);
    const convRisk = []; DMP.forEach((o, p) => { if (inScope(p, seg, '') && (o.oSess || 0) >= 100 && !(o.oClicks || 0)) convRisk.push({ p, t: `${fmtN(o.oSess)} organic sessions, 0 demo clicks` }); else if (inScope(p, seg, '') && (o.oClicks || 0) >= 5 && (o.oSubmit || 0) / o.oClicks < 0.2) convRisk.push({ p, t: `${o.oClicks} demo clicks, ${o.oSubmit} submissions` }); });
    const prio = `<div class="cc-g2"><div class="cc-p"><h3>Critical issues</h3>${li(crit, r => `<li><a href="${href({ seg, t: 'page', u: nPath(r.p) })}">${nm(r)}</a><small>${fmtN(r.prevClicks)} → ${fmtN(r.clicks)} clicks (${r.chg > 0 ? '+' : ''}${fmtN(r.chg)})</small></li>`)}</div><div class="cc-p"><h3>Biggest opportunities</h3>${li(opps3, r => `<li>${esc(r.sec || '-')}: ${esc(r.action)}<small>+${fmtN(r.gain)} est. clicks, ${fmtN(r.n)} keywords</small></li>`)}</div><div class="cc-p"><h3>Traffic risks</h3>${li(risksT, r => `<li>${esc(r.q)}<small>lost ${fmtN(-r.chg)} clicks, now position ${(+r.pos).toFixed(1)}</small></li>`)}</div><div class="cc-p"><h3>Conversion risks</h3>${li(convRisk.slice(0, 3), r => `<li><a href="${href({ seg, t: 'page', u: nPath(r.p), pt: 'conv' })}">${esc(r.p.replace('/employers', '') || '/employers')}</a><small>${esc(r.t)}</small></li>`)}${gh ? '' : '<small class="hint">' + esc(DEMO_STATE || 'Needs GA4') + '</small>'}</div></div>`;
    const five = pri.rows.slice(0, 5);
    const acts = `<div class="cc-p" style="margin-bottom:12px"><h3>Recommended actions</h3>${five.length ? `<table class="cc-t"><thead><tr><th>#</th><th>Section</th><th>Action</th><th>Evidence</th><th class="r">Est. clicks</th></tr></thead><tbody>${five.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.sec || '-')}</b></td><td>${esc(r.action)}</td><td>${esc(r.why || '')}${r.top ? '<small style="display:block;color:var(--muted)">e.g. ' + esc(r.top) + '</small>' : ''}</td><td class="r">+${fmtN(r.gain)}</td></tr>`).join('')}</tbody></table><small class="hint">${lk('All actions', { seg, t: 'priority' })}. Estimates are impressions x CTR gap, rough and overlapping.</small>` : empty('No ranked actions in the loaded data.')}</div>`;
    window.CW_NOTES = [...crit.map(r => ({ t: nm(r).replace(/&[a-z#0-9]+;/g, '') + ' lost ' + fmtN(-r.chg) + ' clicks', s: fmtN(r.prevClicks) + ' to ' + fmtN(r.clicks) + ' vs previous period', h: href({ seg, t: 'page', u: nPath(r.p) }) })), ...convRisk.slice(0, 3).map(r => ({ t: r.p.replace('/employers', '') + ': conversion risk', s: r.t, h: href({ seg, t: 'page', u: nPath(r.p), pt: 'conv' }) })), ...(DEMO_STATE && DEMO_STATE !== 'Loading GA4...' ? [{ t: 'GA4: ' + DEMO_STATE, s: 'Demo and lead numbers are not loaded', h: href({ seg: 'settings' }) }] : [])];
    const SRC = window.CW_SOURCE || {}, live = SRC.kind === 'api', fd = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), rng2 = SRC.start && SRC.end ? fd(SRC.start) + ' – ' + fd(SRC.end) : 'loaded dates';
    const pill = (l, sc2) => `<a class="hp ${curSc() === sc2 ? 'on' : ''}" href="${href({ seg: seg === 'all' || seg === 'b2b' || seg === 'b2e' ? sc2 : seg, sc: sc2 })}">${l}</a>`;
    const gerr = DEMO_STATE === 'GA4 error' ? (() => { const e = DEMO_ERR || '', why = /401|UNAUTHENTICATED|invalid.*(credential|token)|expired/i.test(e) ? 'Your Google sign-in has expired (it lasts about an hour). Reconnect in Settings.' : /403|PERMISSION|insufficient|forbidden|not have/i.test(e) ? 'This Google account has no access to the GA4 property, or the Analytics Data API is not enabled for it.' : /429|quota|exhaust/i.test(e) ? 'GA4 quota reached. Wait a few minutes and refresh.' : /dimension|metric|custom/i.test(e) ? 'A GA4 dimension or event is not registered. Check the event mapping in Demo Performance.' : 'Open Settings to reconnect or check the property id.'; return `<div class="ss-note" style="margin:0 0 12px"><b>GA4 error:</b> ${esc(e.slice(0, 220))}<br>${esc(why)} <a href="${href({ seg: 'settings' })}">Open Settings</a></div>`; })() : '';
    const hero = gerr + `<section class="cc-hero"><div><span class="hb">unstop.com/employers</span><h2>Your Employer Growth Intelligence</h2><p>Understand search demand, discover missed opportunities and grow qualified leads.</p></div><div class="hc"><span class="hp">${esc(rng2)}</span><span class="hp"><span class="dot" style="background:${live ? '#169B62' : '#E8A317'}"></span>${live ? 'Search Console live' : 'Sample data'}</span><span class="hp"><span class="dot" style="background:${gh ? '#169B62' : '#98A2B3'}"></span>${gh ? 'GA4 connected' : 'GA4: ' + esc(DEMO_STATE || 'not connected')}</span></div></section>`;
    // ── AI Growth Command Brief: built only from loaded findings; user states persist in localStorage ──
    const bfLs = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
    const bfSt = id => bfLs('un:bf:' + id, {});
    const bfSet = (id, o) => { try { localStorage.setItem('un:bf:' + id, JSON.stringify({ ...bfSt(id), ...o })); } catch (e) { } };
    const OWN = ['SEO Manager', 'Content Writer', 'Developer', 'Growth Lead'];
    const ownFor = a => /title|meta/i.test(a) ? 'SEO Manager' : /create|expand/i.test(a) ? 'Content Writer' : 'SEO Manager';
    const bfItems = [];
    pri.rows.slice(0, 8).forEach(r => { const bofu = nb.filter(q => q.sec === r.sec && q.stage === 'BOFU').length, ef = EFFORT[r.action] || 2, kw = (r.top || '').split(' | ')[0];
      bfItems.push({ id: 's:' + (r.sec || '') + '|' + r.action, kind: 'opp', mod: 'Search Intelligence', title: `${r.sec || '-'}: ${r.action}`, what: `${fmtN(r.n)} keyword${r.n === 1 ? '' : 's'} affected: ${r.why}.`, why: `Estimated +${fmtN(r.gain)} organic clicks per period${bofu ? `, ${bofu} buying-intent (BOFU) queries in this section` : ''}.`, ev: r.top ? 'Queries: ' + r.top : r.why, url: '', kw, owner: ownFor(r.action), ef, conf: r.n >= 3 ? 'High' : 'Medium', impact: r.gain, bofu, link: href({ seg, t: 'priority' }), row: r, score: r.gain * (1 + bofu * 0.15) / (1 + (ef - 1) * 0.3) }); });
    crit.forEach(r => bfItems.push({ id: 'p:' + nPath(r.p), kind: 'issue', mod: 'Search Intelligence', title: `Recover ${nm(r)}`, what: `Lost ${fmtN(-r.chg)} clicks (${fmtN(r.prevClicks)} to ${fmtN(r.clicks)}) vs the previous period.`, why: 'A page that earned 50+ clicks lost 20% or more of its organic traffic.', ev: `${fmtN(r.prevClicks)} to ${fmtN(r.clicks)} clicks, loaded Search Console data.`, url: pathOnly(r.p), kw: '', owner: 'SEO Manager', ef: 2, conf: 'High', impact: -r.chg, bofu: 0, link: href({ seg, t: 'page', u: nPath(r.p) }), score: -r.chg * 1.6 }));
    convRisk.slice(0, 3).forEach(r => bfItems.push({ id: 'c:' + nPath(r.p), kind: 'issue', mod: 'Lead & Conversion Intelligence', title: `Fix conversion on ${r.p.replace('/employers', '') || '/employers'}`, what: r.t + '.', why: 'Organic traffic is arriving but not turning into demo requests, which are the lead source.', ev: r.t + ' (GA4, organic).', url: r.p, kw: '', owner: 'Growth Lead', ef: 1, conf: 'High', impact: 60, bofu: 0, link: href({ seg, t: 'page', u: nPath(r.p), pt: 'conv' }), score: 90 }));
    const bfNow = Date.now(), bfOpen = () => bfItems.filter(i => { const st = bfSt(i.id); if (st.s === 'dismiss' || st.done) return false; if (st.s === 'snooze' && st.until > bfNow) return false; if (i.row && aget(i.row) === 'done') return false; return true; }).sort((a, c) => c.score - a.score);
    const bfDue = d => { const x = new Date(Date.now() + d * 864e5); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
    const SRCb = window.CW_SOURCE || {}, liveB = SRCb.kind === 'api', ageD = SRCb.end ? Math.floor((Date.now() - new Date(SRCb.end + 'T00:00:00Z')) / 864e5) : null;
    const dq = [['Search Console', liveB ? (ageD != null && ageD > 3 ? 'w' : 'ok') : 'w', liveB ? (ageD != null && ageD > 3 ? `Stale: data through ${SRCb.end} (${ageD} days ago)` : `Live, through ${SRCb.end}`) : 'Sample / file data, not live'],
      ['GA4', DEMO_STATE ? 'w' : (gh ? 'ok' : 'w'), DEMO_STATE ? DEMO_STATE : (gh ? 'Connected' : 'No data for this scope')],
      ['Lead sheet', LI && LI.ok ? ((Date.now() - new Date(LI.upd + 'T00:00:00Z')) / 864e5 > 30 ? 'w' : 'ok') : 'w', LI && LI.ok ? 'Snapshot updated ' + LI.upd + ', through ' + LI.thr : 'Not loaded'],
      ['CRM (qualified, pipeline, revenue)', 'n', 'Not connected'], ['AI visibility', 'n', 'Site-level snapshot only (Gen AI report); no daily or per-page tracking']];
    const bfFresh = dq.some(x => x[1] === 'w') ? (liveB ? 'Partly stale or missing' : 'Sample data') : 'Fresh';
    window.__bfBuild = () => {
      window.__bfP = window.__bfP || {}; const open = bfOpen(), opps = open.filter(i => i.kind === 'opp'), iss = open.filter(i => i.kind === 'issue'), nba = open[0], rest = open.slice(1, 7), segNow = curSc();
      const pr = (i, ix) => i.kind === 'issue' ? 'P1' : ix < 2 ? 'P1' : ix < 5 ? 'P2' : 'P3', dueD = p => p === 'P1' ? 2 : p === 'P2' ? 7 : 14;
      const own = i => bfSt(i.id).own || i.owner, task = i => !!bfSt(i.id).task || (i.row && aget(i.row) === 'doing');
      const btns = (i, big) => `<div class="bf-b"><button type="button" class="bf-opt" data-bf="opt" data-id="${esc(i.id)}">&#10022; Optimize with Claude</button><button type="button" class="bf-cp" data-bf="cp" data-id="${esc(i.id)}" title="Copy the full prompt for this opportunity. Works with any AI">Copy prompt (any AI)</button><a class="bf-btn p" href="${i.link}">${big ? 'Analyse' : 'Open evidence'}</a><details class="bf-more"><summary>More</summary><div class="bf-mr"><button type="button" data-bf="task" data-id="${esc(i.id)}"${task(i) ? ' disabled' : ''}>${task(i) ? 'Task created' : 'Create task'}</button><select data-bf="own" data-id="${esc(i.id)}" aria-label="Assign"><option value="">Assign: ${esc(own(i))}</option>${OWN.map(o => `<option>${o}</option>`).join('')}</select><button type="button" data-bf="done" data-id="${esc(i.id)}">Mark complete</button><button type="button" data-bf="snooze" data-id="${esc(i.id)}">Snooze 1d</button><button type="button" data-bf="dismiss" data-id="${esc(i.id)}">Dismiss</button></div></details></div>`;
      const row = (i, ix) => { const P = pr(i, ix + 1); (window.__bfP = window.__bfP || {})[i.id] = P; i.due = bfDue(dueD(P)); return `<div class="bf-r ${i.kind}"><div class="bf-h"><span class="bf-p ${P}">${P}</span><b>${esc(i.title)}</b><small>${esc(i.mod)}</small></div><dl><dt>What happened</dt><dd>${esc(i.what)}</dd><dt>Why it matters</dt><dd>${esc(i.why)}</dd><dt>Evidence</dt><dd>${esc(i.ev)}</dd>${i.url ? `<dt>Affected URL</dt><dd>${esc(i.url)}</dd>` : ''}${i.kw ? `<dt>Keyword</dt><dd>${esc(i.kw)}</dd>` : ''}<dt>Owner · due</dt><dd>${esc(own(i))} · ${bfDue(dueD(P))}</dd></dl>${btns(i, false)}</div>`; };
      if (nba) { window.__bfP[nba.id] = 'P1'; nba.due = bfDue(2); }
      const why = nba ? `Impact: ${fmtN(Math.round(nba.impact))} ${nba.kind === 'issue' && /^p:/.test(nba.id) ? 'clicks already lost' : 'est. clicks'}. ${nba.bofu ? 'Commercial intent: ' + nba.bofu + ' buying-intent queries. ' : ''}Evidence confidence: ${nba.conf}. Effort: ${EFF_L[nba.ef]}. ${nba.kind === 'issue' ? 'Severity: critical, traffic or demo requests are being lost now. ' : ''}${nba.ef === 3 ? 'Dependency: needs new content.' : 'No dependency found in the loaded data.'}` : '';
      const doneL = bfItems.filter(i => bfSt(i.id).done && Date.now() - bfSt(i.id).done < 2 * 864e5 || (i.row && aget(i.row) === 'done'));
      const demoW = (w) => { let c = 0; DMT.forEach(r => { if (inScope(r.p, seg, '') && r.w === w) c += r.c; }); return c; }, d0 = demoW(0), d1 = demoW(1);
      const chgT = pt ? `${tot.clicks >= pt.clicks ? '+' : ''}${fmtN(tot.clicks - pt.clicks)} clicks (${fmtN(pt.clicks)} to ${fmtN(tot.clicks)})` : 'No previous period loaded';
      const oc = [['Actions completed', doneL.length ? doneL.map(i => esc(i.title)).join('; ') : 'None recorded yet'], ['Issues resolved', doneL.filter(i => i.kind === 'issue').length ? doneL.filter(i => i.kind === 'issue').map(i => esc(i.title)).join('; ') : 'None recorded yet'], ['SEO performance', `${chgT}. Correlation only.`], ['Organic demo clicks', gh && (d0 || d1) ? `Latest week ${fmtN(d0)} vs ${fmtN(d1)} before. Correlation only.` : 'GA4 weekly demo data not available'], ['AI visibility', 'Not connected, no change can be shown'], ['Experiments', 'Not connected, no measured experiment results']];
      const dqH = dq.map(([n, k, t]) => `<span class="bf-q ${k}" title="${esc(t)}"><i></i>${esc(n)}: ${esc(t)}</span>`).join('');
      const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const segP = [['', 'Overall Employers'], ['b2b', 'B2B'], ['b2e', 'B2E']].map(([k, l]) => `<a class="${(segNow === 'all' ? '' : segNow) === k ? 'on' : ''}" href="${href({ seg: seg === 'all' || seg === 'b2b' || seg === 'b2e' ? (k || 'all') : seg, sc: k || 'all' })}">${l}</a>`).join('');
      return `<div class="bf-head"><div><h2>AI Growth Command Brief</h2><p>Your daily SEO, AI visibility and organic revenue intelligence.</p></div><div class="bf-meta"><div class="bf-seg">${segP}</div><span>${esc(today)}</span><span>${SRCb.end ? 'Data through ' + esc(SRCb.end) : 'Sample / file data'}</span><span class="bf-f ${bfFresh === 'Fresh' ? 'ok' : 'w'}">${esc(bfFresh)}</span></div></div>
<div class="bf-sum"><a class="bf-s o" href="${href({ seg, t: 'priority' })}"><b>${opps.length}</b><span>Priority opportunities</span></a>${iss.length ? `<a class="bf-s i" href="${iss[0].link}"><b>${iss.length}</b><span>Critical issues</span></a>` : '<div class="bf-s g"><b>&#10003;</b><span>No critical issues in the loaded data</span></div>'}</div>
${nba ? `<div class="bf-nba"><small>Your next best action</small><h3>${esc(nba.title)}</h3><p>${esc(nba.what)}</p><p class="bf-why"><b>Why first:</b> ${esc(why)}</p>${btns(nba, true)}<div class="bf-ax"><button type="button" disabled title="Needs an execution integration (CMS), not connected">Approve &amp; Execute (not connected)</button></div></div>` : '<div class="bf-nba"><small>Your next best action</small><h3>Nothing open</h3><p>No open findings in the loaded data. New findings appear after a data refresh.</p></div>'}
${rest.length ? `<h4 class="bf-t">Recommended focus</h4><div class="bf-list">${rest.map(row).join('')}</div>` : ''}
<h4 class="bf-t">Yesterday's outcome</h4><div class="bf-oc">${oc.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><p class="bf-n">Daily comparisons need live Search Console; until then this compares the selected period with the previous one. Changes shown are correlations, the app does not prove an action caused them.</p>
<h4 class="bf-t">Data quality</h4><div class="bf-dq">${dqH}</div>`;
    };
    if (!window.__bfWired) { window.__bfWired = 1;
      const rerender = () => { const el = document.getElementById('bf-root'); if (el && window.__bfBuild) el.innerHTML = window.__bfBuild(); };
      document.addEventListener('click', e => { const b = e.target.closest('button[data-bf]'); if (!b || !window.__bfItems) return; const id = b.dataset.id, it = window.__bfItems.find(x => x.id === id); if (!it) return; const k = b.dataset.bf;
        if (k === 'cp') { const c = window.__bfCtx(id); if (c && window.CW_OPT) { try { localStorage.setItem('un:optc:' + id, JSON.stringify(c)); } catch (z) { } window.CW_OPT.copyPromptFor(id, c); } return; }
        if (k === 'opt') { const c = window.__bfCtx(id); if (!c) return; try { localStorage.setItem('un:optc:' + id, JSON.stringify(c)); } catch (z) { } location.hash = '#sitesec?seg=optimize&oid=' + encodeURIComponent(id) + '&sc=' + curSc(); return; }
        if (k === 'dismiss') bfSetG(id, { s: 'dismiss' }); else if (k === 'snooze') bfSetG(id, { s: 'snooze', until: Date.now() + 864e5 }); else if (k === 'task') { bfSetG(id, { task: 1 }); if (it.row) aset(it.row, 'doing'); } else if (k === 'done') { bfSetG(id, { done: Date.now() }); if (it.row) aset(it.row, 'done'); }
        rerender(); });
      document.addEventListener('change', e => { const x = e.target.closest && e.target.closest('select[data-bf="own"]'); if (!x || !x.value) return; bfSetG(x.dataset.id, { own: x.value }); rerender(); });
    }
    window.__bfItems = bfItems; window.bfSetG = bfSet;
    window.__bfCtx = id => {
      const it = bfItems.find(x => x.id === id); if (!it) return null;
      const rowsQ = M.QA.filter(q => !q.brand), secQ = it.row ? rowsQ.filter(q => q.sec === it.row.sec).sort((a, c) => c.impr - a.impr) : [];
      const topQ = it.row && it.row.top ? it.row.top.split(' | ') : [];
      const rel = secQ.slice(0, 15).map(q => q.q);
      let page = it.url || '';
      if (!page) { const want = new Set(topQ.length ? topQ : rel.slice(0, 5)), acc = new Map(); M.qp.forEach(r => { if (want.has(r.q)) acc.set(r.p, (acc.get(r.p) || 0) + r.impr); }); const b = [...acc.entries()].sort((a, c) => c[1] - a[1])[0]; page = b ? b[0] : ''; }
      const pageNorm = page ? nPath(page) : '', full = page ? (/^https?:/i.test(page) ? page : 'https://unstop.com' + pathOnly(page)) : '';
      const pq = page ? M.qp.filter(r => nPath(r.p) === pageNorm).map(r => ({ q: r.q, clicks: r.clicks, impressions: r.impr, ctr: r.impr ? +(r.clicks / r.impr * 100).toFixed(2) : 0, position: +(+r.pos).toFixed(1) })).sort((a, c) => c.impressions - a.impressions) : [];
      const qset = new Set(pq.map(x => x.q)), overlap = new Map(); M.qp.forEach(r => { if (qset.has(r.q) && nPath(r.p) !== pageNorm) { const o = overlap.get(r.p) || []; o.push({ q: r.q, position: +(+r.pos).toFixed(1), impressions: r.impr }); overlap.set(r.p, o); } });
      const bucket = [['1-3', 0, 3], ['4-10', 3, 10], ['11-20', 10, 20], ['21-50', 20, 50], ['51+', 50, 1e9]].map(([l, a, c]) => [l, pq.filter(x => x.position > a && x.position <= c).length]);
      const prow = page ? pageRows(M).find(x => nPath(x.p) === pageNorm) : null, ga = page ? DMP.get(lpNorm(page)) : null, st = bfSt(id), P = window.__bfP && window.__bfP[id];
      const stage = rowsQ.find(q => q.q === (it.kw || topQ[0] || ''));
      const sg = page ? (segOf(pathOnly(page)) || '') : '';
      return { id, savedAt: Date.now(), opportunity: { title: it.title, priority: P || '', module: it.mod, whatHappened: it.what, whyItMatters: it.why, evidence: it.ev, primaryKeyword: it.kw || topQ[0] || (pq[0] && pq[0].q) || '', relatedKeywords: rel, affectedKeywordCount: it.row ? it.row.n : null, estimatedExtraClicksPerPeriod: it.row ? it.row.gain : null, searchIntentFunnel: stage ? stage.stage : (it.kw ? stageOf(it.kw) : ''), suggestedAction: it.row ? it.row.action : (/^p:/.test(id) ? 'Recover lost organic traffic' : 'Improve demo conversion'), owner: st.own || it.owner, due: it.due || '', segment: sg ? sg.toUpperCase() : (curSc() === 'all' ? 'Overall Employers' : curSc().toUpperCase()), section: it.row ? it.row.sec : (prow && prow.sec) || '' },
        page: { url: full, path: page ? pathOnly(page) : '' }, gsc: { dateRange: window.CW_SOURCE && window.CW_SOURCE.start ? window.CW_SOURCE.start + ' to ' + window.CW_SOURCE.end : 'sample / file data (not live)', live: !!(window.CW_SOURCE && window.CW_SOURCE.kind === 'api'), page: prow ? { clicks: prow.clicks, impressions: prow.impr, ctr: prow.impr ? +(prow.clicks / prow.impr * 100).toFixed(2) : 0, position: +(+prow.pos).toFixed(1), previousClicks: prow.prevClicks, clickChange: prow.chg } : null, queries: pq.slice(0, 60), rankingDistribution: bucket, deviceCountry: 'not collected' },
        related: { overlappingPages: [...overlap.entries()].map(([u, qs]) => ({ url: u, sharedQueries: qs.slice(0, 8), sharedCount: qs.length })).sort((a, c) => c.sharedCount - a.sharedCount).slice(0, 6), sectionPages: (() => { const m = new Map(); M.qp.forEach(r => { if (nPath(r.p) === pageNorm) return; const sc = sectionOf(pathOnly(r.p)); if (!it.row || sc !== it.row.sec) return; const o = m.get(r.p) || { url: /^https?:/i.test(r.p) ? r.p : 'https://unstop.com' + pathOnly(r.p), clicks: 0, impressions: 0, qs: [] }; o.clicks += r.clicks; o.impressions += r.impr; o.qs.push([r.q, r.impr]); m.set(r.p, o); }); return [...m.values()].sort((a, c) => c.impressions - a.impressions).slice(0, 6).map(o => ({ url: o.url, clicks: o.clicks, impressions: o.impressions, topQueries: o.qs.sort((a, c) => c[1] - a[1]).slice(0, 4).map(x => x[0]) })); })(), sectionQueries: secQ.slice(0, 15).map(q => ({ q: q.q, position: +(+q.pos).toFixed(1), impressions: q.impr })) },
        business: { audience: sg === 'b2b' ? 'B2B: employers buying hiring products' : sg === 'b2e' ? 'B2E: employers hiring early talent' : 'Employers', productOrService: it.row ? it.row.sec : (prow && prow.sec) || '', commercialIntentQueries: it.bofu, conversionAction: 'Demo request', ga4Organic: ga ? { sessions: ga.oSess, demoClicks: ga.oClicks, formSubmits: ga.oSubmit } : 'not available' } };
    };
    const gain5 = com.filter(r => (r.chg || 0) > 0).sort((a, c) => c.chg - a.chg)[0];
    const feedI = [
      ['Biggest opportunity this week', top[0] ? `${esc(top[0].sec || '-')}: ${esc(top[0].action)}` : 'No ranked action in loaded data.', top[0] ? `+${fmtN(top[0].gain)} est. clicks across ${fmtN(top[0].n)} keywords` : '', href({ seg, t: 'priority' }), '#7057D9'],
      ['Pages losing visibility', crit[0] ? `${nm(crit[0])} lost ${fmtN(-crit[0].chg)} clicks` : 'No page lost 20%+ of 50+ clicks.', crit[0] ? `${fmtN(crit[0].prevClicks)} to ${fmtN(crit[0].clicks)} vs previous period` : (pt ? '' : 'Needs a previous period'), crit[0] ? href({ seg, t: 'page', u: nPath(crit[0].p) }) : href({ seg, t: 'pages' }), '#DC4C4C'],
      ['Commercial queries gaining traction', gain5 ? esc(gain5.q) : 'No gaining buying-intent query in loaded data.', gain5 ? `+${fmtN(gain5.chg)} clicks, position ${gain5.pos.toFixed(1)}` : '', href({ seg, t: 'queries' }), '#169B62'],
      ['Traffic without leads', convRisk[0] ? esc(convRisk[0].p.replace('/employers', '') || '/employers') : (gh ? 'No page flagged.' : 'Needs GA4 demo data.'), convRisk[0] ? convRisk[0].t : '', convRisk[0] ? href({ seg, t: 'page', u: nPath(convRisk[0].p), pt: 'conv' }) : href({ seg, t: 'demo' }), '#E8A317'],
      ['New AI search opportunities', 'Site-level AEO / GEO data lives in the Gen AI report.', 'Per-page citations: not connected', href({ seg: 'genai' }), '#4787C7']];
    const feed = `<div class="gos-feed"><h3>Intelligence feed</h3>${feedI.map(([t, a, e, h, c]) => `<a class="gos-i" href="${h}" style="--c:${c}"><small>${t}</small><b>${a}</b>${e ? `<span>${e}</span>` : ''}<i>Evidence</i></a>`).join('')}</div>`;
    const secTop = [...secM.values()].sort((a, c) => c.clicks - a.clicks).slice(0, 8), secBars = secTop.length ? barsHtml(secTop.map(x => x.clicks), secTop.map(x => [String(x.sec || '-').slice(0, 11), '']), '#7057D9', fmtN) : '';
    const wk = h => /ss-note|class="empty|empty/.test(h) && secBars ? h.replace(/^/, '') + '<p class="hint" style="margin:10px 0 4px">Clicks by section, selected period (loaded data)</p>' + secBars : h;
    const tabsT = [['Organic clicks (GSC)', wk(clickBars)], ['Demo clicks (GA4)', demoBars], ['Leads (sheet)', leadBars]];
    const trend = `<div class="gos-trend"><div class="gos-tabs">${tabsT.map((t, i) => `<button type="button" class="${i ? '' : 'on'}" data-gt="${i}">${t[0]}</button>`).join('')}<small>last 8 weeks</small></div>${tabsT.map((t, i) => `<div class="gos-pane" data-gp="${i}"${i ? ' hidden' : ''}>${t[1]}</div>`).join('')}</div>`;
    if (!window.__gosT) { window.__gosT = 1; document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gt]'); if (!b) return; const w = b.closest('.gos-trend'); w.querySelectorAll('[data-gt]').forEach(x => x.classList.toggle('on', x === b)); w.querySelectorAll('[data-gp]').forEach(x => { x.hidden = x.dataset.gp !== b.dataset.gt; }); }); }
    if (!document.getElementById('gos-css')) { const st = document.createElement('style'); st.id = 'gos-css'; st.textContent = '.gos-row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr);gap:12px;margin-bottom:14px}.gos-trend,.gos-feed{background:#fff;border:1px solid #E7E8EE;border-radius:10px;padding:14px 16px;min-width:0}.gos-tabs{display:flex;gap:4px;align-items:center;margin-bottom:12px;flex-wrap:wrap}.gos-tabs button{border:0;background:none;font:600 12.5px Inter,system-ui,sans-serif;color:#6B7080;padding:6px 10px;border-radius:7px;cursor:pointer;transition:background .12s,color .12s}.gos-tabs button:hover{background:#F3F4F8}.gos-tabs button.on{background:#12141C;color:#fff}.gos-tabs small{margin-left:auto;color:#8A8FA3}.gos-feed h3{margin:0 0 6px;font-size:13px}.gos-i{display:block;padding:9px 0 9px 12px;border-top:1px solid #F0F1F5;border-left:3px solid var(--c);margin-left:0;text-decoration:none;color:inherit;position:relative;transition:background .12s}.gos-i:first-of-type{border-top:0}.gos-i:hover{background:#FAFAFC}.gos-i small{display:block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#8A8FA3;font-weight:600}.gos-i b{display:block;font-size:13.5px;font-weight:600;color:#171A24;margin-top:2px}.gos-i span{display:block;font-size:12px;color:#6B7080;margin-top:1px}.gos-i i{position:absolute;right:4px;top:10px;font-style:normal;font-size:11.5px;color:#7057D9;opacity:0;transition:opacity .12s}.gos-i:hover i{opacity:1}@media(max-width:1100px){.gos-row{grid-template-columns:1fr}}'; document.head.appendChild(st); }
    const onlyBrief = new URLSearchParams((location.hash.split('?')[1] || '')).get('t') === 'brief';
    if (onlyBrief) return { html: gerr + `<section class="bf" id="bf-root">${window.__bfBuild()}</section>`, ids: [] };
    const ccTop = gerr + stripFn() + `<div class="gos-row">${trend}${feed}</div>` + '<div class="cc-h">Business performance</div>' + bizRow + '<div class="cc-h">Priority intelligence</div>' + prio + acts + '<div class="cc-h">Detail</div>';
    const html = ccTop +
      acc(false, 'target', 'indigo', 'Executive summary', 'Generated from the loaded data; each answer links to its evidence.', '5 answers', summary) +
      acc(false, 'target', 'green', 'B2B vs B2E', 'Same definitions for both segments.', '2 segments', cmpT) +
      acc(false, 'target', 'orange', 'Top 10 opportunities and actions', 'Ranked by estimated extra clicks.', Math.min(10, pri.rows.length) + ' items', pri.rows.length ? topOpp : empty('No ranked actions in the loaded data.')) +
      acc(false, 'target', 'green', 'Top lead-generating pages', 'Where organic leads were recorded, from your lead sheet (B2E and B2B tabs).', topLead.length + ' pages', leadT) +
      acc(false, 'target', 'indigo', 'Top commercial queries', 'Non-branded queries with buying intent (BOFU), by impressions.', com.length + ' queries', com.length ? tbl('cc1', colsQ, com, 'impr') : empty('No commercial queries in the loaded data.'));
    return { html, ids: com.length ? ['cc1'] : [] };
  }

  // ── Page Intelligence profile ──
  const PP_TABS = [['overview', 'Overview'], ['queries', 'Queries'], ['questions', 'Questions'], ['traffic', 'Traffic'], ['conv', 'Conversions'], ['aeo', 'AEO'], ['content', 'Content'], ['actions', 'Actions']];
  const PP_OLD = { funnel: 'conv', leads: 'conv', trend: 'traffic', intent: 'content', rankings: 'content', recs: 'actions', exp: 'actions', comp: 'actions', tech: 'actions', hist: 'actions', more: 'actions' };
  const PP_SOON = { aeo: ['AEO & GEO', 'Per-page AI-search citations and mentions. The Gen AI / AEO report has site-level data; per-page data needs a citation source (for example a Semrush or Profound export).'], tech: ['Technical SEO', 'Indexing, canonicals, schema, speed and crawl status for this URL. Needs a crawl / URL Inspection source that is not connected to this dashboard.'], comp: ['Competitors', 'Which competitors rank for this page\'s queries and how their pages compare. Needs a rank / competitor data source (for example Semrush).'], exp: ['Experiments', 'Title, meta and content tests with before/after results for this URL. The experiment log is not built yet, so nothing is shown instead of made-up results.'], hist: ['Change history', 'Edits made to this page (title, meta, content, links) lined up against traffic. Needs a change log or CMS feed that is not connected yet.'] };
  function pageProfile(A, D, seg, P) {
    const u = P.get('u') || '', pt = PP_OLD[P.get('pt')] || P.get('pt') || 'overview', M = model(A, D, 'all', '');
    const row = pageRows(M).find(r => nPath(r.p) === u);
    const back = `<p style="margin:0 0 6px"><a href="${href({ seg, t: 'pages' })}">← All landing pages</a></p>`;
    if (!row) return { html: back + empty('This page is not in the loaded Search Console data for the selected dates: ' + esc(u)), mount() { } };
    const tabs = `<div class="ss-tabs">${PP_TABS.map(([k, l]) => `<a class="${pt === k ? 'on' : ''}" href="${href({ seg, t: 'page', u, pt: k })}">${l}</a>`).join('')}</div>`;
    const src0 = window.CW_SOURCE, rng = src0 && src0.start && src0.end ? src0.start + ' to ' + src0.end : 'loaded dates', fullUrl = /^https?:/i.test(row.p) ? row.p : 'https://unstop.com' + pathOnly(row.p);
    const chip = t => `<span class="ss-chip">${t}</span>`;
    const head = `<h2 style="margin:6px 0">${esc(pathOnly(row.p))} <small style="font-weight:500">${esc(String(segOf(pathOnly(row.p)) || '').toUpperCase())} · ${esc(row.sec || '')}</small></h2><div class="ss-chips"><a href="${esc(fullUrl)}" target="_blank" rel="noopener nofollow">${esc(fullUrl)} ↗</a>${chip('Dates: ' + esc(rng))}${chip('Traffic: ' + (curB() === 'nb' ? 'Non-branded' : curB() === 'br' ? 'Branded' : 'Overall'))}${chip('Scope: ' + (curSc() === 'all' ? 'Employers' : curSc().toUpperCase()))}</div>`;
    if (!document.getElementById('pp-css')) { const st = document.createElement('style'); st.id = 'pp-css'; st.textContent = '.ss-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px;font-size:12px}.ss-chips a{color:var(--muted);text-decoration:none;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ss-chip{padding:2px 8px;border:1px solid var(--line);border-radius:999px;color:var(--muted)}.ss-tabs{flex-wrap:wrap}'; document.head.appendChild(st); }
    const mount = async () => {
      const box = document.getElementById('ss-pp'); if (!box) return;
      const src = window.CW_SOURCE; let rows = null, live = false;
      if (src && src.pageQueries && src.start && src.end) { try { rows = await src.pageQueries(row.p, src.start, src.end); live = true; } catch (e) { rows = null; } }
      if (!rows) rows = M.qp.filter(r => r.p === row.p).map(r => ({ q: r.q, clicks: r.clicks, impr: r.impr, pos: r.pos }));
      rows = rows.map(r => ({ ...r, ctr: r.impr ? r.clicks / r.impr * 100 : 0, brand: M.A.isBrand ? M.A.isBrand(r.q) : false, stage: stageOf(r.q), isQ: Q_RX.test(r.q) })).sort((x, y) => y.impr - x.impr);
      const nbq = rows.filter(r => !r.brand), qt = (L, n) => `<div class="tw"><table class="un-mini"><thead><tr><th>Query</th><th class="r">Clicks</th><th class="r">Impressions</th><th class="r">CTR</th><th class="r">Position</th><th>Funnel</th></tr></thead><tbody>${L.slice(0, n || 300).map(r => `<tr><td style="white-space:normal;min-width:240px">${esc(r.q)}</td><td class="r">${fmtN(r.clicks)}</td><td class="r">${fmtN(r.impr)}</td><td class="r">${r.ctr.toFixed(1)}%</td><td class="r">${(+r.pos).toFixed(1)}</td><td>${r.stage}</td></tr>`).join('')}</tbody></table></div>`;
      const note = `<p class="meta">${nbq.length} non-branded queries${live ? ' from Search Console for the selected dates (up to 500 by impressions)' : ' from the loaded data'}; ${rows.length - nbq.length} branded left out.</p>`;
      const ga = DMP.get(lpNorm(row.p));
      const one = async k => { let h = '';
      if (k === 'overview') {
        const prim = nbq.slice().sort((a, c) => c.clicks - a.clicks || c.impr - a.impr)[0];
        h = `<div class="ss-kpi">${[['Clicks', fmtN(row.clicks)], ['Previous clicks', row.prevClicks == null ? '-' : fmtN(row.prevClicks)], ['Impressions', fmtN(row.impr)], ['CTR', (row.ctr != null ? (+row.ctr).toFixed(1) : (row.impr ? row.clicks / row.impr * 100 : 0).toFixed(1)) + '%'], ['Position', (+row.pos).toFixed(1)], ['GA4 organic sessions', ga ? fmtN(ga.oSess) : '-'], ['Demo clicks', ga ? fmtN(ga.oClicks) : '-'], ['Form submissions', ga ? fmtN(ga.oSubmit) : '-']].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>${note}<p><b>Primary keyword (by clicks):</b> ${prim ? esc(prim.q) + ' (position ' + (+prim.pos).toFixed(1) + ', ' + fmtN(prim.clicks) + ' clicks)' : 'none in the loaded data'}</p><h3>Top queries</h3>${qt(nbq, 15)}${ga ? '' : '<p class="hint">GA4 and demo numbers appear after opening Conversion &amp; Lead Intelligence &gt; Demo intelligence once in this session.</p>'}`;
      } else if (k === 'queries') h = note + qt(nbq);
      else if (k === 'questions') { const q = nbq.filter(r => r.isQ); h = note + (q.length ? qt(q) : empty('No question-style queries for this page in the loaded data.')); }
      else if (k === 'intent') { const m = {}; nbq.forEach(r => { const o = m[r.stage] = m[r.stage] || { n: 0, impr: 0, clicks: 0 }; o.n++; o.impr += r.impr; o.clicks += r.clicks; }); h = note + `<div class="tw"><table class="un-mini"><thead><tr><th>Funnel stage (from query wording)</th><th class="r">Queries</th><th class="r">Impressions</th><th class="r">Clicks</th></tr></thead><tbody>${Object.entries(m).map(([k, o]) => `<tr><td><b>${esc(k)}</b></td><td class="r">${fmtN(o.n)}</td><td class="r">${fmtN(o.impr)}</td><td class="r">${fmtN(o.clicks)}</td></tr>`).join('')}</tbody></table></div><p class="hint">Intent is inferred from the words in each query (TOFU / MOFU / BOFU), not from Google.</p>`; }
      else if (k === 'rankings') { const bk = [['1-3', 1, 3], ['4-10', 3, 10], ['11-20', 10, 20], ['21-50', 20, 50], ['51-100', 50, 100]]; h = note + `<div class="ss-kpi">${bk.map(([l, a, c]) => `<div><span>Position ${l}</span><b>${fmtN(nbq.filter(r => r.pos > a - (a === 1 ? 1 : 0) && r.pos <= c).length)}</b></div>`).join('')}</div><h3>Close to page one (positions 4-20)</h3>${qt(nbq.filter(r => r.pos > 3 && r.pos <= 20), 50)}`; }
      else if (k === 'trend') { const t = await pageTrend(row.p, M.A).catch(() => ''); h = t || empty('Weekly trend needs live Search Console.'); }
      else if (k === 'funnel') { h = ga ? `<div class="ss-kpi"><div><span>GA4 organic sessions</span><b>${fmtN(ga.oSess)}</b></div><div><span>Demo clicks</span><b>${fmtN(ga.oClicks)}</b><small>${ga.oSess ? (ga.oSClicks / ga.oSess * 100).toFixed(2) + '% of sessions' : ''}</small></div><div><span>Form submissions</span><b>${fmtN(ga.oSubmit)}</b><small>${ga.oClicks ? (ga.oSubmit / ga.oClicks * 100).toFixed(0) + '% of clicks' : ''}</small></div><div><span>Bookings</span><b>${fmtN(ga.oBooking)}</b></div><div><span>Leads (sheet snapshot)</span><b>${LI && LI.ok && LI.m.get(nPath(row.p)) ? fmtN(LI.m.get(nPath(row.p)).t) : '-'}</b></div><div><span>MQL, SQL</span><b>not connected</b></div></div><p class="hint">Where users drop off: compare each step with the one before. A demo click is not a booking.</p>` : empty('Open Conversion & Lead Intelligence > Demo intelligence once so GA4 is loaded, then come back.'); }
      else if (k === 'leads') {
        const o = LI && LI.ok ? LI.m.get(nPath(row.p)) : null;
        if (!LI || !LI.ok) h = '<p>Loading the lead sheet snapshot...</p>';
        else if (!o) h = empty('No leads are recorded against this page in the lead sheet snapshot (updated ' + LI.upd + ', through ' + LI.thr + ').');
        else { const n = o.w.length, end = new Date((o.through || LI.thr) + 'T00:00:00Z'), ls = o.w.map((_, i) => { const e = new Date(end - (n - 1 - i) * 7 * 864e5), b = new Date(e - 6 * 864e5); return [i === n - 1 ? 'Latest' : 'W' + (i + 1), b.toISOString().slice(5, 10) + '→' + e.toISOString().slice(5, 10)]; }), sh = P.get('n') === 'all' ? 0 : Math.max(0, n - 6);
          h = `<div class="ss-kpi">${[['Leads (all time)', fmtN(o.t)], ['Last 28 days', fmtN(o.l28) + (o.p28 ? dl(o.l28, o.p28, 'n') : '')], ['Official email', fmtN(o.off) + ' (' + (o.t ? Math.round(o.off / o.t * 100) : 0) + '%)'], ['Campus email', fmtN(o.camp)], ['Other / personal', fmtN(o.non)], ['Qualified, MQL, SQL', 'not connected']].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><h3>Leads per week</h3>${barsHtml(o.w.slice(sh), ls.slice(sh), '#8B5CF6', fmtN)}<p class="hint">Lead type is the email type recorded on the lead row. The sheet has no qualified / MQL / SQL stage, so lead quality here means official vs campus vs personal email. Snapshot updated ${esc(LI.upd)}, through ${esc(LI.thr)}.</p>`; }
      }
      else if (k === 'recs') {
        const R = [], ex = p => M.exp(p) || 0;
        nbq.filter(r => r.pos > 3 && r.pos <= 10 && r.impr >= 30).slice(0, 5).forEach(r => R.push(['Push to top 3', `"${r.q}" is at position ${(+r.pos).toFixed(1)} with ${fmtN(r.impr)} impressions`, 'Strengthen the section that answers it, add internal links with that anchor.']));
        nbq.filter(r => r.pos > 10 && r.pos <= 20 && r.impr >= 30).slice(0, 3).forEach(r => R.push(['Move to page 1', `"${r.q}" is at position ${(+r.pos).toFixed(1)}`, 'Add or expand a section for this query.']));
        nbq.filter(r => r.pos <= 10 && r.impr >= 100 && r.ctr < Math.max(0.5, ex(r.pos) * 0.6)).slice(0, 3).forEach(r => R.push(['Fix title / meta', `"${r.q}": CTR ${r.ctr.toFixed(1)}% at position ${(+r.pos).toFixed(1)} (normal about ${ex(r.pos).toFixed(1)}%)`, 'Rewrite the title and description around this query.']));
        nbq.filter(r => r.isQ && r.pos > 5).slice(0, 3).forEach(r => R.push(['Add FAQ', `Question "${r.q}" ranks at ${(+r.pos).toFixed(1)}`, 'Add a short direct answer under a matching heading and FAQ schema.']));
        if (ga && ga.oSess >= 100 && !ga.oClicks) R.push(['Add a demo CTA', `${fmtN(ga.oSess)} organic sessions and zero demo clicks`, 'Add a visible demo CTA near the top and after the first section.']);
        if (ga && ga.oClicks >= 5 && ga.oSubmit / ga.oClicks < 0.2) R.push(['Fix the demo form', `${ga.oClicks} demo clicks but ${ga.oSubmit} submissions`, 'Shorten the form, check mobile and form errors.']);
        h = R.length ? `<div class="tw"><table class="un-mini"><thead><tr><th>Action</th><th>Evidence</th><th>What to do</th></tr></thead><tbody>${R.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>` : empty('No rule-based recommendations for this page in the loaded data.');
      } else { const so = PP_SOON[k] || ['This tab', 'Not available.']; h = `<div class="panel"><div class="panel-b"><h3>${esc(so[0])}: not connected</h3><p>${esc(so[1])}</p></div></div>`; }
      return h; };
      const GR = { overview: ['overview'], queries: ['queries'], questions: ['questions'], traffic: ['trend'], conv: ['funnel', 'leads'], aeo: ['aeo'], content: ['intent', 'rankings'], tech: ['tech', 'comp'], actions: ['recs'] }, KT = { funnel: 'Demo funnel', leads: 'Lead quality', intent: 'Search intent', rankings: 'Keyword ranking opportunities', tech: 'Technical SEO', comp: 'Competitor gaps', recs: 'Recommendations', exp: 'Experiments' };
      const ks = GR[pt] || [pt]; box.innerHTML = '<p>Loading page data...</p>'; let out = '';
      for (const k of ks) out += (ks.length > 1 ? `<h3 style="margin:14px 0 6px">${esc(KT[k] || k)}</h3>` : '') + await one(k);
      box.innerHTML = out;
      const pb = document.getElementById('ss-pb');
      if (pb) {
        const prim = nbq.slice().sort((a, c) => c.clicks - a.clicks || c.impr - a.impr)[0], B = [];
        nbq.filter(r => r.pos > 3 && r.pos <= 10 && r.impr >= 30).slice(0, 2).forEach(r => B.push(['Push to top 3', `"${r.q}" at position ${(+r.pos).toFixed(1)}`]));
        nbq.filter(r => r.pos > 10 && r.pos <= 20 && r.impr >= 30).slice(0, 1).forEach(r => B.push(['Move to page 1', `"${r.q}" at position ${(+r.pos).toFixed(1)}`]));
        if (ga && ga.oSess >= 100 && !ga.oClicks) B.push(['Add a demo CTA', `${fmtN(ga.oSess)} sessions, 0 demo clicks`]);
        const lo = LI && LI.ok ? LI.m.get(nPath(row.p)) : null, chg = row.prevClicks != null ? row.clicks - row.prevClicks : null;
        const fact = (l, v) => `<div class="pb-f"><span>${l}</span><b>${v}</b></div>`;
        pb.innerHTML = `<h4>Page brief</h4>${fact('Primary keyword', prim ? esc(prim.q) : '-')}${fact('Clicks vs previous', chg == null ? 'n/a' : (chg > 0 ? '+' : '') + fmtN(chg))}${fact('Demo clicks', ga ? fmtN(ga.oClicks) : 'GA4 not loaded')}${fact('Leads (all time)', lo ? fmtN(lo.t) : (LI && LI.ok ? 'none recorded' : '...'))}<h4>Do next</h4>${B.length ? B.map(x => `<div class="pb-a"><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join('') : '<small>No rule-based action for this page.</small>'}<a class="pb-l" href="${href({ seg, t: 'page', u, pt: 'actions' })}">All actions</a>`;
      }
    };
    return { html: back + head + tabs + '<div class="pw"><div id="ss-pp"><p>Loading page data...</p></div><aside id="ss-pb" class="pb"></aside></div>', mount };
  }


  // fill the GA4 demo totals (DMP) by itself, so Command Center, Landing pages and Page profiles show demo numbers without opening Demo intelligence first
  var DMPst = null, DEMO_STATE = '', DEMO_ERR = '';
  function demoAuto(A, D) {
    try {
      const c = demoCtx(A, D); DEMO_STATE = ''; DEMO_ERR = '';
      if (!c.GA || !c.GA.token()) { DEMO_STATE = 'Connect GA4'; return; }
      let qb = 0; try { qb = +localStorage.getItem('un:ga-quota') || 0; } catch (z) { }
      if (qb > Date.now()) { DEMO_STATE = 'GA4 error'; DEMO_ERR = 'GA4 hourly quota is used up, so auto-load is paused until ' + new Date(qb).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' to avoid burning more quota. Use Refresh GA4 data on Demo Performance to retry earlier.'; return; }
      if (!c.pid) { DEMO_STATE = 'Set GA4 property'; return; }
      const map = mapLoad(c.pid); if (!(map.click.length || map.submit.length || map.booking.length || map.contact.length)) { DEMO_STATE = 'Map demo events'; return; }
      const st = demoLoad(c, map, true);
      if (st.status === 'loading') { DEMO_STATE = 'Loading GA4...'; return; }
      if (st.status === 'error') { DEMO_STATE = 'GA4 error'; DEMO_ERR = st.err || ''; return; }
      if (DMPst !== st) { demoReport(A, D, 'all', c, map, st, '', () => { }); DMPst = st; }
    } catch (e) { DEMO_STATE = 'GA4 error'; }
  }


  // ── Lead intelligence: lead sheet snapshots (B2E + B2B tabs) joined to landing pages ──
  var LI = null;
  function leadIdx(seg) {
    const files = []; if (seg !== 'b2b') files.push('leads-data.json'); if (seg !== 'b2e') files.push('leads-b2b-data.json');
    const m = new Map(), tot = { t: 0, off: 0, camp: 0, non: 0, l28: 0, p28: 0 }; let ok = true, upd = '', thr = '';
    files.forEach(f => {
      const d = ldLoad(f); if (!d) { ok = false; return; }
      upd = !upd || d.updated < upd ? d.updated : upd; thr = !thr || d.through < thr ? d.through : thr;
      ['t', 'off', 'camp', 'non'].forEach(k => { tot[k] += (d.total && d.total[k]) || 0; });
      const aw = d.allW || [], l4 = aw.slice(-4).reduce((a, b) => a + b, 0), p4 = aw.slice(-8, -4).reduce((a, b) => a + b, 0); tot.l28 += l4; tot.p28 += p4; (tot.parts = tot.parts || []).push({ k: f.indexOf('b2b') >= 0 ? 'B2B' : 'B2E', l: l4, p: p4 });
      d.pages.forEach(r => { if (!r.p || r.p.charAt(0) !== '/') return; const k = nPath(r.p), o = m.get(k) || { t: 0, off: 0, camp: 0, non: 0, l28: 0, p28: 0, w: [], through: d.through }; ['t', 'off', 'camp', 'non'].forEach(x => { o[x] += r[x] || 0; }); const w = r.w || []; o.l28 += w.slice(-4).reduce((a, b) => a + b, 0); o.p28 += w.slice(-8, -4).reduce((a, b) => a + b, 0); w.forEach((v, i) => { o.w[i] = (o.w[i] || 0) + v; }); m.set(k, o); });
    });
    return { ok, m, tot, upd, thr };
  }
  function leadCol(k, l) { return { k: 'ld_' + k, l, r: 1, f: r => { if (!LI || !LI.ok) return '-'; const o = LI.m.get(nPath(r.p || r.path)); return o ? fmtN(o[k]) : '0'; }, csv: r => { if (!LI || !LI.ok) return ''; const o = LI.m.get(nPath(r.p || r.path)); return o ? o[k] : 0; } }; }

  const bsw = () => `<div class="ss-tabs" style="margin:0 0 8px"><span style="align-self:center;font-size:13px;opacity:.7;margin-right:4px">Traffic:</span>${[['nb', 'Non-branded'], ['all', 'Overall'], ['br', 'Branded']].map(([k, l]) => `<a class="${curB() === k ? 'on' : ''}" style="${curB() === k ? 'font-weight:800' : 'font-weight:500'}" href="${href(Object.assign({}, Object.fromEntries(fp()), { b: k }))}">${l}</a>`).join('')}</div>`;

  // ── grouped sidebar ──

  function buildScope() {
    const box = document.getElementById('ss-scope'); if (!box) return;
    if (!document.getElementById('ss-scope-css')) { const st = document.createElement('style'); st.id = 'ss-scope-css'; st.textContent = '#ss-scope{display:inline-flex;gap:2px;padding:3px;border:1px solid #d5dbe3;border-radius:999px;background:#fff;margin-right:6px}#ss-scope button{border:0;background:none;padding:6px 14px;border-radius:999px;font-size:14px;font-weight:500;cursor:pointer;color:inherit}#ss-scope button.on{background:#1fa059;color:#fff;font-weight:800}'; document.head.appendChild(st); }
    if (!document.getElementById('ss-dark-css')) { const st = document.createElement('style'); st.id = 'ss-dark-css'; st.textContent = ':root[data-theme="dark"] #ss-scope{background:#171D29;border-color:#293244}:root[data-theme="dark"] #ss-scope button{color:#C3CAD8}:root[data-theme="dark"] #ss-scope button.on{background:#8B5CF6;color:#fff}'; document.head.appendChild(st); }
    const sc = curSc();
    box.innerHTML = [['all', 'Employers'], ['b2b', 'B2B'], ['b2e', 'B2E']].map(([k, l]) => `<button type="button" data-sc="${k}" class="${sc === k ? 'on' : ''}" title="Whole dashboard follows this scope">${l}</button>`).join('');
    box.onclick = e => { const b = e.target.closest('[data-sc]'); if (!b) return; const v = b.dataset.sc; try { localStorage.setItem('un:scope', v); } catch (x) { } const P = fp(); P.set('sc', v); P.delete('s'); if (['all', 'b2b', 'b2e'].includes(P.get('seg'))) P.set('seg', v); const nh = '#sitesec?' + P.toString(); if (location.hash === nh) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = nh; };
  }

  function buildNav() {
    const box = document.getElementById('ss-nav'); if (!box) return;
    if (!document.getElementById('ss-nav-css')) { const st = document.createElement('style'); st.id = 'ss-nav-css'; st.textContent = '#ss-nav .ss-i{display:inline-flex;vertical-align:-3px;margin-right:9px;opacity:.8}#ss-nav .ss-i svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#ss-nav a.ss-n{display:flex!important;align-items:center}#ss-nav a.ss-n.ss-k{padding-left:42px;font-size:12.5px}#ss-nav .ss-i{flex:none}#app.nav-collapsed #nav nav a:not(.ss-n) span{display:none}#app.nav-collapsed #nav nav a:not(.ss-n){justify-content:center}#app.nav-collapsed{grid-template-columns:60px 1fr!important}#app.nav-collapsed #ss-nav .ss-t,#app.nav-collapsed .brand-t,#app.nav-collapsed #ss-nav .ss-kids{display:none}#app.nav-collapsed #ss-nav a.ss-n{padding:9px 0;text-align:center}#app.nav-collapsed #ss-nav .ss-i{margin:0}#app.nav-collapsed #ss-nav .ss-h{margin:8px 0;border-top:1px solid #293244;height:0;overflow:hidden}#ss-nav .ss-h{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.55;margin:14px 12px 4px}#ss-nav a.ss-n{display:block;padding:7px 12px 7px 22px;margin:1px 0;border-radius:8px;font-size:14px;font-weight:500;color:inherit;text-decoration:none;background:none;border:0}#ss-nav a.ss-n:hover{background:#4f46e514}#ss-nav a.ss-n.on{background:#4f46e51f;color:#4338ca;font-weight:800}'; document.head.appendChild(st); }
    const P = fp(), sc = curSc(), seg0 = P.get('seg') || 'all', seg = ['all', 'b2b', 'b2e'].includes(seg0) ? sc : seg0, t = P.get('t') || '', hasS = !!P.get('s');
    const SEGT = [['', 'Sections'], ['priority', 'What to do first'], ['queries', 'Search queries'], ['questions', 'Questions & FAQs'], ['rankings', 'Keyword rankings'], ['pages', 'Landing pages'], ['opps', 'SEO opportunities'], ['demo', 'Demo intelligence']];
    const lk = (label, o, on) => `<a class="ss-n ${on ? 'on' : ''}" data-view="sitesec" href="${href(o)}">${label}</a>`;
    const grp = (title, sg) => `<div class="ss-h">${title}</div>` + SEGT.map(([k, l]) => lk(l, { seg: sg, t: k }, seg === sg && !hasS && (t === k || (k === '' && (t === '' || t === 'overview'))))).join('');
    const open = k => { try { return localStorage.getItem('un:nav-' + k) !== '0'; } catch (e) { return true; } };
    const sect = (k, title, inner) => `<div class="ss-h ss-tg" data-k="${k}" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center"><span>${title}</span><span style="font-size:13px">${open(k) ? '▾' : '▸'}</span></div>${open(k) ? inner : ''}`;
    const on0 = (k, o) => seg === o.seg && !hasS && (o.seg === sc ? (t === k || (k === '' && (t === '' || t === 'overview'))) : true);
    const IC = { home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3', page: 'M6 3h9l4 4v14H6zM14 3v5h5', q: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', rank: 'M4 20V10M10 20V4M16 20v-7M22 20H2', ai: 'M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z', conv: 'M3 4h18l-7 8.5V19l-4 2v-8.5z', comp: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM22 21v-2a4 4 0 0 0-3-3.9', act: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9', exp: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', rep: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5', tech: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z', doc: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' };
    const ic = k => `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="${IC[k] || IC.home}"/></svg>`;
    const it = (i, label, o, on, kids) => `<a class="ss-n ${on ? 'on' : ''}" data-view="sitesec" title="${esc(label)}" href="${href(o)}"><span class="ss-i">${ic(i)}</span><span class="ss-t">${label}</span></a>` + (kids ? `<div class="ss-kids">${kids}</div>` : '');
    const kid = (label, o, on) => `<a class="ss-n ss-k ${on ? 'on' : ''}" data-view="sitesec" href="${href(o)}"><span class="ss-t">${label}</span></a>`;
    const soon = m => ({ seg: 'soon', m });
    const sn = m => seg === 'soon' && P.get('m') === m;
    const convOn = t === 'demo' && seg === sc || ['leads', 'leadsb2b', 'jobfunnel'].includes(seg);
    const grp2 = (n, inner) => `<div class="ss-h"><span class="ss-t">${n}</span></div>` + inner;
    const av = new URLSearchParams((location.hash.split('?')[1] || '')).get('av') || '';
    const plain = seg === sc && !hasS, tcfg = seg === 'settings' && t === 'config';
    const IL = { dash: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>', help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>', bars: '<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>', spark: '<path d="M9.9 15.5A2 2 0 0 0 8.5 14.1l-6.1-1.6a.5.5 0 0 1 0-1L8.5 9.9A2 2 0 0 0 9.9 8.5l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1l-6.1 1.6a2 2 0 0 0-1.4 1.4l-1.6 6.1a.5.5 0 0 1-1 0z"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>', target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>', list: '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>', flask: '<path d="M10 2v7.5a2 2 0 0 1-.2.9L4.7 20.5a1 1 0 0 0 .9 1.5h12.8a1 1 0 0 0 .9-1.5l-5.1-10.1a2 2 0 0 1-.2-.9V2M8.5 2h7M7 16h10"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M17 14h-6M13 18H7"/>', plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>', sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>' };
    const lic = k => `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IL[k]}</svg>`;
    const lit = (k, label, o, on, kids) => `<a class="ss-n ${on ? 'on' : ''}" data-view="sitesec" title="${esc(label)}" href="${href(o)}"><span class="ss-i">${lic(k)}</span><span class="ss-t">${label}</span></a>` + (on && kids ? `<div class="ss-kids">${kids}</div>` : '');
    const isLead = seg === 'leads' || seg === 'leadsb2b', isConv = (t === 'demo' && seg === sc) || seg === 'jobfunnel';
    const G = [
      ['overview', 'Overview', [
        lit('dash', 'Dashboard', { seg: sc, t: '' }, plain && (t === '' || t === 'overview') || hasS),
        lit('target', 'Daily Growth Brief', { seg: sc, t: 'brief' }, plain && t === 'brief'),
        lit('bell', 'Notifications', soon('Notifications'), sn('Notifications'))]],
      ['discover', 'Search', [
        lit('search', 'Search Performance', { seg: sc, t: 'queries' }, plain && t === 'queries'),
        lit('bars', 'Keyword Opportunities', { seg: sc, t: 'rankings' }, plain && (t === 'rankings' || t === 'opps'), kid('Rankings', { seg: sc, t: 'rankings' }, plain && t === 'rankings') + kid('SEO opportunities', { seg: sc, t: 'opps' }, plain && t === 'opps')),
        lit('file', 'Page Intelligence', { seg: sc, t: 'pages' }, plain && (t === 'pages' || t === 'page')),
        lit('help', 'Intent & Questions', { seg: sc, t: 'questions' }, plain && t === 'questions'),
        lit('spark', 'AEO & GEO', { seg: 'genai' }, seg === 'genai'),
        lit('target', 'Competitors', soon('Competitors'), sn('Competitors'))]],
      ['conv', 'Conversion', [
        lit('filter', 'Organic Conversion', { seg: sc, t: 'demo' }, isConv, kid('Demo Performance', { seg: sc, t: 'demo' }, t === 'demo' && seg === sc) + kid('Job board funnel', { seg: 'jobfunnel' }, seg === 'jobfunnel')),
        lit('filter', 'Inbound Lead Quality', soon('Inbound Lead Quality'), sn('Inbound Lead Quality')),
        lit('users', 'Lead Intelligence', { seg: sc === 'b2b' ? 'leadsb2b' : 'leads' }, isLead, kid('B2E leads', { seg: 'leads' }, seg === 'leads') + kid('B2B leads', { seg: 'leadsb2b' }, seg === 'leadsb2b'))]],
      ['exec', 'Growth', [
        lit('target', 'Growth Decisions', { seg: sc, t: 'priority' }, plain && t === 'priority' && av !== 'board'),
        lit('list', 'Action Center', { seg: sc, t: 'priority', av: 'board' }, plain && t === 'priority' && av === 'board'),
        lit('list', 'Change Log', soon('Change Log'), sn('Change Log')),
        lit('flask', 'SEO Impact Tracker', soon('SEO Impact Tracker'), sn('SEO Impact Tracker')),
        lit('cal', 'Reports', { seg: 'trends' }, seg === 'trends' || seg === 'deep', kid('Weekly / Monthly', { seg: 'trends' }, seg === 'trends') + kid('Deep Dive', { seg: 'deep' }, seg === 'deep'))]],
      ['set', 'Settings', [
        lit('plug', 'Integrations', { seg: 'settings' }, seg === 'settings' && !tcfg),
        lit('sliders', 'Configuration', { seg: 'settings', t: 'config' }, tcfg)]]
    ];
    const gopen = k => { try { return localStorage.getItem('un:nav-g-' + k) !== '0'; } catch (e) { return true; } };
    const items = G.map(([k, title, its]) => `<div class="ss-h ss-tg" data-k="g-${k}" role="button" tabindex="0" aria-expanded="${gopen(k)}" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center"><span class="ss-t">${title}</span><span class="ss-chev" aria-hidden="true">${gopen(k) ? '▾' : '▸'}</span></div>` + (gopen(k) ? its.join('') : '')).join('');
    box.innerHTML = items;
    box.onclick = e => { const h = e.target.closest('.ss-tg'); if (!h) return; const k = h.dataset.k; try { localStorage.setItem('un:nav-' + k, open(k) ? '0' : '1'); } catch (x) { } buildNav(); };
  }
  document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.ovr) return; const m = ovrAll(); if (t.value === t.dataset.auto) delete m[t.dataset.ovr]; else m[t.dataset.ovr] = t.value; try { localStorage.setItem('un:seg-ovr', JSON.stringify(m)); } catch (x) { } rr(); });
  window.addEventListener('hashchange', () => setTimeout(() => { buildNav(); buildScope(); }, 0));
  setTimeout(() => { buildNav(); buildScope(); }, 300); setTimeout(() => { buildNav(); buildScope(); }, 1500);

  V.sitesec = (A, D) => {
    setTimeout(() => { buildNav(); buildScope(); }, 0);
    css();
    demoAuto(A, D);
    LI = leadIdx(curSc());
    window.CW_SS = { A, D, href, curSc, nPath, sectionOf, segOf, pathOnly };
    Object.keys(TABLES).filter(k => k.startsWith('t-ss')).forEach(k => delete TABLES[k]);
    const L0 = ensureQP(D || (A && A.data) || {});
    const P = fp(), seg0 = ['all', 'b2b', 'b2e', 'deep', 'trends', 'genai', 'leads', 'leadsb2b', 'jobfunnel', 'soon', 'settings', 'optimize'].includes(P.get('seg')) ? P.get('seg') : 'all', seg = ['all', 'b2b', 'b2e'].includes(seg0) ? curSc() : seg0, sec = P.get('s') || '', tab = P.get('t') || 'overview';
    const tabs = '';
    const intro = bsw();
    if (seg !== 'trends' && seg !== 'genai' && seg !== 'leads' && seg !== 'leadsb2b' && seg !== 'jobfunnel' && seg !== 'soon' && seg !== 'optimize' && seg !== 'settings' && L0 && L0.status === 'loading') return { html: intro + tabs + empty('Loading employer queries and the previous period from Search Console (up to 100k rows, can take a minute)...'), mount() { } };
    const warn = L0 && L0.status === 'error' ? empty('Could not load employer queries from Search Console (' + L0.err + '). Showing only what the main report already loaded.') : '';
    if (seg === 'optimize' && window.CW_OPT) { const r = window.CW_OPT.view(P); return { html: r.html, mount: r.mount }; }
    if (seg === 'soon') { const r = soonView(P, A, D); return { html: intro + r.html, mount: r.mount }; }
    if (seg === 'settings') { const r = settingsView(A, D); return { html: intro + r.html, mount: r.mount }; }
    if (seg === 'jobfunnel') { const r = jobFunnel(A, D); return { html: intro + tabs + r.html, mount: r.mount }; }
    if (seg === 'leadsb2b') { const r = leadsView(A, D, 'b2b'); return { html: intro + tabs + r.html, mount: r.mount }; }
    if (seg === 'leads') { const r = leadsView(A, D); return { html: intro + tabs + r.html, mount: r.mount }; }
    if (seg === 'genai') { const r = genai(); return { html: intro + tabs + r.html, mount: r.mount }; }
    if (seg === 'trends') { const r = trends(P, A); return { html: intro + tabs + warn + r.html, mount() { } }; }
    if (seg === 'deep') { const dseg = curSc(); const r = deep(A, D, dseg, sec); return { html: intro + tabs + warn + r.html, mount: r.mount }; }
    if (sec || tab === 'page') { const r = pageProfile(A, D, seg, P); return { html: bsw() + warn + r.html, mount: r.mount }; }
    if (sec || ['queries', 'questions', 'rankings', 'priority', 'pages', 'opps', 'demo'].includes(tab)) { const r = drill(A, D, seg, sec, tab); return { html: bsw() + warn + r.html, mount: r.mount }; }
    const M = model(A, D, seg, '');
    const tot = fin({ clicks: sum(M.pages, 'clicks'), impr: sum(M.pages, 'impr'), pw: M.pages.reduce((a, r) => a + r.pos * r.impr, 0) });
    const pt = M.hasPrevPages ? fin({ clicks: sum(M.prevPages, 'clicks'), impr: sum(M.prevPages, 'impr'), pw: M.prevPages.reduce((a, r) => a + r.pos * r.impr, 0) }) : null;
    const cm = (c, p, u) => pt ? dl(c, p, u) : '';
    const kpi = [['Clicks', fmtN(tot.clicks) + cm(tot.clicks, pt && pt.clicks, 'n')], ['Impressions', fmtN(tot.impr) + cm(tot.impr, pt && pt.impr, 'n')], ['CTR', tot.ctr.toFixed(1) + '%' + cm(tot.ctr, pt && pt.ctr, 'pct')], ['Avg position', tot.pos.toFixed(1) + cm(tot.pos, pt && pt.pos, 'pos')], ['Pages', fmtN(M.pages.length)]];
    const sub = seg === 'deep' ? '' : `<div class="ss-tabs">${[['', 'Sections'], ['priority', 'What to do first'], ['queries', 'Search Queries'], ['questions', 'Questions & FAQs'], ['rankings', 'Keyword rankings']].map(([t, l]) => `<a class="${t === '' ? 'on' : ''}" href="${href({ seg, t })}">${l}</a>`).join('')}</div>`;
    const cc = commandCenter(A, D, seg, M);
    if (tab === 'brief') return { html: intro + warn + cc.html, mount() { } };
    return { html: intro + tabs + warn + cc.html + (M.pages.length ? '' : empty('No /employers/ pages found in the loaded Search Console data for this range.')) + '<h3 style="margin:18px 0 6px">Sections</h3>' + gridHtml(M, seg), mount() { draw(cc.ids); } };
  };
  // one sign-in: after each Site Sections screen renders, let the main app auto-load GA4 for the same dates
  const _ss = V.sitesec; V.sitesec = (A, D) => { const r = _ss(A, D); if (!r || typeof r !== 'object') return r; const m = r.mount; return { ...r, mount() { if (m) m(); try { const U = window.UN_VIEW; if (U && U.gaAuto) U.gaAuto(D || (A && A.data)); } catch (e) { } } }; };
})();
