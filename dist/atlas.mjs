import {founderIndex,founderKey} from './core.mjs';

export function projectBrief(company, developments={}, language='en') {
  const editorial=developments.milestones?.[company.slug];
  if(editorial?.explanation?.[language])return {text:editorial.explanation[language],source:editorial.explanation_source,kind:'reviewed',language};
  const clean=value=>String(value||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  const description=clean(company.long_description).split(/(?<=[.!?])\s+(?=[A-Z])/)[0];
  let text=clean(company.one_liner),kind='tagline';
  // Prefer an explanatory opening sentence over slogans such as ‘Scale to millions’.
  if(description&&(!text||/\b(?:is|are|helps?|offers?|provides?|enables?|platform|software|service|automates?)\b/i.test(description))){text=description;kind='excerpt';}
  if(!text)return {text:'',source:company.url,kind:'unknown',language:'original'};
  if(text.length>280){const cut=text.slice(0,277);text=cut.slice(0,Math.max(180,cut.lastIndexOf(' ')))+'…';}
  return {text,source:company.url,kind,language:'original'};
}

export function developmentItems(company, developments={}) {
  const reviewed=(developments.milestones?.[company.slug]?.events||[]).map(event=>({...event,reviewed:true}));
  const urlKey=value=>{try{const u=new URL(value);return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'');}catch{return value;}};
  const urls=new Set(reviewed.map(event=>urlKey(event.url))); 
  const news=(developments.news?.[company.slug]||[]).filter(event=>!urls.has(urlKey(event.url))).map(event=>({...event,reviewed:false}));
  return [...reviewed,...news].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||Number(b.reviewed)-Number(a.reviewed));
}

export function developmentFilter(companies, mode, developments={}) {
  if(mode==='news')return companies.filter(c=>(developments.news?.[c.slug]?.length||0)>0);
  if(mode==='reviewed')return companies.filter(c=>(developments.milestones?.[c.slug]?.events?.length||0)>0);
  if(mode==='unreported')return companies.filter(c=>!developmentItems(c,developments).length);
  return companies;
}

export function founderGeography(companies, geography={}, mode='origin', query='', names={}) {
  let people=founderIndex(companies).map(founder=>{
    const evidence=geography.origins?.[founderKey(founder)];
    let records=[];
    if(mode==='origin'&&evidence)records=evidence.countries.map(country=>({country,basis:'explicit_origin',evidence:evidence.evidence,source_url:evidence.source_url,reviewed:evidence.reviewed}));
    if(mode==='base'){
      const seen=new Set();
      for(const c of founder.companies){if(!/^[A-Z]{2}$/.test(c.country||'')||seen.has(c.country))continue;seen.add(c.country);records.push({country:c.country,basis:'company_base',evidence:[c.name,c.all_locations].filter(Boolean).join(' · '),source_url:c.url,reviewed:''});}
    }
    return {...founder,key:founderKey(founder),records};
  });
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if(terms.length)people=people.filter(f=>terms.every(term=>[f.full_name,f.founder_bio,...f.companies.flatMap(c=>[c.name,c.one_liner,c.industry,...(c.tags||[])]),...f.records.flatMap(r=>[r.country,names[r.country],r.evidence])].join(' ').toLowerCase().includes(term)));
  const countries=new Map();
  for(const person of people)for(const r of person.records){if(!countries.has(r.country))countries.set(r.country,{code:r.country,people:[]});countries.get(r.country).people.push(person);}
  const ranked=[...countries.values()].map(r=>({...r,count:r.people.length})).sort((a,b)=>b.count-a.count||a.code.localeCompare(b.code));
  const mapped=people.filter(f=>f.records.length).length;
  return {people,ranked,total:people.length,mapped,unknown:people.length-mapped,assignments:ranked.reduce((sum,r)=>sum+r.count,0)};
}

export function selectMapPeople(index,country='') {
  if(country==='unknown')return index.people.filter(f=>!f.records.length);
  return index.people.filter(f=>country?f.records.some(r=>r.country===country):f.records.length);
}

export function geographyExport(people,mode,country='') {
  return people.flatMap(f=>{
    let records=f.records.filter(r=>!country||country==='unknown'||r.country===country);
    if(!records.length)records=[{country:'',basis:mode==='base'?'company_base':'explicit_origin',evidence:'No mapped evidence',source_url:''}];
    return records.map(r=>({founder:f.full_name,founder_id:f.key,country_code:r.country,location_basis:r.basis,evidence:r.evidence,source_url:r.source_url,reviewed:r.reviewed||'',companies:f.companies.map(c=>c.name).join('; '),batches:f.companies.map(c=>c.batch).join('; ')}));
  });
}

export function mapViewBox(zoom=1,x=500,y=240) {
  zoom=Math.max(1,Math.min(5,Number(zoom)||1));const width=1000/zoom,height=480/zoom;
  const left=Math.max(0,Math.min(1000-width,(Number(x)||500)-width/2));
  const top=Math.max(0,Math.min(480-height,(Number(y)||240)-height/2));
  return `${left} ${top} ${width} ${height}`;
}
