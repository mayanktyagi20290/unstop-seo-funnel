#!/usr/bin/env python3
"""Rebuild leads-data.json from the 'B2E Leads All Time' tab (values saved as JSON {values:[[...]]}).
Usage: build_leads.py <sheet.json> <through YYYY-MM-DD, a Monday> <out.json>"""
import json, sys, collections, datetime as dt
src, through, out = sys.argv[1:4]
v = json.load(open(src))['values']; h = v[0]
R = [dict(zip(h, r + [''] * (13 - len(r)))) for r in v[1:]]
S = [r for r in R if r['Channel'] == 'Organic' and r['Duplicate (name + domain)'] == 'Unique' and r['Segment'] == 'B2E']
D = dt.date.fromisoformat; end = D(through); NW = 17
S = [r for r in S if r['date formatted'] and D(r['date formatted']) <= end]
TY = {'Official': 'off', 'Campus': 'camp', 'Non-official': 'non'}
wk = [(end - dt.timedelta(days=7 * i + 6), end - dt.timedelta(days=7 * i)) for i in range(NW)][::-1]
def widx(d):
    for i, (a, b) in enumerate(wk):
        if a <= d <= b: return i
months = []; y, m = 2025, 8
while (y, m) <= (end.year, end.month - 1 if end.month > 1 else 12) and len(months) < 16:
    months.append(f'{y}-{m:02d}'); y, m = (y + 1, 1) if m == 12 else (y, m + 1)
eom = (end + dt.timedelta(days=1)).day == 1
last_full = (end.year, end.month) if eom else ((end.year, end.month - 1) if end.month > 1 else (end.year - 1, 12))
months = []
y, m = last_full
for _ in range(16):
    months.append(f'{y}-{m:02d}'); y, m = (y - 1, 12) if m == 1 else (y, m - 1)
months = months[::-1]
def path(l):
    l = l.split('?')[0].split('#')[0]
    for p in ('https://www.unstop.com', 'https://unstop.com', 'http://unstop.com', 'undefined'):
        l = l.replace(p, '')
    l = l.rstrip('/').lower() or '/'
    return '/m/opportunity/*' if l.startswith('/m/opportunity/') else l
def blank(): return {'t': 0, 'off': 0, 'camp': 0, 'non': 0, 'w': [0] * NW, 'm': [0] * len(months)}
tot = {'t': len(S), 'off': 0, 'camp': 0, 'non': 0}
typeW = {k: [0] * NW for k in TY.values()}; typeM = {k: [0] * len(months) for k in TY.values()}
allW = [0] * NW; allM = [0] * len(months); P = collections.defaultdict(blank)
for r in S:
    d = D(r['date formatted']); k = TY.get(r['Type'], 'non'); tot[k] += 1
    wi = widx(d); mo = r['date formatted'][:7]; mi = months.index(mo) if mo in months else None
    if wi is not None: typeW[k][wi] += 1; allW[wi] += 1
    if mi is not None: typeM[k][mi] += 1; allM[mi] += 1
    if mi is not None:
        p = P[path(r['link'])]; p['t'] += 1; p[k] += 1; p['m'][mi] += 1
        if wi is not None: p['w'][wi] += 1
    elif wi is not None:
        P[path(r['link'])]['w'][wi] += 0
cnt = lambda a, b: sum(1 for r in S if a <= D(r['date formatted']) <= b)
tot['l28'] = cnt(end - dt.timedelta(days=27), end); tot['p28'] = cnt(end - dt.timedelta(days=55), end - dt.timedelta(days=28)); tot['m'] = allM[-8:]
pages = sorted(([k, p] for k, p in P.items()), key=lambda x: -x[1]['t'])
big = [dict(p=k, **p) for k, p in pages if p['t'] >= 3][:44]; names = {x['p'] for x in big}
tail = blank(); tail['p'] = '(pages with 1-2 leads)'
for k, p in pages:
    if k in names: continue
    for f in ('t', 'off', 'camp', 'non'): tail[f] += p[f]
    tail['w'] = [a + b for a, b in zip(tail['w'], p['w'])]; tail['m'] = [a + b for a, b in zip(tail['m'], p['m'])]
big.append({'p': tail['p'], **{k: tail[k] for k in ('t', 'off', 'camp', 'non', 'w', 'm')}})
old = json.load(open('leads-data.json'))
res = {'updated': dt.date.today().isoformat(), 'through': through, 'from': min(r['date formatted'] for r in S), 'source': old['source'], 'months': months, 'weeks': NW, 'total': tot, 'typeW': typeW, 'typeM': typeM, 'allW': allW, 'allM': allM, 'pages': big}
json.dump(res, open(out, 'w'), separators=(',', ':'))
print(tot, len(big), sum(p['t'] for p in big))
