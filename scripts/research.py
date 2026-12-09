"""Discover public HN discussion leads for every inactive company. Leads are not verified causes."""
import json, pathlib, urllib.request, urllib.parse, concurrent.futures, time, re, datetime
ROOT=pathlib.Path(__file__).resolve().parents[1]
DEST=ROOT/'dist/data/research-leads.json'
def lookup(c):
    domain=urllib.parse.urlparse(c.get('website') or '').netloc.lower().removeprefix('www.')
    query=c['name']
    url='https://hn.algolia.com/api/v1/search?'+urllib.parse.urlencode({'query':query,'tags':'story','hitsPerPage':100})
    try:
        time.sleep(.4)
        with urllib.request.urlopen(url,timeout=18) as r: data=json.load(r)
        hits=[]
        for h in data.get('hits',[]):
            title=h.get('title') or ''; link=h.get('url') or ''; title_lower=title.lower()
            same_domain=bool(domain and urllib.parse.urlparse(link).netloc.lower().removeprefix('www.')==domain)
            name_match=bool(re.search(r'(?<!\w)'+re.escape(c['name'].lower())+r'(?!\w)',title_lower))
            context=bool(re.search(r'shut|closing|closed|post.?mortem|sunset|winding|wind.down|acquir|farewell|failed|failure|lessons',title_lower))
            # Short ambiguous names require same-domain evidence, even with shutdown words.
            yc_context=bool(re.search(r'\bYC\b|Y Combinator',title))
            direct=bool(re.search(r'^'+re.escape(c['name'])+r'(?:\s*\([^)]*\))?\s+(?:is\s+|has\s+|will\s+)?(?:shut|clos|fail|sunset)',title,re.I))
            if context and (same_domain or (name_match and (yc_context or direct))):
                hits.append({'title':title,'url':link if link.startswith(('https://','http://')) else 'https://news.ycombinator.com/item?id='+h['objectID'],'discussion_url':'https://news.ycombinator.com/item?id='+h['objectID'],'published_at':h.get('created_at'),'match':'company domain' if same_domain else 'name match — verify identity','points':h.get('points',0)})
        return c['slug'],{'checked':True,'leads':hits[:8]}
    except Exception as e:return c['slug'],{'checked':False,'error':type(e).__name__,'leads':[]}
def run():
    companies=json.loads((ROOT/'dist/data/companies.json').read_text())['companies']; inactive=[c for c in companies if c['status']=='Inactive']
    results={}; done=0
    exclusions=json.loads((ROOT/'scripts/research_exclusions.json').read_text())
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for slug,value in pool.map(lookup,inactive):
            if slug in exclusions:
                value['leads']=[h for h in value['leads'] if re.search(r'\bYC\b|Y Combinator',h['title'])]
            results[slug]=value;done+=1
            if done%100==0:print(f'Checked {done}/{len(inactive)} companies',flush=True)
    out={'meta':{'checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'provider':'Hacker News Algolia public search','attempted':len(inactive),'completed':sum(v['checked'] for v in results.values()),'companies_with_leads':sum(bool(v['leads']) for v in results.values()),'note':'Automated discovery, not verified shutdown evidence. Name matches can be ambiguous. No result is not proof that no postmortem exists.'},'results':results}
    tmp=DEST.with_suffix('.tmp');tmp.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')));tmp.replace(DEST);print(out['meta'])
if __name__=='__main__':run()
