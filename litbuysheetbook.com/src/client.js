(()=>{'use strict';const d=JSON.parse(document.getElementById('site-data').textContent);const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};let saved=read('litbuy-sheetbook:saved',{});const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const langQuery=d.lang==='en'?'':'?lang='+d.lang;
const track=(name,params={})=>{if(typeof window.gtag==='function')window.gtag('event',name,params)};
document.addEventListener('click',event=>{
 const origin=event.target instanceof Element?event.target:null;const link=origin?.closest('a');if(!link)return;
 if(link.matches('a[href*="litbuy.com/register"][href*="inviteCode="]'))track('generate_lead',{link_url:link.href,link_text:(link.textContent||'').trim(),location:link.dataset.trackLocation||(link.classList.contains('join')?'header':'home_register_banner'),lead_source:'litbuy_registration'});
 if(link.dataset.trackEvent==='click_litbuy')track('click_litbuy',{link_url:link.href,link_text:(link.textContent||'').trim(),location:link.dataset.trackLocation,item_id:link.dataset.trackItemId,item_name:link.dataset.trackItemName,item_category:link.dataset.trackItemCategory,currency:link.dataset.trackCurrency,value:Number(link.dataset.trackValue||0)});
});
const trackedPurchase=document.querySelector('[data-track-event="click_litbuy"]');
if(trackedPurchase)track('view_item',{currency:trackedPurchase.dataset.trackCurrency||'USD',value:Number(trackedPurchase.dataset.trackValue||0),items:[{item_id:trackedPurchase.dataset.trackItemId,item_name:trackedPurchase.dataset.trackItemName,item_category:trackedPurchase.dataset.trackItemCategory,price:Number(trackedPurchase.dataset.trackValue||0),quantity:1}]});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(entries=>{document.documentElement.style.setProperty('--header-height',Math.ceil(entries[0].target.getBoundingClientRect().height)+'px');}).observe(document.querySelector('header'));
const currency=document.getElementById('currency');let rates=d.rates;const selected=read('litbuy-sheetbook:currency','USD');if([...currency.options].some(o=>o.value===selected))currency.value=selected;function price(){const c=currency.value||'USD',r=rates.rates[c]||1;document.getElementById('currency-label').textContent=c;document.querySelectorAll('[data-currency]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.currency===c)));document.querySelectorAll('[data-usd]').forEach(el=>{el.textContent=new Intl.NumberFormat(d.lang==='zh'?'zh-CN':d.lang,{style:'currency',currency:c}).format(Number(el.dataset.usd)*r)});const date=document.getElementById('rate-date');if(date)date.textContent=rates.date;}currency.addEventListener('change',()=>{write('litbuy-sheetbook:currency',currency.value);price()});price();
document.querySelectorAll('.language-picker a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const u=new URL(location.href),l=new URL(a.href).searchParams.get('lang');if(l)u.searchParams.set('lang',l);else u.searchParams.delete('lang');location.assign(u.href);}));
document.querySelectorAll('[data-currency]').forEach(b=>b.addEventListener('click',()=>{currency.value=b.dataset.currency;currency.dispatchEvent(new Event('change'));b.closest('details').open=false;}));
document.querySelectorAll('.picker').forEach(p=>p.addEventListener('toggle',()=>{if(p.open){document.querySelectorAll('.picker').forEach(other=>{if(other!==p)other.open=false;});p.style.setProperty('--picker-top',Math.round(p.querySelector('summary').getBoundingClientRect().bottom+7)+'px');}}));
document.addEventListener('click',e=>document.querySelectorAll('.picker[open]').forEach(p=>{if(!p.contains(e.target))p.open=false;}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.picker[open]').forEach(p=>{p.open=false;p.querySelector('summary').focus();});});
document.querySelector('.menu-toggle').addEventListener('click',e=>{const nav=document.querySelector('.nav');const open=nav.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open));e.currentTarget.textContent=open?'×':'☰'});
document.getElementById('sort')?.addEventListener('change',e=>e.target.form.requestSubmit());
function updateSaved(){renderHomeSaved();document.querySelectorAll('[data-save]').forEach(b=>{const on=!!saved[b.dataset.save];b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?d.ui.unsave:d.ui.save)+(b.closest('.desk-saved-row')?' · '+b.closest('.desk-saved-row').querySelector('a').textContent:''))})}
function renderSaved(){let box=document.getElementById('saved-grid');if(!box)return;const ids=Object.keys(saved);if(!ids.length){box.innerHTML='<p class="empty">'+d.ui.nothing+'</p>';return}box.innerHTML=ids.map(id=>{const p=d.snapshot.find(x=>x.id===id)||saved[id];return '<article class="product" data-id="'+esc(id)+'"><a class="product-media" href="/product/'+esc(id)+langQuery+'"><img src="'+esc(p.cover||p.image)+'" alt="'+esc(title(p,d.lang))+'" loading="lazy"></a><button class="bookmark active" data-save="'+esc(id)+'" aria-label="'+d.ui.unsave+'" aria-pressed="true">−</button><div class="product-meta">'+esc(d.categories[p.category-2]||'')+'</div><h3><a href="/product/'+esc(id)+langQuery+'">'+esc(title(p,d.lang))+'</a></h3><span class="money" data-usd="'+Number(p.price)+'"></span></article>'}).join('');price()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(!b)return;const id=b.dataset.save;if(saved[id])delete saved[id];else {const el=b.closest('[data-product]');const p=el?JSON.parse(el.dataset.product):d.snapshot.find(p=>p.id===id);if(p)saved[id]={...p,displayTitle:el?.querySelector('h3')?.textContent||p.displayTitle,displayCategory:el?.querySelector('.product-meta')?.textContent||p.displayCategory}}write('litbuy-sheetbook:saved',saved);updateSaved();renderSaved()});updateSaved();renderSaved();

// The homepage shelf reflects the same browser-local bookmarks as /saved.
function renderHomeSaved(){
 const box=document.getElementById('home-saved-preview');if(!box)return;
 const entries=Object.entries(saved).filter(([,p])=>p&&typeof p==='object');
 document.getElementById('home-saved-count').textContent=String(entries.length);
 document.getElementById('home-saved-empty').hidden=entries.length>0;box.hidden=entries.length===0;
 let cents=0;
 box.innerHTML=entries.map(([id,stored])=>{
  const p=d.snapshot.find(x=>String(x.id)===id)||stored;
  if(Number.isFinite(Number(p.price))&&Number(p.price)>=0)cents+=Math.round(Number(p.price)*100);
  return '<div class="desk-saved-row"><a href="/product/'+encodeURIComponent(id)+langQuery+'"><img src="'+esc(p.cover||p.image)+'" alt="" loading="lazy"><span>'+esc(title(p,d.lang))+'</span></a><button type="button" data-save="'+esc(id)+'" aria-label="'+esc(d.ui.unsave+' · '+title(p,d.lang))+'" aria-pressed="true">×</button></div>';
 }).join('');
 const total=document.getElementById('shortlist-total');if(total){total.dataset.usd=String(cents/100);price();}
}
// End homepage shelf.

// Recent history stores only products actually opened, with no invented activity.
const recentKey='litbuy-sheetbook:recent';
function readRecent(){const list=read(recentKey,[]);return Array.isArray(list)?list.filter(p=>p&&/^\d+$/.test(String(p.id))).slice(0,8):[];}
function renderRecent(){
 const box=document.getElementById('recent-products');if(!box)return;
 const items=readRecent();document.getElementById('recent-empty').hidden=items.length>0;
 document.getElementById('clear-recent').hidden=items.length===0;
 box.innerHTML=items.slice(0,4).map(stored=>{const p=d.snapshot.find(x=>String(x.id)===String(stored.id))||stored;return '<a class="recent-item" href="/product/'+encodeURIComponent(p.id)+langQuery+'"><img src="'+esc(p.cover||p.image)+'" alt="" loading="lazy"><span>'+esc(title(p,d.lang))+'</span></a>';}).join('');
}
const viewed=document.querySelector('[data-recent-product]');
if(viewed){try{const p=JSON.parse(viewed.dataset.recentProduct);if(p&&/^\d+$/.test(String(p.id)))write(recentKey,[p,...readRecent().filter(x=>String(x.id)!==String(p.id))].slice(0,8));}catch{}}
document.getElementById('clear-recent')?.addEventListener('click',()=>{write(recentKey,[]);renderRecent();});
window.addEventListener('pageshow',()=>{saved=read('litbuy-sheetbook:saved',{});updateSaved();renderRecent();});
renderRecent();
// End recent history.


document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.catalog-layout .grid')?.classList.toggle('list-view',b.dataset.view==='list');document.querySelectorAll('[data-view]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))})}));
const dialog=document.getElementById('photo-dialog');
let photoGroup=[],photoIndex=0,sellerPhotos=[],sellerIndex=0;
const gallery=document.querySelector('[data-gallery-product]');
function showSeller(i){sellerIndex=Math.max(0,Math.min(sellerPhotos.length-1,i));const src=sellerPhotos[sellerIndex];const main=gallery.querySelector('#seller-main');main.src=src;main.parentElement.href=src;gallery.querySelector('.gallery-count').textContent=(sellerIndex+1)+' / '+sellerPhotos.length;gallery.querySelectorAll('[data-seller-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.sellerIndex)===sellerIndex)));gallery.querySelector('.gallery-prev').disabled=sellerIndex===0;gallery.querySelector('.gallery-next').disabled=sellerIndex===sellerPhotos.length-1;}
if(gallery){const fallbackSrc=gallery.querySelector('#seller-main').src;const fail=()=>{sellerPhotos=[];const main=gallery.querySelector('#seller-main');if(main.src!==fallbackSrc)main.src=fallbackSrc;main.parentElement.href=fallbackSrc;gallery.querySelector('.seller-thumbs').replaceChildren();gallery.querySelectorAll('.gallery-count,.gallery-prev,.gallery-next,.gallery-help').forEach(x=>x.classList.add('hidden'));gallery.querySelector('.gallery-message').textContent=d.gallery[2];};(gallery.dataset.media&&gallery.dataset.media!=='null'?Promise.resolve(JSON.parse(gallery.dataset.media)):fetch('/api/gallery?id='+encodeURIComponent(gallery.dataset.galleryProduct)).then(r=>{if(!r.ok)throw Error();return r.json();})).then(data=>{const valid=x=>{try{const u=new URL(x);return u.protocol==='https:'&&u.hostname==='si.geilicdn.com';}catch{return false;}};sellerPhotos=[...new Set(data.images||[])].filter(valid);if(!sellerPhotos.length)throw Error();gallery.querySelector('.seller-thumbs').innerHTML=sellerPhotos.map((src,i)=>'<button type="button" data-seller-index="'+i+'" aria-label="'+esc(d.ui.photo)+' '+(i+1)+'" aria-pressed="false"><img src="'+esc(src)+'" alt="" loading="lazy"></button>').join('');gallery.querySelector('.gallery-message').textContent=sellerPhotos.length===1?d.gallery[3]:d.gallery[0];gallery.querySelector('.gallery-help').classList.remove('hidden');gallery.querySelectorAll('.gallery-count,.gallery-prev,.gallery-next').forEach(x=>x.classList.toggle('hidden',sellerPhotos.length===1));const main=gallery.querySelector('#seller-main');main.addEventListener('error',fail,{once:true});showSeller(0);}).catch(fail);
gallery.querySelector('.seller-thumbs').addEventListener('click',e=>{const b=e.target.closest('[data-seller-index]');if(b)showSeller(Number(b.dataset.sellerIndex));});gallery.querySelector('.gallery-prev').addEventListener('click',()=>showSeller(sellerIndex-1));gallery.querySelector('.gallery-next').addEventListener('click',()=>showSeller(sellerIndex+1));}
const showPhoto=()=>{const a=photoGroup[photoIndex];const img=dialog.querySelector('img');img.src=a.src;img.alt=a.alt;document.getElementById('photo-count').textContent=(photoIndex+1)+' / '+photoGroup.length;document.getElementById('photo-kind').textContent=a.kind?.startsWith('guide-')?a.alt:a.kind==='qc'?d.ui.qc:d.ui.gallery;dialog.querySelector('[data-photo-prev]').disabled=photoIndex===0;dialog.querySelector('[data-photo-next]').disabled=photoIndex===photoGroup.length-1;};
const movePhoto=delta=>{photoIndex=Math.max(0,Math.min(photoGroup.length-1,photoIndex+delta));showPhoto();};
document.addEventListener('click',e=>{const a=e.target.closest('[data-photo]');if(!a)return;e.preventDefault();if(a.dataset.gallery==='product'&&sellerPhotos.length){photoGroup=sellerPhotos.map(src=>({src,alt:d.gallery[0],kind:'product'}));photoIndex=sellerIndex;}else{const anchors=[...document.querySelectorAll('[data-photo]')].filter(x=>x.dataset.gallery===a.dataset.gallery);photoGroup=anchors.map(x=>({src:x.href,alt:x.querySelector('img')?.alt||d.ui.photo,kind:x.dataset.gallery}));photoIndex=anchors.indexOf(a);}showPhoto();dialog.showModal();});
dialog.querySelector('[data-photo-close]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-photo-prev]').addEventListener('click',()=>movePhoto(-1));dialog.querySelector('[data-photo-next]').addEventListener('click',()=>movePhoto(1));dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();movePhoto(e.key==='ArrowLeft'?-1:1);}});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.querySelector('[data-copy-source]')?.addEventListener('click',async e=>{const box=e.currentTarget.closest('.source-link');try{await navigator.clipboard.writeText(e.currentTarget.dataset.copySource);box.querySelector('.copy-status').textContent=d.detail[1];}catch{box.querySelector('.copy-status').textContent=d.detail[2];const input=box.querySelector('input');input.classList.remove('hidden');input.focus();input.select();}});
fetch('/api/rates').then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{if(x.base==='USD'&&x.rates?.EUR&&x.date>=rates.date){rates=x;rates.rates.USD=1;price()}}).catch(()=>{});

})();
