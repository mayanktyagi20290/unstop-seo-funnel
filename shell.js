// App shell: brand, collapsible sidebar (remembered), keyboard shortcuts and the Cmd/Ctrl+K command palette.
(function () {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  function brand() { const t = document.querySelector('#nav .brand-t'); if (t && t.dataset.done !== '1') { t.innerHTML = 'UNSTOP INTELLIGENCE<small>Employer Growth Platform</small>'; t.dataset.done = '1'; } }
  function collapse(on) { const app = $('app'); if (!app) return; app.classList.toggle('nav-collapsed', !!on); lsSet('un:nav-collapsed', on ? '1' : '0'); const b = $('shell-collapse'); if (b) { b.setAttribute('aria-label', on ? 'Expand sidebar' : 'Collapse sidebar'); b.title = (on ? 'Expand' : 'Collapse') + ' sidebar ( [ )'; b.textContent = on ? '»' : '«'; } }
  function ensureToggle() { const nav = $('nav'); if (!nav || $('shell-collapse')) return; const b = document.createElement('button'); b.id = 'shell-collapse'; b.type = 'button'; b.style.cssText = 'margin:6px 8px 0 auto;background:none;border:1px solid #293244;border-radius:6px;color:inherit;cursor:pointer;padding:1px 8px;font-size:14px;line-height:20px'; b.onclick = () => collapse(!$('app').classList.contains('nav-collapsed')); nav.insertBefore(b, nav.children[1] || null); collapse(lsGet('un:nav-collapsed', '0') === '1'); }
  // ── command palette ──
  const MODS = [['Command Center', { t: '' }], ['Search Intelligence', { t: 'queries' }], ['Page Intelligence', { t: 'pages' }], ['Questions & FAQs', { t: 'questions' }], ['Keyword Rankings', { t: 'rankings' }], ['Conversion Intelligence: Demo', { t: 'demo' }], ['Action Center (what to do first)', { t: 'priority' }], ['Content Intelligence (SEO opportunities)', { t: 'opps' }], ['AEO & GEO', { seg: 'genai' }], ['B2E leads', { seg: 'leads' }], ['B2B leads', { seg: 'leadsb2b' }], ['Job board funnel', { seg: 'jobfunnel' }], ['Reports: Weekly / Monthly', { seg: 'trends' }], ['Reports: Deep Dive', { seg: 'deep' }], ['Settings & Integrations', { seg: 'settings' }], ['Technical SEO', { seg: 'soon', m: 'Technical SEO' }], ['Competitor Intelligence', { seg: 'soon', m: 'Competitor Intelligence' }], ['SEO Experiments', { seg: 'soon', m: 'SEO Experiments' }], ['Alerts', { seg: 'soon', m: 'Alerts' }]];
  function index() {
    const C = window.CW_SS; if (!C) return [];
    const sc = C.curSc(), go = o => C.href(Object.assign({ seg: sc }, o)), out = [];
    MODS.forEach(([n, o]) => out.push({ k: 'Module', n, h: go(o) }));
    [['b2b', 'B2B SEO scope'], ['b2e', 'B2E SEO scope'], ['all', 'Overall Employers scope']].forEach(([s, n]) => out.push({ k: 'Scope', n, h: C.href({ seg: s, sc: s }) }));
    out.push({ k: 'Action', n: 'Create an SEO task', h: '#actions' }, { k: 'Action', n: 'Ask the AI analyst', h: '#ask' }, { k: 'Action', n: 'Open a report', h: '#report' });
    const A = C.A, secs = new Set();
    ((A && A.P) || []).forEach(p => { const path = C.pathOnly(p.p); if (!/^\/employers/i.test(path)) return; const sec = C.sectionOf(path); if (sec) secs.add(sec); out.push({ k: 'Page', n: path, h: C.href({ seg: sc, t: 'page', u: C.nPath(p.p) }), w: p.clicks || 0 }); });
    secs.forEach(s => out.push({ k: 'Section', n: s, h: C.href({ seg: sc, s }) }));
    const best = new Map(); (((A && A.data) || C.D || {}).QP || []).forEach(r => { if (!/^\/employers/i.test(C.pathOnly(r.p)) && C.segOf(C.pathOnly(r.p)) == null) return; const o = best.get(r.q); if (!o || r.impr > o.impr) best.set(r.q, r); });
    [...best.values()].sort((a, b) => b.impr - a.impr).slice(0, 400).forEach(r => out.push({ k: 'Query', n: r.q, h: C.href({ seg: sc, t: 'page', u: C.nPath(r.p), pt: 'queries' }), sub: 'opens ' + C.pathOnly(r.p) }));
    return out;
  }
  let pal, sel = 0, list = [];
  function render(q) {
    const all = index(), t = q.trim().toLowerCase(), words = t.split(/\s+/).filter(Boolean);
    list = (words.length ? all.filter(x => words.every(w => x.n.toLowerCase().includes(w))) : all.filter(x => x.k === 'Module' || x.k === 'Action' || x.k === 'Scope')).sort((a, b) => (b.n.toLowerCase().startsWith(t) ? 1 : 0) - (a.n.toLowerCase().startsWith(t) ? 1 : 0) || (b.w || 0) - (a.w || 0)).slice(0, 14);
    sel = Math.min(sel, Math.max(0, list.length - 1));
    pal.querySelector('ul').innerHTML = list.length ? list.map((x, i) => `<li data-i="${i}" class="${i === sel ? 'on' : ''}"><small>${x.k}</small><span>${esc(x.n)}</span>${x.sub ? '<em>' + esc(x.sub) + '</em>' : ''}</li>`).join('') : '<li class="none">Nothing found. Try a page path, a query, a section or a module name.</li>';
  }
  function open() {
    if (!pal) {
      const st = document.createElement('style'); st.textContent = '#cmdk{position:fixed;inset:0;background:rgba(5,7,11,.6);z-index:1000;display:flex;justify-content:center;align-items:flex-start;padding-top:12vh}#cmdk .box{width:min(620px,92vw);background:#171D29;border:1px solid #293244;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.5);color:#F3F4F6;overflow:hidden}#cmdk input{width:100%;background:#141A25;border:0;border-bottom:1px solid #293244;padding:14px 16px;color:inherit;font-size:15px;outline:none}#cmdk ul{list-style:none;margin:0;padding:6px;max-height:50vh;overflow:auto}#cmdk li{display:flex;gap:10px;align-items:baseline;padding:8px 10px;border-radius:6px;cursor:pointer;font-size:13.5px}#cmdk li.on{background:#2A2147}#cmdk li small{flex:0 0 58px;color:#98A2B3;font-size:11px;text-transform:uppercase;letter-spacing:.05em}#cmdk li em{color:#667085;font-style:normal;font-size:12px;margin-left:auto}#cmdk .ft{padding:8px 14px;border-top:1px solid #293244;color:#667085;font-size:11.5px}'; document.head.appendChild(st);
      pal = document.createElement('div'); pal.id = 'cmdk'; pal.hidden = true; pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-label', 'Command palette');
      pal.innerHTML = '<div class="box"><input placeholder="Search a page, query, section or module..." aria-label="Command palette search" autocomplete="off"><ul></ul><div class="ft">↑↓ move · Enter open · Esc close · Ctrl/Cmd+K toggles</div></div>'; document.body.appendChild(pal);
      const inp = pal.querySelector('input'); inp.oninput = () => { sel = 0; render(inp.value); };
      pal.onclick = e => { const li = e.target.closest('li[data-i]'); if (li) pick(+li.dataset.i); else if (e.target === pal) close(); };
      inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(list.length - 1, sel + 1); render(inp.value); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); render(inp.value); e.preventDefault(); } else if (e.key === 'Enter') { pick(sel); } else if (e.key === 'Escape') close(); };
    }
    pal.hidden = false; const inp = pal.querySelector('input'); inp.value = ''; sel = 0; render(''); inp.focus();
  }
  function close() { if (pal) pal.hidden = true; }
  function pick(i) { const x = list[i]; if (!x) return; close(); location.hash = x.h.replace(/^#/, ''); }
  // ── keyboard ──
  let gWait = 0;
  const G = { c: {}, s: { t: 'queries' }, p: { t: 'pages' }, q: { t: 'questions' }, k: { t: 'rankings' }, d: { t: 'demo' }, a: { t: 'priority' }, r: { seg: 'trends' }, l: { seg: 'leads' }, i: { seg: 'genai' } };
  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '', typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (pal && !pal.hidden) close(); else open(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '[') { collapse(!$('app').classList.contains('nav-collapsed')); return; }
    if (e.key === '/') { e.preventDefault(); open(); return; }
    if (gWait && Date.now() - gWait < 1500 && G[e.key]) { gWait = 0; const C = window.CW_SS; if (C) location.hash = C.href(Object.assign({ seg: C.curSc() }, G[e.key])).replace(/^#/, ''); return; }
    gWait = e.key === 'g' ? Date.now() : 0;
  });
  // top bar hint button
  function topBtn() { const a = document.querySelector('.top-actions'); if (!a || $('shell-k')) return; const b = document.createElement('button'); b.id = 'shell-k'; b.type = 'button'; b.className = 'top-btn'; b.title = 'Search pages, queries and modules (Ctrl/Cmd+K or /)'; b.textContent = 'Search  Ctrl K'; b.style.cssText = 'margin-right:8px;cursor:pointer;background:transparent;border:1px solid #293244;border-radius:8px;color:inherit;padding:7px 12px;font-size:13px'; b.onclick = open; a.insertBefore(b, a.firstChild); }
  function init() { brand(); ensureToggle(); topBtn(); }
  setInterval(init, 1000); init();
})();
