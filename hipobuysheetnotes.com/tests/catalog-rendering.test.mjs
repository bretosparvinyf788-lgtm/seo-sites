import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../dist/_worker.js';

const origin='https://hipobuysheetnotes.com';
const catalog='<a href="/?tid=6" class="filter-option">Pants</a><a href="/?aid=123" class="product-card"><img src="/uploads/test.jpg"><h3 class="product-title">Stussy Shorts</h3><span class="price">$12.00</span></a>共 <strong>2</strong> 页 <strong>100</strong> 条';
const detail='<h1 class="product-title">Stussy Shorts</h1><img id="mainImage" src="/uploads/test.jpg"><span class="current-price price">$12.00</span><a href="https://hipobuy.com/product/weidian/7754708483?inviteCode=7INJEO667">Buy</a>';

test('catalog HTML exposes translated links, distinct titles, page navigation and the exact purchase destination',async()=>{
 const original=globalThis.fetch;let upstream;
 globalThis.fetch=async value=>{upstream=new URL(value);return new Response(upstream.searchParams.has('aid')?detail:catalog)};
 try{
  const response=await app.fetch(new Request(origin+'/category/6?page=2&lang=fr&sort=price_asc'));
  const fullHtml=await response.text();const html=fullHtml.match(/<div id="app">([\s\S]*?)<script/)[1];
  assert.equal(response.status,200);
  assert.match(html,/<h1>Pantalons — Page 2<\/h1>/);
  assert.match(html,/href="\/product\/123\?lang=fr"/);
  assert.match(html,/Short/);
  assert.equal(upstream.searchParams.get('sort'),'price');
  assert.equal(upstream.searchParams.get('sort_asc'),'asc');
  assert.equal(upstream.searchParams.get('page'),'2');
  const product=await app.fetch(new Request(origin+'/product/123'));
  const full=await product.text();const content=full.match(/<div id="app">([\s\S]*?)<script/)[1];
  assert.match(content,/<h1>Stussy Shorts<\/h1>/);
  assert.match(content,/https:\/\/hipobuy.com\/product\/weidian\/7754708483\?inviteCode=7INJEO667/);
  assert.equal((await app.fetch(new Request(origin+'/category/6?page=3'))).status,404);
  assert.equal((await app.fetch(new Request(origin+'/category/999'))).status,404);
 }finally{globalThis.fetch=original;}
});

test('upstream outages serve paginated category and search results from the saved catalog',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('offline')};
 try{
  const first=await app.fetch(new Request(origin+'/products'));
  assert.equal(first.status,200);
  assert.match(await first.text(),/class="product-card"/);
  const filtered=await app.fetch(new Request(origin+'/api/catalog?category=6&page=2'));
  const data=await filtered.json();
  assert.equal(data.partial,true);
  assert.equal(data.page,2);
  assert.ok(data.totalPages>2);
  assert.equal(data.products.length,50);
  assert.ok(data.products.every(item=>item.categoryId===6));
  const search=await app.fetch(new Request(origin+'/api/catalog?q=7916152524'));
  assert.equal((await search.json()).products[0].id,'4811');
  const later=await app.fetch(new Request(origin+'/products?page=2'));
  assert.equal(later.status,200);
  assert.match(await later.text(),/class="product-card"/);
  const detail=await app.fetch(new Request(origin+'/product/4811'),{BUILD_STATIC:true});
  assert.equal(detail.status,200);
  assert.match(await detail.text(),/hipobuy\.com\/product\/weidian\/7916152524/);
 }finally{globalThis.fetch=original;}
});
