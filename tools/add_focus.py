#!/usr/bin/env python3
"""Add per-landing-page organic stats ('focus') to inbound-data.json. Usage: add_focus.py <all-data.csv> <inbound-data.json>. Aggregates only, no emails/names."""
import sys, json, re, pandas as pd
FREE = r'@(?:gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|rediff(?:mail)?|icloud|me|aol|proton(?:mail)?|pm)\.'
d = pd.read_csv(sys.argv[1], low_memory=False)
d = d[~d.Email.fillna('').str.lower().str.endswith('@unstop.com')]
o = d[d.Channel == 'Organic'].copy()
em = o.Email.fillna('').str.lower()
o['off'] = (em.str.contains('@') & ~em.str.contains(FREE)).astype(int)
o['q'] = o['Lead Status (Zoho)'].isin(['Qualified', 'Nurtured']).astype(int)
o['page'] = o['Link (page_url)'].fillna('(none)').str.replace('https://unstop.com', '', regex=False).str.split('?').str[0].str.split('#').str[0].replace('', '/').str.replace('undefined', '', regex=False)
def stg(t):
    r = {'won': 0, 'open': 0}
    if isinstance(t, str):
        for x in t.split(' | '):
            p = x.rsplit(' · ', 2)
            if len(p) == 3:
                a = int(re.sub(r'\D', '', p[2]) or 0)
                if p[1] == 'Closed Won': r['won'] += a
                elif p[1] != 'Closed Lost': r['open'] += a
    return r
s = o['Deals (name · stage · ₹)'].map(stg)
o['won'] = s.map(lambda r: r['won']); o['open'] = s.map(lambda r: r['open'])
o['mt'] = (o.Meetings > 0).astype(int); o['dl'] = (o['Associated deals'] > 0).astype(int)
g = o.groupby('page').agg(leads=('off', 'size'), official=('off', 'sum'), qualified=('q', 'sum'), meetings=('mt', 'sum'), deals=('dl', 'sum'), won=('won', 'sum'), open=('open', 'sum'), ptype=('Page type', lambda x: x.mode().iat[0] if len(x.mode()) else '')).reset_index()
g = g.sort_values(['official', 'leads'], ascending=False).head(25)
out = json.load(open(sys.argv[2])); out['focus'] = [{k: (int(v) if k not in ('page', 'ptype') else v) for k, v in r.items()} for r in g.to_dict('records')]
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':')); print(g.head(12).to_string())
