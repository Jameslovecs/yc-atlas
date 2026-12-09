import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLanguage,resolveLanguage,t,batchLabel,localizeCase,normalizeQuery,zh,researchSearchText} from '../dist/i18n.mjs';
import {filterCompanies,companySearchText,toCSV,escapeHTML} from '../dist/core.mjs';
const read=name=>JSON.parse(readFileSync(new URL(`../dist/data/${name}.json`,import.meta.url)));
const cases=read('cases'), translations=read('cases.zh');
test('language selection respects shared URLs, saved preferences and browser locale',()=>{
 assert.equal(resolveLanguage('en','zh','zh-CN'),'en');
 assert.equal(resolveLanguage('zh-CN','en','en-US'),'zh');
 assert.equal(resolveLanguage(null,'zh','en'),'zh');
 assert.equal(resolveLanguage('unsupported',null,'zh-TW'),'zh');
 assert.equal(resolveLanguage(null,null,'fr-FR'),'en');
 assert.equal(resolveLanguage('english','中文','de'),'en');
});
test('translated messages substitute values once and remain safe for HTML output',()=>{
 setLanguage('zh');assert.equal(t('Showing {from}–{to} of {total}',{from:1,to:24,total:3186}),'显示第 1–24 条，共 3186 条');
 assert.equal(t('Save {name}',{name:'{name} <script>'}),'收藏 {name} <script>');
 assert(!escapeHTML(t('Save {name}',{name:'<img onerror="x">'})).includes('<img'));
 assert.equal(t('constructor'),'constructor');
 setLanguage('en');assert.equal(t('Companies'),'Companies');
});
test('every reviewed account has a complete Chinese translation without overwriting source identity',()=>{
 assert.deepEqual(Object.keys(translations).sort(),cases.map(c=>c.id).sort());
 setLanguage('zh');for(const entry of cases){const before=JSON.stringify(entry);const translated=localizeCase(entry,translations);
  for(const field of ['title','summary','lesson','unknown'])assert(translated[field]&&translated[field]!==entry[field],`${entry.id}: ${field}`);
  assert(translated.author);assert.equal(translated.questions.length,entry.questions.length);
  for(const field of ['id','company','slug','year','batch','url','sourceTitle','reviewed','themes','additionalSources'])assert.deepEqual(translated[field],entry[field]);
  assert.equal(JSON.stringify(entry),before);
  assert(zh[entry.kind]);for(const theme of entry.themes)assert(zh[theme==='Hiring'?'Hiring theme':theme]);
 }
 const malicious={...translations,[cases[0].id]:{...translations[cases[0].id],url:'https://wrong.example',company:'Different'}};
 assert.equal(localizeCase(cases[0],malicious).url,cases[0].url);
 assert.equal(localizeCase(cases[0],malicious).company,cases[0].company);
 setLanguage('en');assert.equal(localizeCase(cases[0],translations),cases[0]);
});
test('batch display changes only the label and retains founder-account qualification',()=>{
 setLanguage('zh');assert.equal(batchLabel('Summer 2023 · founder account'),'2023 年夏季批次 · 据创始人自述');
 setLanguage('en');assert.equal(batchLabel('Summer 2023'),'Summer 2023');
});
test('Chinese industry search finds the same records before and after indexing',()=>{
 const {companies}=read('companies');
 for(const [chinese,english] of [['人工智能','AI'],['企业服务','B2B'],['金融科技','Fintech'],['开发者工具','Developer Tools']]){
  const state={scope:'recent',q:normalizeQuery(chinese)};
  const rows=filterCompanies(companies,state);assert(rows.length>0);
  assert.deepEqual(rows.map(c=>c.slug),filterCompanies(companies,{...state,q:english}).map(c=>c.slug));
  assert.deepEqual(rows.map(c=>c.slug),filterCompanies(companies.map(c=>({...c,searchText:companySearchText(c)})),state).map(c=>c.slug));
 }
});
test('Chinese research exports retain Unicode and original source URLs',()=>{
 setLanguage('zh');const c=localizeCase(cases[0],translations);const csv=toCSV([{company:c.company,summary:c.summary,source_url:c.url}]);
 assert(csv.startsWith('\ufeff'));assert(csv.includes(translations[c.id].summary));assert(csv.includes(cases[0].url));
 setLanguage('en');
});

test('research search returns the same bilingual theme results in both UI languages',()=>{
 const find=q=>cases.filter(c=>researchSearchText(c,translations).includes(q)).map(c=>c.id).sort();
 setLanguage('zh');const chinese=find('共识');assert.equal(chinese.length,3);
 setLanguage('en');assert.deepEqual(find('共识'),chinese);assert.deepEqual(find('co-founder alignment'),chinese);
 assert(find('算法原因').includes('tutorspree'));
});
