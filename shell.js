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
    const a = document.querySelector('.top-actions'), F = window.UN_FILTER; if (!a || !F) return;
    let w = $('shell-f'); const live = F.live();
    if (!w) { w = document.createElement('span'); w.id = 'shell-f'; w.style.cssText = 'display:inline-flex;gap:6px;align-items:center'; w.innerHTML = '<select id="sf-dev" aria-label="Device"><option value="">All devices</option><option value="DESKTOP">Desktop</option><option value="MOBILE">Mobile</option><option value="TABLET">Tablet</option></select><select id="sf-cty" aria-label="Country"><option value="">All countries</option><option value="ind">India</option><option value="usa">United States</option><option value="gbr">United Kingdom</option><option value="are">UAE</option><option value="sgp">Singapore</option><option value="aus">Australia</option><option value="can">Canada</option></select>'; a.insertBefore(w, a.firstChild);
      w.onchange = async () => { const d = $('sf-dev').value, c = $('sf-cty').value; w.style.opacity = .5; try { await F.set(d, c); } finally { w.style.opacity = 1; } }; }
    w.hidden = !live; if (live) { const g = F.get(); if ($('sf-dev').value !== g.device) $('sf-dev').value = g.device; if ($('sf-cty').value !== g.country) $('sf-cty').value = g.country; }
  }
  function bell() {
    const a = document.querySelector('.top-actions'); if (!a) return; let b = $('shell-bell');
    const N = window.CW_NOTES || []; if (!b) { b = document.createElement('button'); b.id = 'shell-bell'; b.type = 'button'; b.className = 'btn-quiet'; b.setAttribute('aria-label', 'Notifications'); b.style.position = 'relative'; b.onclick = () => { const p = $('shell-np'); if (p) p.hidden = !p.hidden; }; a.insertBefore(b, a.firstChild);
      const p = document.createElement('div'); p.id = 'shell-np'; p.hidden = true; p.style.cssText = 'position:fixed;top:56px;right:24px;width:340px;max-height:60vh;overflow:auto;z-index:950;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.4);font-size:12.5px'; document.body.appendChild(p); document.addEventListener('click', e => { if (!e.target.closest('#shell-np,#shell-bell')) p.hidden = true; }); }
    b.innerHTML = 'Alerts' + (N.length ? ` <b style="background:#ef4444;color:#fff;border-radius:9px;padding:0 6px;font-size:11px">${N.length}</b>` : '');
    $('shell-np').innerHTML = '<b>Notifications</b>' + (N.length ? '<ul style="list-style:none;margin:6px 0 0;padding:0">' + N.map(n => `<li style="padding:6px 0;border-top:1px solid var(--line)"><a href="${esc(n.h)}">${esc(n.t)}</a><small style="display:block;color:var(--muted)">${esc(n.s || '')}</small></li>`).join('') + '</ul>' : '<p style="color:var(--muted)">Nothing needs attention in the loaded data.</p>') + '<small style="color:var(--muted)">Computed from loaded data. No email or Slack alerts are connected.</small>';
  }
  function connTip() { const c = $('top-conn'); if (c) c.title = ($('top-conn-t') ? $('top-conn-t').textContent : '') + (($('top-conn-s') && $('top-conn-s').textContent) ? ': ' + $('top-conn-s').textContent : ''); }
  function init() { connTip(); filt(); bell(); css(); brand(); ensureToggle(); topBtn(); }
  setInterval(init, 1000); init();
})();
