"""Build cited origin evidence and import directory-linked company news. No paid APIs."""
import argparse, datetime, json, pathlib, urllib.request
from zoneinfo import ZoneInfo
ROOT = pathlib.Path(__file__).resolve().parents[1]
NEWS_SOURCE = 'https://devasheeshg.github.io/yc-api/companies/all.json'

def clean(value):
    return ' '.join(str(value or '').split())

def news_date(value):
    value = clean(value)
    for pattern in ('%b %d, %Y', '%B %d, %Y', '%Y-%m-%d'):
        try: return datetime.datetime.strptime(value, pattern).date().isoformat()
        except ValueError: pass
    return ''

def write_json(name, data):
    dest = ROOT / 'dist/data' / name
    tmp = dest.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    tmp.replace(dest)

def build_origins(companies):
    reviewed = json.loads((ROOT/'scripts/data/founder-origins-reviewed.json').read_text())
    origins, stale = {}, []
    by_slug = {c['slug']: c for c in companies}
    for entry in reviewed:
        company = by_slug.get(entry['source_company'])
        founder = next((f for f in (company or {}).get('founders', []) if str(f['user_id']) == entry['user_id']), None)
        # A changed biography never silently inherits an old origin assignment.
        if not founder or clean(entry['evidence']).casefold() not in clean(founder['founder_bio']).casefold():
            stale.append(entry['user_id'])
            continue
        origins[entry['user_id']] = {**entry, 'basis': 'explicit_origin'}
    return {'origins': origins, 'meta': {'reviewed_at': '2026-12-09', 'reviewed_records': len(reviewed), 'valid_records': len(origins), 'stale_ids': stale, 'method': 'Manually reviewed, explicit birthplace, childhood or originally-from statements in public founder biographies. Countries/regions are geographic normalizations, not nationality. No inference from names, schools, employers or company location.'}}

def build_updates(companies, raw):
    by_id = {c['id']: c for c in raw}
    result = {}
    for c in companies:
        found, seen = [], set()
        for row in by_id.get(c['id'], {}).get('news', []):
            url, title = clean(row.get('url')), clean(row.get('title'))
            if not url.startswith(('https://', 'http://')) or not title or url in seen: continue
            date = news_date(row.get('date'))
            # Source date is not an event-completion date. Future-dated headlines are omitted.
            if date and date > datetime.datetime.now(ZoneInfo('America/Los_Angeles')).date().isoformat(): continue
            seen.add(url)
            found.append({'title': title[:500], 'url': url, 'date': date, 'date_label': clean(row.get('date')), 'source': 'directory_link'})
        found.sort(key=lambda row: row['date'], reverse=True)
        if found: result[c['slug']] = found
    slugs={c['slug'] for c in companies}
    milestones = {slug:entry for slug,entry in json.loads((ROOT/'scripts/data/company-milestones.json').read_text()).items() if slug in slugs}
    return {'news': result, 'milestones': milestones, 'meta': {'retrieved_at': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'source': NEWS_SOURCE, 'companies_with_news': len(result), 'news_links': sum(map(len, result.values())), 'reviewed_companies': len(milestones), 'method': 'News titles, dates and links attached to the corresponding company ID in the directory mirror. Linked articles are not all individually verified; publication dates do not establish completion of a deal or current operating status.'}}

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--origins-only',action='store_true');args=parser.parse_args()
    companies=json.loads((ROOT/'dist/data/companies.json').read_text())['companies']
    geo=build_origins(companies);write_json('geography.json',geo)
    print(json.dumps({'mapped_origins':len(geo['origins']),'stale_origins':len(geo['meta']['stale_ids'])}))
    if args.origins_only:return
    request=urllib.request.Request(NEWS_SOURCE,headers={'User-Agent':'YCAtlas/1.2 public-directory-research'})
    with urllib.request.urlopen(request,timeout=90) as response:raw=json.load(response)
    if len(raw)<5000:raise ValueError('Unexpectedly small news source; preserving prior news snapshot')
    updates=build_updates(companies,raw);write_json('developments.json',updates)
    print(json.dumps(updates['meta']))

if __name__=='__main__':main()
