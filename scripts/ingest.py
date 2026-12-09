"""Refresh public business facts. No credentials or paid services required."""
import json, urllib.request, datetime, pathlib, re, hashlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCES={'companies':'https://yc-oss.github.io/api/companies/all.json','founders':'https://devasheeshg.github.io/yc-api/companies/all.json'}
def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'YCAtlas/1.0 public-directory-research'}),timeout=90) as r: return json.load(r)
def run():
    raw={k:fetch(v) for k,v in SOURCES.items()}
    primary={c['id']:c for c in raw['companies']}; enriched={c['id']:c for c in raw['founders']}
    if len(primary)<5000: raise ValueError('Unexpectedly small upstream response; preserving previous snapshot')
    out=[]
    for key,c in primary.items():
        match=re.search(r'(20\d{2})$',c.get('batch',''))
        if not match or int(match[1])>2026: continue
        e=enriched.get(key,{})
        founders=[]
        for f in e.get('founders',[]):
            if not f.get('full_name'): continue
            founders.append({k:f.get(k) or '' for k in ['user_id','full_name','title','founder_bio','linkedin_url','x_url']})
        item={k:c.get(k) for k in ['id','name','slug','former_names','website','all_locations','one_liner','long_description','team_size','industry','industries','tags','batch','status','isHiring','url']}
        item.update(year=int(match[1]),founders=founders,founder_source=e.get('url') or c['url'],country=e.get('country') or '',city=e.get('city') or '',year_founded=e.get('year_founded'),linkedin_url=e.get('linkedin_url') or '')
        out.append(item)
    now=datetime.datetime.now(datetime.timezone.utc).isoformat()
    payload={'meta':{'retrieved_at':now,'sources':SOURCES,'scope':'Publicly listed YC companies, batches through 2026. Default window: 2022–2026.','count':len(out),'sha256':hashlib.sha256(json.dumps(out,sort_keys=True).encode()).hexdigest()},'companies':out}
    dest=ROOT/'dist/data/companies.json';dest.parent.mkdir(parents=True,exist_ok=True)
    tmp=dest.with_suffix('.tmp');tmp.write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')));tmp.replace(dest)
    print(json.dumps({'companies':len(out),'recent':sum(c['year']>=2022 for c in out),'founder_records':sum(len(c['founders']) for c in out),'retrieved_at':now}))
if __name__=='__main__':run()
