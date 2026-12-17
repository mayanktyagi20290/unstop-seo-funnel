// App shell: brand, collapsible sidebar (remembered), keyboard shortcuts and the Cmd/Ctrl+K command palette.
(function () {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  function brand() { const t = document.querySelector('#nav .brand-t'); if (t && t.dataset.done !== '1') { t.innerHTML = 'UNSTOP INTELLIGENCE<small>Employer Growth Platform</small>'; t.dataset.done = '1'; } }
  function collapse(on) { const app = $('app'); if (!app) return; app.classList.toggle('nav-collapsed', !!on); lsSet('un:nav-collapsed', on ? '1' : '0'); const b = $('shell-collapse'); if (b) { b.setAttribute('aria-label', on ? 'Expand sidebar' : 'Collapse sidebar'); b.title = (on ? 'Expand' : 'Collapse') + ' sidebar ( [ )'; b.textContent = on ? '»' : '«'; } }
  function css() { if ($('shell-css')) return; const st = document.createElement('style'); st.id = 'shell-css'; st.textContent = '#top-sample,#top-cmp{display:none!important}.top-conn>span{display:none!important}.top-conn{padding:6px!important;min-height:0!important;border-radius:999px!important}.top-inner{gap:10px!important}.top-ask{padding:8px 12px!important;white-space:nowrap}.top-24{padding:5px 8px!important}#ss-scope button{padding:5px 11px!important}.top-inner{flex-wrap:nowrap!important;padding:8px 16px!important;min-height:0!important}.top-meta{flex:1 1 520px!important;gap:6px 8px!important}.top-meta .top-btn{padding:5px 10px!important;font-size:12.5px!important;min-height:0!important}.top-meta .top-btn svg{width:14px!important;height:14px!important}.top-actions{gap:6px!important}#nav .brand-t{font-size:12.5px;letter-spacing:.05em;white-space:nowrap;line-height:1.2}#nav .brand-t small{font-size:11px;letter-spacing:0;display:block;font-weight:400;opacity:.7}#ss-nav .ss-h{margin:12px 12px 3px!important}#ss-nav a.ss-n{font-size:13px;letter-spacing:-.01em;padding-right:6px!important}#ss-nav .ss-i{margin-right:7px!important}#app.nav-collapsed #shell-row{flex-direction:column;gap:6px}#app.nav-collapsed #shell-theme{display:none}'; document.head.appendChild(st); }
  function theme() { const b = $('shell-theme'); if (b) b.textContent = document.documentElement.getAttribute('data-theme') === 'light' ? 'Dark' : 'Light'; }
  function ensureToggle() { const nav = $('nav'); if (!nav || $('shell-collapse')) return; const b = document.createElement('button'); b.id = 'shell-collapse'; b.type = 'button'; b.style.cssText = 'margin:0;background:none;border:1px solid #293244;border-radius:6px;color:inherit;cursor:pointer;padding:1px 8px;font-size:14px;line-height:20px'; b.onclick = () => collapse(!$('app').classList.contains('nav-collapsed')); const row = document.createElement('div'); row.id = 'shell-row'; row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:0 8px'; row.appendChild(b); nav.insertBefore(row, nav.children[1] || null); collapse(lsGet('un:nav-collapsed', '0') === '1');
    const t = document.createElement('button'); t.id = 'shell-theme'; t.type = 'button'; t.title = 'Switch dark / light theme'; t.style.cssText = 'margin:0;background:none;border:1px solid #293244;border-radius:6px;color:inherit;cursor:pointer;padding:1px 8px;font-size:12px;line-height:20px'; t.onclick = () => { const n = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', n); lsSet('un:theme', n); theme(); }; row.insertBefore(t, b); theme(); }
  // ── command palette ──
  const MODS = [['Dashboard', { t: '' }], ['Daily Growth Brief', { t: 'brief' }], ['Search Performance', { t: 'queries' }], ['Keyword Opportunities', { t: 'rankings' }], ['SEO opportunities', { t: 'opps' }], ['Page Intelligence', { t: 'pages' }], ['Intent & Questions', { t: 'questions' }], ['AEO & GEO', { seg: 'genai' }], ['Organic Conversion: Demo', { t: 'demo' }], ['B2E leads', { seg: 'leads' }], ['B2B leads', { seg: 'leadsb2b' }], ['Job board funnel', { seg: 'jobfunnel' }], ['Growth Decisions', { t: 'priority' }], ['Action Center (board)', { t: 'priority', av: 'board' }], ['SEO Impact Tracker', { seg: 'soon', m: 'SEO Impact Tracker' }], ['Notifications', { seg: 'soon', m: 'Notifications' }], ['Reports: Weekly / Monthly', { seg: 'trends' }], ['Reports: Deep Dive', { seg: 'deep' }], ['Settings & Integrations', { seg: 'settings' }]];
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
  function topBtn() { const a = document.querySelector('.top-actions'); if (!a || $('shell-k')) return; const b = document.createElement('button'); b.id = 'shell-k'; b.type = 'button'; b.className = 'top-btn'; b.title = 'Search pages, queries and modules (Ctrl/Cmd+K or /)'; b.textContent = '⌘K'; b.style.cssText = 'margin-right:8px;cursor:pointer;background:transparent;border:1px solid #293244;border-radius:8px;color:inherit;padding:7px 12px;font-size:13px'; b.onclick = open; a.insertBefore(b, a.firstChild); }

  // ── AI analysis drawer: Ask Unstop SEO beside the current screen ──
  let dr;
  const hp = () => { const h = location.hash, i = h.indexOf('?'); return new URLSearchParams(i >= 0 ? h.slice(i + 1) : ''); };
  function ctxLine() { const P = hp(), u = P.get('u'), t = P.get('t'), s = P.get('s'); return u ? 'Page: ' + decodeURIComponent(u) : s ? 'Section: ' + s : 'Scope: ' + ((P.get('sc') || 'all') === 'all' ? 'Employers' : (P.get('sc') || '').toUpperCase()) + (t ? ' · ' + t : ''); }
  function drawAns(q) {
    const C = window.CW_SS, CP = window.CW_COPILOT, box = dr.querySelector('.dr-out'); if (!C || !CP) { location.hash = 'ask?q=' + encodeURIComponent(q); closeDr(); return; }
    let ans = null; try { ans = CP.answer(q, { A: C.A, D: C.D, P: null, tasks: [], inspections: null }); } catch (e) { ans = null; }
    if (!ans) { box.innerHTML = '<p>That is not one of the questions Unstop SEO answers directly yet. Try one of the examples below.</p>'; return; }
    const li = r => `<li>${r.href ? `<a href="${esc(r.href)}"><b>${esc(r.label)}</b></a>` : `<b>${esc(r.label)}</b>`}<small>${esc(r.metric || '')}</small>${r.action ? `<p>${esc(r.action)}</p>` : ''}</li>`;
    box.innerHTML = `<h3>${esc(ans.title)}</h3><small>${esc(ans.source)} · ${esc(ans.period)}</small><p>${esc(ans.summary)}</p>${(ans.evidence || []).length ? '<h4>Evidence</h4><ul>' + ans.evidence.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : ''}${ans.rows.length ? '<h4>Top ' + Math.min(5, ans.rows.length) + ' of ' + ans.rows.length + '</h4><ol>' + ans.rows.slice(0, 5).map(li).join('') + '</ol>' : ''}${(ans.limits || []).length ? '<p class="dr-lim"><b>Limits:</b> ' + ans.limits.map(esc).join(' ') + '</p>' : ''}<a class="btn-quiet" href="#ask?q=${encodeURIComponent(q)}">Open full answer</a>`;
  }
  function openDr() {
    const CP = window.CW_COPILOT; if (!CP || !window.CW_SS) return false;
    if (!dr) {
      const st = document.createElement('style'); st.textContent = '#aidr{position:fixed;top:0;right:0;bottom:0;width:min(420px,100vw);z-index:900;background:var(--surface);border-left:1px solid var(--line);box-shadow:-12px 0 32px rgba(0,0,0,.4);display:flex;flex-direction:column;font-size:13px}#aidr[hidden]{display:none}#aidr header{padding:14px 16px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:flex-start;gap:8px}#aidr header b{font-size:14px}#aidr header small{display:block;color:var(--muted);margin-top:2px}#aidr .dr-b{padding:12px 16px;overflow:auto;flex:1}#aidr form{display:flex;gap:6px;margin-bottom:8px}#aidr input{flex:1;min-width:0;padding:7px 9px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--text)}#aidr .dr-ex{display:flex;flex-direction:column;gap:4px;margin:8px 0}#aidr .dr-ex a{color:var(--muted);text-decoration:none;padding:4px 8px;border:1px solid var(--line);border-radius:6px}#aidr .dr-out ul,#aidr .dr-out ol{padding-left:18px;margin:4px 0}#aidr .dr-out li small{display:block;color:var(--muted)}#aidr .dr-lim{color:var(--muted)}';
      document.head.appendChild(st);
      dr = document.createElement('aside'); dr.id = 'aidr'; dr.hidden = true; dr.setAttribute('aria-label', 'Ask Unstop SEO');
      dr.innerHTML = '<header><div><b>Ask Unstop SEO</b><small class="dr-c"></small></div><button type="button" class="btn-quiet dr-x" aria-label="Close">x</button></header><div class="dr-b"><form><input placeholder="Ask about your data..." aria-label="Question" maxlength="300"><button class="btn-primary" type="submit">Ask</button></form><div class="dr-out"></div><div class="dr-ex"></div></div>';
      document.body.appendChild(dr);
      dr.querySelector('.dr-x').onclick = closeDr;
      dr.querySelector('form').onsubmit = e => { e.preventDefault(); const v = dr.querySelector('input').value.trim(); if (v) drawAns(v); };
      dr.querySelector('.dr-ex').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); dr.querySelector('input').value = a.textContent; drawAns(a.textContent); };
    }
    dr.querySelector('.dr-c').textContent = ctxLine();
    dr.querySelector('.dr-ex').innerHTML = '<small>Examples</small>' + CP.EXAMPLES.slice(0, 6).map(x => '<a href="#">' + esc(x) + '</a>').join('');
    dr.hidden = false; dr.querySelector('input').focus(); return true;
  }
  function closeDr() { if (dr) dr.hidden = true; }
  document.addEventListener('click', e => { const a = e.target.closest('a.top-ask'); if (a && openDr()) e.preventDefault(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && dr && !dr.hidden) closeDr(); });
  window.addEventListener('hashchange', () => { if (dr && !dr.hidden) dr.querySelector('.dr-c').textContent = ctxLine(); });

  // ── top bar: Device / Country quick filters (live Search Console only) and notifications ──
  function filt() {
    const a = $('flt-bar'), F = window.UN_FILTER; if (!a || !F) return;
    let w = $('shell-f'); const live = F.live();
    if (!w) { w = document.createElement('span'); w.id = 'shell-f'; w.style.cssText = 'display:inline-flex;gap:6px;align-items:center'; w.innerHTML = '<select id="sf-dev" aria-label="Device"><option value="">All devices</option><option value="DESKTOP">Desktop</option><option value="MOBILE">Mobile</option><option value="TABLET">Tablet</option></select><select id="sf-cty" aria-label="Country"><option value="">All countries</option><option value="ind">India</option><option value="usa">United States</option><option value="gbr">United Kingdom</option><option value="are">UAE</option><option value="sgp">Singapore</option><option value="aus">Australia</option><option value="can">Canada</option></select><select id="sf-type" aria-label="Search type"><option value="web">Web search</option><option value="discover">Discover</option><option value="googleNews">Google News</option><option value="news">News tab</option><option value="image">Image</option><option value="video">Video</option></select>'; a.insertBefore(w, $('fl-fresh') || null);
      w.onchange = async () => { const d = $('sf-dev').value, c = $('sf-cty').value, ty = $('sf-type').value; w.style.opacity = .5; try { await F.set(d, c, ty); } finally { w.style.opacity = 1; } }; }
    w.hidden = !live; if (live) { const g = F.get(); if ($('sf-dev').value !== g.device) $('sf-dev').value = g.device; if ($('sf-cty').value !== g.country) $('sf-cty').value = g.country; if ($('sf-type').value !== g.type) $('sf-type').value = g.type; }
  }
  function bell() {
    const a = $('bb-right'); if (!a) return; let b = $('shell-bell');
    const N = window.CW_NOTES || []; if (!b) { b = document.createElement('button'); b.id = 'shell-bell'; b.type = 'button'; b.className = 'bb-ib'; b.setAttribute('aria-label', 'Notifications'); b.onclick = () => { const p = $('shell-np'); if (p) p.hidden = !p.hidden; }; a.insertBefore(b, a.firstChild);
      const p = document.createElement('div'); p.id = 'shell-np'; p.hidden = true; p.style.cssText = 'position:fixed;top:56px;right:70px;width:340px;max-height:60vh;overflow:auto;z-index:950;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.4);font-size:12.5px'; document.body.appendChild(p); document.addEventListener('click', e => { if (!e.target.closest('#shell-np,#shell-bell')) p.hidden = true; }); }
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>' + (N.length ? ` <b>${N.length}</b>` : '');
    $('shell-np').innerHTML = '<b>Notifications</b>' + (N.length ? '<ul style="list-style:none;margin:6px 0 0;padding:0">' + N.map(n => `<li style="padding:6px 0;border-top:1px solid var(--line)"><a href="${esc(n.h)}">${esc(n.t)}</a><small style="display:block;color:var(--muted)">${esc(n.s || '')}</small></li>`).join('') + '</ul>' : '<p style="color:var(--muted)">Nothing needs attention in the loaded data.</p>') + '<small style="color:var(--muted)">Computed from loaded data. No email or Slack alerts are connected.</small>';
  }
  function connTip() { const c = $('top-conn'); if (c) c.title = ($('top-conn-t') ? $('top-conn-t').textContent : '') + (($('top-conn-s') && $('top-conn-s').textContent) ? ': ' + $('top-conn-s').textContent : ''); }

  // ══ Application shell: brand bar, workspace bar, global filter bar ══
  const ICS = { menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>', refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>', chev: '<path d="m6 9 6 6 6-6"/>', trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>' };
  const sv = (k, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICS[k]}</svg>`;
  function shellCss() {
    if ($('shell-css2')) return; const st = document.createElement('style'); st.id = 'shell-css2';
    st.textContent = `:root{--bh:44px;--wh:44px;--fh:40px}.app.scrolled{--bh:40px}
#brandbar{position:sticky;top:0;z-index:60;grid-column:1/-1;height:var(--bh);display:flex;align-items:center;gap:12px;padding:0 20px;background:#fff;border-bottom:1px solid #EAECF0;transition:height .15s}
#brandbar .bb-brand{display:flex;align-items:center;gap:10px;min-width:0;text-decoration:none;color:#20243A;width:208px;flex:none}
#brandbar .bb-logo{width:32px;height:32px;border-radius:9px;background:#7057D9;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
#brandbar .bb-t b{display:block;font-size:14.5px;font-weight:700;letter-spacing:-.01em;line-height:1.15;white-space:nowrap}
#brandbar .bb-t small{display:block;font-size:11.5px;color:#667085;line-height:1.2;white-space:nowrap;overflow:hidden;transition:opacity .15s,max-height .15s;max-height:16px}
.app.scrolled #brandbar .bb-t small{opacity:0;max-height:0}
#brandbar .bb-sp{flex:1}
#brandbar .bb-ib,#bb-av{height:34px;min-width:34px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #EAECF0;border-radius:9px;background:#fff;color:#475467;cursor:pointer;padding:0 9px;font:600 12.5px Inter,system-ui,sans-serif}
#brandbar .bb-ib:hover,#bb-av:hover{border-color:#7057D9;color:#5B43C4;background:#F8F6FF}
#brandbar #top-conn{display:inline-flex!important;align-items:center;border:1px solid #EAECF0;border-radius:999px;padding:6px 10px!important}
#brandbar #shell-bell b{background:#EF4444;color:#fff;border-radius:9px;padding:0 6px;font-size:11px}
#bb-menu{position:absolute;right:20px;top:calc(var(--bh) - 4px);width:220px;background:#fff;border:1px solid #EAECF0;border-radius:12px;box-shadow:0 12px 32px rgba(32,36,58,.14);padding:6px;z-index:80}
#bb-menu[hidden]{display:none}#bb-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:8px 10px;border-radius:8px;font:500 13px Inter,system-ui,sans-serif;color:#20243A;cursor:pointer}#bb-menu button:hover{background:#F1EDFF}
.app{grid-template-rows:auto 1fr!important;grid-template-columns:248px 1fr!important;background:#F6F7FC!important}
.app .nav{position:sticky!important;top:var(--bh)!important;height:calc(100vh - var(--bh))!important;grid-row:2;padding-top:10px!important;transition:top .15s,height .15s}
.app .main{grid-row:2;min-width:0}
#nav .brand,#nav .brand-t,#nav>.brand,#shell-row,.nav-foot{display:none!important}
#nav>div:first-child:not(#ss-nav):not(.nav-scroll){}
.top{position:sticky!important;top:var(--bh)!important;z-index:50;background:#fff!important;border-bottom:1px solid #EAECF0!important;padding:0!important;transition:top .15s}
.top-inner{display:none!important}
#ws-bar{height:var(--wh);display:flex;align-items:center;gap:12px;padding:0 24px;border-bottom:1px solid #F0F1F5}
#ws-bar .crumbs2{min-width:0;flex:1}
#ws-bar .cr{font-size:12px;color:#667085;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;gap:6px;align-items:center}
#ws-bar .cr a{color:#667085;text-decoration:none}#ws-bar .cr a:hover{color:#5B43C4}
#ws-bar h1{margin:0;font-size:17px;font-weight:700;letter-spacing:-.01em;color:#20243A;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-text-fill-color:currentColor;background:none}
#ws-bar .ws-sub{font-size:12px;color:#667085;font-weight:400;margin-left:8px}
.app.scrolled #ws-bar .ws-sub{display:none}
#ws-bar .top-actions{display:flex!important;align-items:center;gap:8px}
#ws-bar .top-ask{height:34px;padding:0 14px!important;border-radius:9px!important;font-size:13px!important;box-shadow:none!important}
#ws-bar #shell-k{height:34px;border-radius:9px;padding:0 10px}
#ws-bar .icon-btn{height:34px;width:34px;border-radius:9px}
#flt-bar{min-height:var(--fh);display:flex;align-items:center;gap:8px;padding:3px 24px;overflow-x:auto;scrollbar-width:thin;flex-wrap:nowrap;background:#FBFBFE}
#flt-bar>*{flex:none}
#flt-bar .top-btn,#flt-bar select{height:32px;border:1px solid #EAECF0;border-radius:9px;background:#fff;color:#20243A;font:500 12.5px Inter,system-ui,sans-serif;padding:0 10px;display:inline-flex;align-items:center;gap:6px;cursor:pointer}
#flt-bar #ss-scope{display:inline-flex;padding:3px;border:1px solid #EAECF0;border-radius:10px;background:#F1F2F7;margin:0}
#flt-bar #ss-scope button{border:0!important;background:transparent!important;border-radius:7px;padding:4px 12px!important;font:600 12.5px Inter,system-ui,sans-serif;color:#475467!important}
#flt-bar #ss-scope button.on{background:#7057D9!important;color:#fff!important}
#flt-bar #shell-f{display:inline-flex;gap:8px}
#flt-bar .fl-sep{width:1px;height:20px;background:#E4E7EC}
#flt-bar .fresh{font-size:12px;color:#667085;display:inline-flex;align-items:center;gap:6px;margin-left:auto}
#flt-bar .fresh i{width:7px;height:7px;border-radius:50%;background:#169B62;display:inline-block}
#flt-bar .fresh.s i{background:#E8A317}
#flt-bar #fl-ref{height:32px;width:32px;padding:0;justify-content:center}
#flt-bar .tag{font-size:12px}
.app .view{padding-top:20px}
@media(max-width:1100px){#brandbar .bb-brand{width:auto}#brandbar #top-conn{display:none!important}.app{grid-template-columns:1fr!important}.app .nav{position:fixed!important;inset:var(--bh) auto 0 0!important;height:auto!important;width:260px;z-index:70;transform:translateX(-100%);transition:transform .2s}.app .nav.open{transform:none;box-shadow:0 0 0 100vmax rgba(15,22,29,.4)}.app .main{grid-column:1}#brandbar #menu-btn{display:inline-flex!important}}
@media(min-width:1101px){#brandbar #menu-btn{display:none!important}}
@media(max-width:640px){#brandbar{padding:0 12px}#brandbar .bb-t small{display:none}#ws-bar{padding:0 14px}#flt-bar{padding:6px 14px}#ws-bar #shell-k,#ws-bar .icon-btn,#ws-bar .ws-sub{display:none!important}#ws-bar h1{font-size:15px}.app .view{padding:16px 14px}}`;
    document.head.appendChild(st);
  }
  const HQ = () => { const h = location.hash.replace(/^#/, ''), i = h.indexOf('?'); return { base: i >= 0 ? h.slice(0, i) : h, P: new URLSearchParams(i >= 0 ? h.slice(i + 1) : '') }; };
  const T = { brief: ['Overview', 'Daily Growth Brief'], queries: ['Search', 'Search Performance'], pages: ['Search', 'Page Intelligence'], page: ['Search', 'Page Intelligence'], questions: ['Search', 'Intent & Questions'], rankings: ['Search', 'Keyword Opportunities'], opps: ['Search', 'Keyword Opportunities'], priority: ['Growth', 'Growth Decisions & Action Center'], demo: ['Conversion', 'Organic Conversion'], '': ['Overview', 'Daily Growth Brief'], overview: ['Overview', 'Daily Growth Brief'] };
  const SEGT = { genai: ['Search', 'AEO & GEO'], leads: ['Conversion', 'Lead Intelligence (B2E)'], leadsb2b: ['Conversion', 'Lead Intelligence (B2B)'], jobfunnel: ['Conversion', 'Job board funnel'], trends: ['Growth', 'Reports: weekly and monthly'], deep: ['Growth', 'Reports: deep dive'], optimize: ['Overview', 'Optimize with Claude'] };
  function where() {
    const { base, P } = HQ(), seg = P.get('seg') || 'all', t = P.get('t') || '', m = P.get('m') || '', sc = P.get('sc') || 'all';
    const scTxt = sc === 'b2b' ? 'B2B' : sc === 'b2e' ? 'B2E' : 'Overall Employers';
    if (base === 'sitesec') {
      if (SEGT[seg]) return { g: SEGT[seg][0], title: SEGT[seg][1], sub: scTxt };
      if (seg === 'settings') return { g: 'Settings', title: t === 'config' ? 'Configuration' : 'Integrations', sub: 'Data sources and classification' };
      if (seg === 'soon') { const g = /Notif/.test(m) ? 'Overview' : /Inbound|Competitors/.test(m) ? (/Inbound/.test(m) ? 'Conversion' : 'Search') : 'Growth'; return { g, title: m || 'Module', sub: /Notif|Inbound|Impact|Change|Competitors/.test(m) ? '' : 'Planned module' }; }
      if (P.get('s')) return { g: 'Overview', mid: ['Daily Growth Brief', '#sitesec?' + 'seg=' + seg + '&sc=' + sc], title: decodeURIComponent(P.get('s')), sub: scTxt + ' · section' };
      if (t === 'page' && P.get('u')) return { g: 'Intelligence', mid: ['Page Intelligence', '#sitesec?seg=' + seg + '&sc=' + sc + '&t=pages'], title: decodeURIComponent(P.get('u')), sub: scTxt + ' · page profile' };
      const x = T[t] || T['']; return { g: x[0], title: x[1], sub: scTxt };
    }
    const hd = document.querySelector('#view h1,#view .v-head h1'); const nm = base ? base.charAt(0).toUpperCase() + base.slice(1) : 'Home';
    return { g: 'Workspace', title: hd ? hd.textContent.trim().slice(0, 60) : nm, sub: '' };
  }
  function build() {
    shellCss(); const app = $('app'), top = document.querySelector('.top'); if (!app || !top || $('brandbar')) return;
    const bb = document.createElement('div'); bb.id = 'brandbar';
    bb.innerHTML = `<button type="button" class="bb-ib" id="bb-hamb" aria-label="Open menu" style="display:none">${sv('menu')}</button><a class="bb-brand" href="#sitesec?seg=all" title="Employer Lens"><span class="bb-logo">${sv('trend', 18)}</span><span class="bb-t"><b>Employer Lens</b><small>Organic growth, by Unstop</small></span></a><span class="bb-sp"></span><span id="bb-right" style="display:flex;align-items:center;gap:8px"></span><button type="button" id="bb-av" aria-label="Profile and preferences" aria-haspopup="menu">${sv('user', 17)}${sv('chev', 14)}</button><div id="bb-menu" role="menu" hidden><button type="button" data-a="theme">Switch theme</button><button type="button" data-a="collapse">Collapse sidebar</button><button type="button" data-a="new">New analysis</button><button type="button" data-a="settings">Settings</button><button type="button" data-a="k">Search and jump (Ctrl K)</button></div>`;
    app.insertBefore(bb, app.firstChild);
    const mb = $('menu-btn'); if (mb) { mb.style.display = ''; bb.insertBefore(mb, bb.firstChild); $('bb-hamb').remove(); }
    const conn = $('top-conn'); if (conn) $('bb-right').appendChild(conn);
    const ws = document.createElement('div'); ws.id = 'ws-bar';
    const back = $('btn-back'), acts = document.querySelector('.top-actions');
    ws.innerHTML = '<div class="crumbs2"><div class="cr" id="ws-cr"></div><h1 id="ws-h"></h1></div>';
    if (back) ws.insertBefore(back, ws.firstChild); if (acts) ws.appendChild(acts);
    const fl = document.createElement('div'); fl.id = 'flt-bar';
    const meta = document.querySelector('.top-meta');
    ['ss-scope', 'top-range-btn', 'top-24', 'top-site-btn', 'top-scope', 'top-filters', 'top-loading', 'top-content'].forEach(id => { const e = $(id); if (e) fl.appendChild(e); });
    const fr = document.createElement('span'); fr.id = 'fl-fresh'; fr.className = 'fresh'; fl.appendChild(fr);
    const rf = document.createElement('button'); rf.type = 'button'; rf.id = 'fl-ref'; rf.className = 'top-btn'; rf.title = 'Reload the analysis with the current filters'; rf.setAttribute('aria-label', 'Refresh data'); rf.innerHTML = sv('refresh', 15); fl.appendChild(rf);
    rf.onclick = async () => { const F = window.UN_FILTER; if (F && F.live()) { rf.style.opacity = .5; const g = F.get(); try { await F.set(g.device, g.country, g.type); } finally { rf.style.opacity = 1; } } else { location.reload(); } };
    top.appendChild(ws); top.appendChild(fl); if (meta) meta.style.display = 'none';
    $('bb-av').onclick = e => { e.stopPropagation(); const m = $('bb-menu'); m.hidden = !m.hidden; };
    document.addEventListener('click', e => { const m = $('bb-menu'); if (m && !m.hidden && !e.target.closest('#bb-menu')) m.hidden = true; });
    $('bb-menu').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('bb-menu').hidden = true; const a = b.dataset.a; if (a === 'theme') { const n = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', n); lsSet('un:theme', n); } else if (a === 'collapse') collapse(!$('app').classList.contains('nav-collapsed')); else if (a === 'new') { const x = $('btn-new'); if (x) x.click(); } else if (a === 'settings') { location.hash = 'sitesec?seg=settings'; } else if (a === 'k') open(); };
    let tick = false; window.addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; app.classList.toggle('scrolled', window.scrollY > 24); }); }, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(shellState, 50));
  }
  function shellState() {
    const w = where(), cr = $('ws-cr'), h = $('ws-h'); if (!cr || !h) return;
    cr.innerHTML = `<a href="#sitesec?seg=all">Unstop Employers</a><span>/</span><span>${esc(w.g)}</span>` + (w.mid ? `<span>/</span><a href="${esc(w.mid[1])}">${esc(w.mid[0])}</a>` : '');
    h.innerHTML = esc(w.title) + (w.sub ? `<span class="ws-sub">${esc(w.sub)}</span>` : '');
    const F = window.UN_FILTER, fr = $('fl-fresh'), src = window.CW_SOURCE || {}; if (fr) { const live = F && F.live(); const end = (F && F.get().end) || src.end || ''; fr.className = 'fresh' + (live ? '' : ' s'); fr.innerHTML = '<i></i>' + (live ? 'Live · data through ' + esc(end) : 'Sample / file data' + (end ? ' · through ' + esc(end) : '')); }
    const sh = $('sitesec-ttl'); void sh;
  }
  function init() { connTip(); build(); shellState(); filt(); bell(); css(); brand(); ensureToggle(); topBtn(); }
  setInterval(init, 1000); init();
})();
