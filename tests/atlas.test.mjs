import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {safeURL,filterCompanies} from '../dist/core.mjs';
import {founderGeography,selectMapPeople,geographyExport,projectBrief,developmentItems,developmentFilter,mapViewBox} from '../dist/atlas.mjs';
import {setLanguage} from '../dist/i18n.mjs';
import {statusSummary} from '../dist/project-ui.mjs';
const read=name=>JSON.parse(readFileSync(new URL(`../dist/data/${name}.json`,import.meta.url)));
const {companies}=read('companies'),geo=read('geography'),updates=read('developments'),world=read('world');
const fixture=[{id:1,slug:'a',name:'A',country:'US',url:'https://example.com/a',all_locations:'New York',batch:'Summer 2023',founders:[{user_id:1,full_name:'Founder One',founder_bio:'Works in Paris. Went to MIT.'},{user_id:2,full_name:'Founder Two',founder_bio:'Born in Canada; grew up in France.'}]},{id:2,slug:'b',name:'B',country:'GB',url:'https://example.com/b',all_locations:'London',batch:'Winter 2024',founders:[{user_id:1,full_name:'Founder One',founder_bio:'Works in Paris. Went to MIT.'}]}];
const known={origins:{2:{countries:['CA','FR'],evidence:'Born in Canada; grew up in France.',source_url:'https://example.com/bio',reviewed:'2026-12-09'}}};
test('origin map deduplicates founders, keeps multiple origins, and never infers from schools or employers',()=>{
 const index=founderGeography(fixture,known,'origin');assert.equal(index.total,2);assert.equal(index.mapped,1);assert.equal(index.unknown,1);assert.equal(index.assignments,2);assert.deepEqual(index.ranked.map(r=>[r.code,r.count]),[['CA',1],['FR',1]]);assert.deepEqual(selectMapPeople(index,'unknown').map(f=>f.key),['1']);assert.equal(selectMapPeople(index,'CA').length,1);
});
test('company-base map keeps the same founder once per region and never relabels it as origin',()=>{
 const index=founderGeography([...fixture,fixture[0]],known,'base');assert.equal(index.total,2);assert.equal(index.mapped,2);assert.equal(index.ranked.find(r=>r.code==='US').count,2);assert.equal(index.ranked.find(r=>r.code==='GB').count,1);assert(index.people.flatMap(f=>f.records).every(r=>r.basis==='company_base'));
});
test('geography search and CSV respect selected region, evidence and unknowns',()=>{
 const index=founderGeography(fixture,known,'origin','',{});const rows=geographyExport(selectMapPeople(index,'FR'),'origin','FR');assert.equal(rows.length,1);assert.equal(rows[0].country_code,'FR');assert.equal(rows[0].source_url,'https://example.com/bio');assert.equal(geographyExport(selectMapPeople(index,'unknown'),'origin','unknown')[0].country_code,'');assert.equal(founderGeography(fixture,known,'origin','法国',{FR:'France 法国'}).mapped,1);
});
test('every mapped origin is supported by the exact public biography and source record',()=>{
 const bySlug=new Map(companies.map(c=>[c.slug,c]));const codes=new Set(world.countries.map(c=>c.code));
 assert.equal(geo.meta.valid_records,Object.keys(geo.origins).length);assert.equal(geo.meta.valid_records+geo.meta.stale_ids.length,geo.meta.reviewed_records);
 for(const [id,r]of Object.entries(geo.origins)){const company=bySlug.get(r.source_company);assert(company);const founder=company.founders.find(f=>String(f.user_id)===id);assert(founder);assert(founder.founder_bio.replace(/\s+/g,' ').toLowerCase().includes(r.evidence.toLowerCase()));assert.equal(r.source_url,company.founder_source);assert(safeURL(r.source_url));assert(r.countries.every(code=>codes.has(code)));assert.equal(new Set(r.countries).size,r.countries.length);}
});
test('coverage denominator is scoped, mapped plus unknown always equals all unique founders',()=>{
 for(const scope of ['recent','all'])for(const mode of ['origin','base']){const index=founderGeography(filterCompanies(companies,{scope}),geo,mode);assert.equal(index.mapped+index.unknown,index.total);assert.equal(index.people.length,new Set(index.people.map(f=>f.key)).size);for(const r of index.ranked)assert.equal(r.count,new Set(r.people.map(f=>f.key)).size);}
});
test('every company gets a sourced brief or an explicit unknown without inventing a product',()=>{
 for(const c of companies){const b=projectBrief(c,updates);assert(safeURL(b.source));if(!b.text)assert.equal(b.kind,'unknown');else assert(b.text.length<=280);}
 const fallback=projectBrief({url:'https://example.com',long_description:'A useful service. More promotional text.'});assert.equal(fallback.text,'A useful service.');assert.equal(fallback.kind,'excerpt');assert.equal(projectBrief({url:'https://example.com'}).kind,'unknown');assert.match(projectBrief(companies.find(c=>c.slug==='briefer'),updates,'zh').text,/数据/);
 const explanatory=projectBrief({url:'https://example.com',one_liner:'Build in a weekend. Scale to millions.',long_description:'Example is a database platform for developers. Promotional material.'});assert.equal(explanatory.text,'Example is a database platform for developers.');
});
test('reviewed acquisition does not silently overwrite directory state, publication dates stay distinct',()=>{
 const c=companies.find(c=>c.slug==='briefer');assert.equal(c.status,'Inactive');assert(updates.milestones.briefer.directory_conflict);assert.equal(developmentItems(c,updates).find(e=>e.reviewed).date,'2025-08-05');
 setLanguage('en');assert.match(statusSummary(c),/not established/);setLanguage('zh');assert.match(statusSummary(c),/尚未确认/);setLanguage('en');
});
test('news totals, company joins, links and ordering agree with the imported source manifest',()=>{
 assert.equal(Object.keys(updates.news).length,updates.meta.companies_with_news);assert.equal(Object.values(updates.news).flat().length,updates.meta.news_links);const slugs=new Set(companies.map(c=>c.slug));
 for(const [slug,items]of Object.entries(updates.news)){assert(slugs.has(slug));assert.equal(new Set(items.map(n=>n.url)).size,items.length);for(const n of items){assert(n.title&&safeURL(n.url));assert(!n.date||/^\d{4}-\d{2}-\d{2}$/.test(n.date));}assert.deepEqual(items.map(n=>n.date),items.map(n=>n.date).sort().reverse());}
 for(const [slug,m]of Object.entries(updates.milestones)){assert(slugs.has(slug));assert(m.explanation.en&&m.explanation.zh&&safeURL(m.explanation_source));for(const row of m.events)assert(row.en&&row.zh&&row.reviewed&&row.date&&safeURL(row.url));}
});
test('development coverage filters preserve explicit unknowns and separate reviewed milestones',()=>{
 const withReports=developmentFilter(companies,'news',updates);assert.equal(withReports.length,updates.meta.companies_with_news);const reviewed=developmentFilter(companies,'reviewed',updates);assert.equal(reviewed.length,Object.keys(updates.milestones).length);assert(developmentFilter(companies,'unreported',updates).every(c=>developmentItems(c,updates).length===0));
 const fake={slug:'x'};const merged=developmentItems(fake,{milestones:{x:{events:[{url:'https://www.example.com/a/',date:'2025-02-03'}]}},news:{x:[{url:'https://example.com/a',date:'2025-02-03'},{url:'https://example.com/b',date:'2026-01-01'}]}});assert.equal(merged.length,2);assert.equal(merged[0].date,'2026-01-01');
});
test('map basemap is self-hosted and view bounds remain finite under extreme zoom or pan',()=>{
 assert.equal(world.countries.length,new Set(world.countries.map(c=>c.code)).size);for(const c of world.countries){assert(c.path.startsWith('M'));assert(c.point.every(Number.isFinite));assert(!/[<>]/.test(c.path));}
 for(const args of [[1,500,240],[999,5000,-100],[-4,0,0],['bad',null,undefined]]){const [x,y,w,h]=mapViewBox(...args).split(' ').map(Number);assert([x,y,w,h].every(Number.isFinite));assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=1000.01&&y+h<=480.01);}
});
