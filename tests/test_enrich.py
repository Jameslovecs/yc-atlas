import importlib.util, json, pathlib, unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('enrich',ROOT/'scripts/enrich.py');enrich=importlib.util.module_from_spec(spec);spec.loader.exec_module(enrich)
class EnrichmentTests(unittest.TestCase):
    def test_origin_is_removed_when_supporting_bio_changes(self):
        companies=json.loads((ROOT/'dist/data/companies.json').read_text())['companies'];rules=json.loads((ROOT/'scripts/data/founder-origins-reviewed.json').read_text());rule=rules[0]
        for c in companies:
            if c['slug']==rule['source_company']:
                for f in c['founders']:
                    if str(f['user_id'])==rule['user_id']:f['founder_bio']='No geographic information supplied.'
        result=enrich.build_origins(companies)
        self.assertNotIn(rule['user_id'],result['origins']);self.assertIn(rule['user_id'],result['meta']['stale_ids'])
    def test_news_uses_exact_ids_and_rejects_invalid_urls_and_future_dates(self):
        companies=[{'id':1,'slug':'test'}]
        raw=[{'id':1,'news':[{'title':'Valid old announcement','url':'https://example.com/a','date':'Jun 9, 2022'},{'title':'Duplicate','url':'https://example.com/a','date':'Jun 9, 2022'},{'title':'Unsafe','url':'javascript:alert(1)','date':'Jun 9, 2022'},{'title':'Future','url':'https://example.com/future','date':'Jun 9, 2099'}]},{'id':2,'name':'test','news':[{'title':'Unrelated namesake','url':'https://other.example/a','date':'Jun 9, 2022'}]}]
        result=enrich.build_updates(companies,raw)
        self.assertEqual(len(result['news']['test']),1);self.assertEqual(result['news']['test'][0]['date'],'2022-06-09');self.assertEqual(result['meta']['news_links'],1)
