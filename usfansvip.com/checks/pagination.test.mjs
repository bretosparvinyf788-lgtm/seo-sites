import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const records=JSON.parse(readFileSync(new URL('../dist/catalog.json',import.meta.url),'utf8'));
function setup(){
 const context=vm.createContext({URL,URLSearchParams,Intl,location:{origin:'https://usfansvip.com',pathname:'/spreadsheet/',search:''},document:{getElementById:()=>({})},localStorage:{getItem:()=>null,setItem:()=>{}},records});
 vm.runInContext(source.slice(0,source.indexOf("document.getElementById('languages').innerHTML=")),context);
 vm.runInContext('catalog=records',context);return context;
}
const cardIds=html=>[...html.matchAll(/class="card" href="\/product\/([^/?]+)\//g)].map(m=>m[1]);
test('each displayed category example finds its category in all 24 languages',()=>{
 const context=setup();
 for(const code of vm.runInContext('languages.map(x=>x[0])',context)){
  context.code=code;context.data=JSON.parse(readFileSync(new URL(`../dist/locales/${code}.json`,import.meta.url),'utf8'));
  vm.runInContext('lang=code;dictionary={[lang]:data}',context);
  const examples=vm.runInContext('searchExamples[lang]',context);
  for(const [index,category] of [0,1,3,6].entries()){
   context.product=records.find(p=>p.cat===category);context.term=examples[index];
   assert.equal(vm.runInContext('matchesSearch(product,term)',context),true,code+': '+examples[index]);
  }
  const html=vm.runInContext('search()',context);
  assert(html.includes(context.data['Shoes, T-shirts, hoodies, bags…']));
 }
});
test('all 6171 products occur exactly once across 129 pages',()=>{
 const context=setup(),ids=[];
 for(let page=1;page<=129;page++){
  context.location.search='?page='+page;
  const current=cardIds(vm.runInContext('listing()',context));
  assert.equal(current.length,page===129?27:48);
  assert.deepEqual(current,records.slice((page-1)*48,page*48).map(p=>p.id));ids.push(...current);
 }
 assert.equal(new Set(ids).size,6171);
});
test('page URLs preserve category, query, sort and language',()=>{
 const context=setup();context.location.pathname='/category/0/';context.location.search='?q=shoe+%26+bag&sort=low&lang=de&page=3';vm.runInContext('lang="de"',context);
 const url=new URL(vm.runInContext('pageUrl(7)',context),'https://usfansvip.com');
 assert.equal(url.pathname,'/category/0/');assert.equal(url.searchParams.get('q'),'shoe & bag');assert.equal(url.searchParams.get('sort'),'low');assert.equal(url.searchParams.get('lang'),'de');assert.equal(url.searchParams.get('page'),'7');
 assert.equal(new URL(vm.runInContext('pageUrl(1)',context),'https://usfansvip.com').searchParams.has('page'),false);
});
test('category search submissions retain category, sorting and language and reset the page',()=>{
 const context=setup();context.location.pathname='/category/3/';context.location.search='?sort=high&page=7';
 vm.runInContext('lang="zh-CN";draftQuery="卫衣"',context);
 const html=vm.runInContext('search()',context);
 assert(html.includes('action="/category/3/"'));
 assert(html.includes('name="sort" value="high"'));
 assert(html.includes('name="lang" value="zh-CN"'));
 assert(!html.includes('name="page"'));
});
test('localized category queries keep the same filtered products after a language change',()=>{
 const context=setup();context.term='卫衣';
 for(const code of vm.runInContext('languages.map(x=>x[0])',context)){
  context.code=code;context.data=JSON.parse(readFileSync(new URL(`../dist/locales/${code}.json`,import.meta.url),'utf8'));
  vm.runInContext('lang=code;dictionary={[lang]:data}',context);
  for(const product of records.filter(p=>p.cat===3)){context.product=product;assert(vm.runInContext('matchesSearch(product,term)',context),code+': '+product.id)}
 }
});
test('invalid pages, exact-ID results and empty results remain usable',()=>{
 const context=setup();
 assert.equal(vm.runInContext('pageState(6171,"99999").page',context),129);
 for(const raw of ['0','-1','1.5','abc','']){context.raw=raw;assert.equal(vm.runInContext('pageState(6171,raw).page',context),1)}
 context.location.search='?q=7939180544&page=99';assert.deepEqual(cardIds(vm.runInContext('listing()',context)),['7939180544']);
 context.location.search='?q=not-found-0000000000&page=99';const html=vm.runInContext('listing()',context);assert.equal(cardIds(html).length,0);assert(!html.includes('id="pageSelect"'));
});
test('pagination labels and revised FAQ exist in all 24 locales',()=>{
 const context=setup(),answer=vm.runInContext('faqs.find(x=>x.id==="sort-more").a',context);
 const languages=vm.runInContext('languages.map(x=>x[0])',context);
 for(const code of languages){const dictionary=JSON.parse(readFileSync(new URL(`../dist/locales/${code}.json`,import.meta.url),'utf8'));for(const key of ['Previous','Next','Page','Pagination',answer])assert(dictionary[key],code+': '+key)}
});
