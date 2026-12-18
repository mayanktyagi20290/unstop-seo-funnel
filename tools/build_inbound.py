#!/usr/bin/env python3
"""Aggregate the HubSpot inbound-leads export into inbound-data.json (month by month, no names, emails or amounts).
Usage: build_inbound.py <export.csv> <out.json>"""
import sys, json, pandas as pd, datetime as dt
d = pd.read_csv(sys.argv[1], low_memory=False)
d = d[~d['Email'].fillna('').str.lower().str.endswith('@unstop.com')].copy()
d['M'] = d['Created Time (IST)'].str[:7]
months = sorted(d.M.unique())
st = d['Lead Status (Zoho)'].fillna('Blank')
d['Q'] = st.map(lambda s: 'Qualified / Nurtured' if s in ('Qualified', 'Nurtured') else 'Junk / Irrelevant' if s in ('Junk Lead', 'Irrelevant Lead') else 'Duplicate' if s == 'Duplicate' else 'In follow-up / not contacted')
d['Page'] = d['Link (page_url)'].fillna('(no page link)').str.replace('https://unstop.com', '', regex=False).str.split('?').str[0].replace('', '/')
nd = d['Need (description)'].fillna('(not given)'); ok = nd.map(lambda x: len(x) < 100 and '@' not in x and '\n' not in x).copy(); vc = nd[ok].value_counts(); d['Need'] = nd.where(ok & nd.map(vc).fillna(0).ge(5), 'Other / free text')
d['Deal'] = (d['Associated deals'] > 0).astype(int); d['Met'] = (d['Meetings held'] > 0).astype(int)
import re
def stg(txt):
    r = {'won': 0, 'open': 0, 'lost': 0, 'nwon': 0, 'nopen': 0}
    if isinstance(txt, str):
        for x in txt.split(' | '):
            p = x.rsplit(' · ', 2)
            if len(p) == 3:
                a = int(re.sub(r'\D', '', p[2]) or 0); k = 'won' if p[1] == 'Closed Won' else 'lost' if p[1] == 'Closed Lost' else 'open'; r[k] += a
                if k != 'lost': r['n' + k] += 1
    return r
sg = d['Deals (name · stage · ₹)'].map(stg)
for k in ('won', 'open', 'lost', 'nwon', 'nopen'): d['A_' + k] = sg.map(lambda r: r[k])
FREE = r'@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|rediff(mail)?|icloud|me|aol|proton(mail)?|pm)\.'
d['Official'] = (d['Email'].fillna('').str.lower().str.contains('@') & ~d['Email'].fillna('').str.lower().str.contains(FREE)).astype(int)
o = d[d.Channel == 'Organic']
def ct(df, col, top=None):
    if top: df = df[df[col].isin(df[col].value_counts().head(top).index)]
    c = pd.crosstab(df[col], df.M).reindex(columns=months, fill_value=0)
    c = c.loc[c.sum(axis=1).sort_values(ascending=False).index]
    return {k: [int(x) for x in r] for k, r in c.iterrows()}
def per(df, col): return [int(df[df.M == m][col].sum()) for m in months]
ai_rx = r'chatgpt|openai|perplexity|gemini|copilot|claude|deepseek'
ai = d[d['Traffic source'].fillna('').str.contains(ai_rx, case=False, regex=True)]
tr = d[d['Traffic source type'].notna()]
out = {'updated': dt.date.today().isoformat(), 'from': d['Created Time (IST)'].min()[:10], 'through': d['Created Time (IST)'].max()[:10], 'months': months, 'n': len(d),
       'source': 'HubSpot inbound leads export (sales and service forms), Jan 2026 onwards; quality = Zoho lead status',
       'channel': ct(d, 'Channel'), 'quality': {'all': ct(d, 'Q'), 'organic': ct(o, 'Q'), 'byChannel': {c: ct(d[d.Channel == c], 'Q') for c in d.Channel.value_counts().index}},
       'pageType': ct(o, 'Page type'), 'pages': ct(o, 'Page', 15), 'employerPages': ct(o[o['Page type'] == 'Employer pages'], 'Page', 15), 'needs': ct(o, 'Need'),
       'ai': {'source': ai['Traffic source'].value_counts().to_dict(), 'leads': per(ai.assign(one=1), 'one'), 'qualified': per(ai.assign(g=(ai.Q == 'Qualified / Nurtured').astype(int)), 'g'), 'deals': per(ai, 'Deal'), 'meetings': per(ai, 'Met'),
      'channel': ai.Channel.value_counts().to_dict(), 'status': ai['Lead Status (Zoho)'].fillna('Blank').value_counts().to_dict(),
      'pages': ai['Landing URL'].fillna('').str.replace('https://unstop.com', '', regex=False).str.split('?').str[0].str.rstrip('/').replace('', '/').value_counts().to_dict(),
      'trackedLeads': int(len(tr)), 'trackedSince': tr['Created Time (IST)'].min()[:10], 'leadsSince': int((d['Created Time (IST)'] >= tr['Created Time (IST)'].min()).sum())}, 'pageQual': {k: {'n': int(len(g)), 'good': int((g.Q == 'Qualified / Nurtured').sum())} for k, g in o.groupby('Page type')}, 'lifecycle': ct(o[o['Lifecycle Stage'].isin(['Sales Qualified Lead', 'Opportunity', 'Customer'])], 'Lifecycle Stage'), 'deals': {'organicWon': per(o, 'A_won'), 'organicWonN': per(o, 'A_nwon'), 'organicOpenN': per(o, 'A_nopen'), 'organicOfficial': per(o, 'Official'), 'organicOpen': per(o, 'A_open'), 'organicLost': per(o, 'A_lost'), 'allWon': per(d, 'A_won'), 'allOpen': per(d, 'A_open'), 'organicMeetingsBooked': per(o, 'Meetings'), 'leadsWithDeal': per(d, 'Deal'), 'organicWithDeal': per(o, 'Deal'), 'meetingsHeld': per(d, 'Met'), 'organicMeetingsHeld': per(o, 'Met')}}
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
print(len(months), out['through'], sum(out['deals']['leadsWithDeal']))
