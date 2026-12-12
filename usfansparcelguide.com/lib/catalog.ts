export type Product = { id: string; title: string; originalTitle: string; image: string; price: number; category: number; sourceUrl: string; gallery?: string[]; qc?: string[]; buy?: string; marketplaceUrl?: string; sourceReferences?: string[]; gallerySource?: 'weidian' };
export const SOURCE = 'https://www.kakobuymake.com';
export const REGISTER = 'https://usfans.com/register?ref=T2JMMC';
export const SITE = 'https://usfansparcelguide.com';
export const categories = [
 { id: 2, slug: 'shoes', en: 'Shoes & slippers', zh: '鞋子与拖鞋', icon: 'shoe' },
 { id: 3, slug: 't-shirts', en: 'T-shirts', zh: 'T恤', icon: 'shirt' },
 { id: 4, slug: 'clothing', en: 'Fashion clothing', zh: '时尚服装', icon: 'clothes' },
 { id: 5, slug: 'hoodies', en: 'Hoodies', zh: '卫衣', icon: 'hoodie' },
 { id: 6, slug: 'pants', en: 'Pants & trousers', zh: '裤子', icon: 'pants' },
 { id: 7, slug: 'belts', en: 'Belts', zh: '腰带', icon: 'belt' },
 { id: 8, slug: 'bags', en: 'Bags', zh: '包袋', icon: 'bag' },
 { id: 9, slug: 'perfume', en: 'Perfume', zh: '香水', icon: 'perfume' },
 { id: 10, slug: 'electronics', en: 'Electronics', zh: '电子产品', icon: 'electronics' },
 { id: 11, slug: 'accessories', en: 'Other finds', zh: '其他商品', icon: 'other' },
];
export function decode(s = '') { return s.replace(/&(?:amp|quot|#39|lt|gt|nbsp);|&#(?:x[0-9a-f]+|\d+);/gi, m => { const names: Record<string,string> = {'&amp;':'&','&quot;':'"','&#39;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' '}; if(names[m.toLowerCase()]) return names[m.toLowerCase()]; const n = m.startsWith('&#x') ? parseInt(m.slice(3,-1),16) : parseInt(m.slice(2,-1),10); return Number.isFinite(n) && n < 0x110000 ? String.fromCodePoint(n) : ''; }); }
const clean = (s='') => decode(s.replace(/<[^>]*>/g,'').trim());
const capture = (s:string,re:RegExp) => s.match(re)?.[1] || '';
function image(s:string) { try { const u = new URL(decode(s), SOURCE); return ['kakobuymake.com','www.kakobuymake.com'].includes(u.hostname) && u.pathname.startsWith('/uploads/') ? u.href : ''; } catch { return ''; } }
export function inferCategory(title:string) { if(/内裤|短裤|长裤|牛仔裤|卫裤|trousers|\bshorts?\b(?![ -]?sleeve)|jeans/i.test(title) && !/套装/.test(title)) return 6; if(/鞋|slipper|sneaker|spez|gel-nyc/i.test(title)) return 2; if(/卫衣|hoodie/i.test(title)) return 5; if(/T-Shirt|T恤|短袖|球衣|tee/i.test(title)) return 3; if(/腰带|皮带|belt/i.test(title)) return 7; if(/包|wallet|bag/i.test(title)) return 8; if(/香水|perfume/i.test(title)) return 9; if(/耳机|手机|electronics|headphone/i.test(title)) return 10; if(/服|夹克|套装|衬衫|clothing|jacket/i.test(title)) return 4; return 11; }
export function englishTitle(raw:string, category:number) {
 const text=raw.replace(/^DJ[-—]*/i,'').replace(/(?:reptz\d+|repai|OMGBUY|jump\d+[a-z]?|phbsy|phb\d+|HD-mryp\d+|mryp\d+|OMG)(?:[-—]*)/gi,'').trim();
 if(/TECH\s*F[LI]EECE/i.test(text)) return 'TECH FLEECE jacket & pants set';
 if(/Gel-NYC/i.test(text)) return 'GEL-NYC sneakers';
 if(/Hanes.*Boxer/i.test(text)) return 'Hanes boxer briefs';
 const latin=(text.match(/[A-Za-z][A-Za-z0-9 .&’'-]*/g)||[]).map(s=>s.trim()).filter(s=>s.length>2 && !/^(?:TOP|RT|SS|With box|brand|men|Batch)$/i.test(s)).join(' ').replace(/\s+/g,' ').slice(0,65);
 const noun:Record<number,string>={2:/拖鞋|slipper/i.test(text)?'Slippers':'Sneakers',3:/球衣|足球/i.test(text)?'Football shirt':'T-shirt',4:/套装/.test(text)?'Clothing set':/夹克/.test(text)?'Jacket':'Clothing',5:/拉链|开衫|zip/i.test(text)?'Zip-up hoodie':'Hoodie',6:/内裤/.test(text)?'Boxer briefs':/短裤|\bshorts?\b/i.test(text)?'Shorts':/牛仔|jeans/i.test(text)?'Jeans':'Trousers',7:'Belt',8:/钱包|wallet/i.test(text)?'Wallet':'Bag',9:'Perfume',10:'Electronics',11:/墨镜|太阳镜/.test(text)?'Sunglasses':/眼镜/.test(text)?'Eyeglass frames':/腕表/.test(text)?'Watch':'Accessory'};
 if(latin && /[a-z]{3}/i.test(latin) && !/^(Fashion|Casual|quality|luxury brand)$/i.test(latin)) return latin.toLowerCase().includes(noun[category]?.toLowerCase()) ? latin : `${latin} ${noun[category] || 'Find'}`;
 const style=/水洗/.test(text)?'Washed ':/刺绣/.test(text)?'Embroidered ':/印花|图案/.test(text)?'Graphic ':/宽松/.test(text)?'Relaxed-fit ':'';
 return `${style}${noun[category] || 'Find'}`;
}
export function parseCatalog(html:string,category=0) {
 const products:Product[]=[];
 for(const m of html.matchAll(/<a\b[^>]*href="[^"]*[?&]aid=(\d+)[^"]*"[^>]*class="product-card[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)) {
  const b=m[2],originalTitle=clean(capture(b,/<h3\b[^>]*class="product-title"[^>]*>([\s\S]*?)<\/h3>/i));
  const img=image(capture(b,/<img\b[^>]*data-src="([^"]+)"/i)||capture(b,/<img\b[^>]*src="([^"]+)"/i));
  const price=Number(clean(capture(b,/<span\b[^>]*class="price"[^>]*>([\s\S]*?)<\/span>/i)).replace(/[^0-9.]/g,'')); const cid=category||inferCategory(originalTitle);
  if(img&&originalTitle&&!products.some(p=>p.id===m[1])) products.push({id:m[1],originalTitle,title:englishTitle(originalTitle,cid),image:img,price,category:cid,sourceUrl:`${SOURCE}/?m=home&c=View&a=index&aid=${m[1]}`});
 }
 const pages=html.match(/共\s*<strong>(\d+)<\/strong>\s*页\s*<strong>(\d+)<\/strong>\s*条/i);
 return {products,totalPages:pages?Number(pages[1]):1,totalItems:pages?Number(pages[2]):products.length};
}
export function parseDetail(html:string,id:string):Product {
 const originalTitle=clean(capture(html,/<h1\b[^>]*class="product-title"[^>]*>([\s\S]*?)<\/h1>/i)); const cover=image(capture(html,/<img\b[^>]*id="mainImage"[^>]*src="([^"]+)"/i));
 if(!originalTitle||!cover) throw new Error('Product unavailable');
 const block=capture(html,/<div\b[^>]*class="thumbnail-carousel"[^>]*>([\s\S]*?)<\/div>/i); const gallery=[...new Set([cover,...[...block.matchAll(/<img\b[^>]*src="([^"]+)"/gi)].map(m=>image(m[1]))].filter(Boolean))];
 const qc:string[]=[];for(const section of html.matchAll(/<(?:section|div)\b[^>]*(?:id|class)="[^"]*(?:qc[-_ ]?(?:photos|gallery)|quality[-_ ]?control)[^"]*"[^>]*>([\s\S]*?)<\/(?:section|div)>/gi)) for(const im of section[1].matchAll(/<img\b[^>]*(?:data-src|src)="([^"]+)"/gi)){const src=image(im[1]);if(src&&!qc.includes(src))qc.push(src);}
 let buy='';for(const m of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi))try{const u=new URL(decode(m[1]));if(['usfans.com','www.usfans.com'].includes(u.hostname)&&/^\/product\/\d+\/\d+$/.test(u.pathname)){u.searchParams.set('ref','T2JMMC');buy=u.href;break;}}catch{}
 const cat=inferCategory(originalTitle);const price=Number(clean(capture(html,/<span\b[^>]*class="current-price price"[^>]*>([\s\S]*?)<\/span>/i)).replace(/[^0-9.]/g,''));
 const itemId=buy.match(/\/product\/3\/(\d+)/)?.[1] || capture(decode(html),/weidian\.com\/item\.html\?itemID=(\d+)/i);
 return {id,originalTitle,title:englishTitle(originalTitle,cat),image:cover,price,category:cat,gallery:itemId?[]:[cover],sourceReferences:gallery,qc,buy,marketplaceUrl:itemId?`https://weidian.com/item.html?itemID=${itemId}`:undefined,sourceUrl:`${SOURCE}/?m=home&c=View&a=index&aid=${id}`};
}
export async function readSource(url:URL|string,timeout=15000) {
 let edgeCache:Cache|undefined;const key=new Request(String(url));
 try{if(typeof caches!=='undefined'){edgeCache=await caches.open('usfans-source-v1');const hit=await edgeCache.match(key);if(hit)return await hit.text();}}catch{}
 const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0','Accept':'text/html'},signal:AbortSignal.timeout(timeout),next:{revalidate:300}} as RequestInit); if(!r.ok) throw new Error('Catalog temporarily unavailable');const text=await r.text();if(text.length>3000000)throw new Error('Source too large');
 if(edgeCache)try{await edgeCache.put(key,new Response(text,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=300'}}));}catch{}
 return text;
}
const RECENT_PRODUCTS=[{"id":"5037","originalTitle":"Logo Shorts Collection","image":"https://kakobuymake.com/uploads/allimg/20261211/1-26121111314D42.jpg","price":35.78,"category":6},{"id":"5036","originalTitle":"Straight Leg Jeans Collection","image":"https://kakobuymake.com/uploads/allimg/20261211/1-261211113125547.jpg","price":37.28,"category":6},{"id":"5035","originalTitle":"Printed Short Sleeve Shirt","image":"https://kakobuymake.com/uploads/allimg/20261211/1-261211113114596.jpg","price":44.77,"category":4},{"id":"5034","originalTitle":"Brown Turtleneck Knit Sweater","image":"https://kakobuymake.com/uploads/allimg/20261211/1-261211113103196.jpg","price":65.58,"category":4},{"id":"5033","originalTitle":"Navy Crewneck Top","image":"https://kakobuymake.com/uploads/allimg/20261211/1-261211113040124.jpg","price":53.75,"category":4},{"id":"5032","originalTitle":"Long Sleeve Crewneck Top","image":"https://kakobuymake.com/uploads/allimg/20261211/1-2612111130295J.jpg","price":32.79,"category":4},{"id":"5031","originalTitle":"Long Sleeve Collared Top Collection","image":"https://kakobuymake.com/uploads/allimg/20261211/1-26121111301I08.jpg","price":55.25,"category":4},{"id":"5030","originalTitle":"Polo Pony Outerwear and Knitwear Collection","image":"https://kakobuymake.com/uploads/allimg/20261211/1-261211112K5O9.jpg","price":13.62,"category":4},{"id":"5029","originalTitle":"Branch Camo Wide Leg Jeans","image":"https://kakobuymake.com/uploads/allimg/20261211/1-261211112325130.jpg","price":32.94,"category":6},{"id":"5028","originalTitle":"Supreme Satin Logo Hoodie and Jogger Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101J011604.jpg","price":43.32,"category":5},{"id":"5027","originalTitle":"Dior Logo Patch Denim Jeans","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101I942O5.jpg","price":40.17,"category":6},{"id":"5026","originalTitle":"Half Zip Knit Sweater","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101I92VY.jpg","price":64.45,"category":4},{"id":"5025","originalTitle":"Adidas x Brain Dead V Neck Jersey","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101I914S6.jpg","price":37.32,"category":3},{"id":"5024","originalTitle":"Acne Studios Cropped Work Jacket","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101I53V64.jpg","price":44.82,"category":4},{"id":"5023","originalTitle":"Air Jordan 1 High and Low Sneaker Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101I344430.jpg","price":46.47,"category":2},{"id":"5022","originalTitle":"Contrast Stripe Cable Knit V Neck Sweater","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101I019143.jpg","price":41.82,"category":4},{"id":"5021","originalTitle":"Stainless Steel Link Bracelet","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H5521X.jpg","price":6.0,"category":11},{"id":"5020","originalTitle":"Lacoste Crocodile Chain Bracelet","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H532b8.jpg","price":20.23,"category":11},{"id":"5019","originalTitle":"Stainless Steel Link Bracelet Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H516413.jpg","price":16.49,"category":11},{"id":"5018","originalTitle":"Crystal Set Quartz Watch Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H459624.jpg","price":34.48,"category":11},{"id":"5017","originalTitle":"Submariner Style Stainless Steel Watch","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H436348.jpg","price":34.23,"category":11},{"id":"5016","originalTitle":"Shark Print Backpack Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H422G9.jpg","price":27.13,"category":8},{"id":"5015","originalTitle":"Monogram Saddle Crossbody Bag","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H40M30.jpg","price":28.15,"category":8},{"id":"5014","originalTitle":"Shark Graphic Backpack Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H3464N.jpg","price":26.12,"category":8},{"id":"5013","originalTitle":"Backpack and Crossbody Bag Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H332N6.jpg","price":27.61,"category":8},{"id":"5012","originalTitle":"Nike Elite Backpack Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H319326.jpg","price":25.51,"category":8},{"id":"5011","originalTitle":"Nike NOCTA Tech Fleece Shorts","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H2562G.jpg","price":16.49,"category":6},{"id":"5010","originalTitle":"Script Logo Embroidered Shorts","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H242130.jpg","price":26.83,"category":6},{"id":"5009","originalTitle":"Script Logo Cotton Shorts","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H22N21.jpg","price":26.23,"category":6},{"id":"5008","originalTitle":"Quick Dry Sports T-Shirt and Shorts Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H202414.jpg","price":6.03,"category":4},{"id":"5007","originalTitle":"Jordan Diamond Mesh Basketball Shorts","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H14G61.jpg","price":11.78,"category":6},{"id":"5006","originalTitle":"Washed Wide Leg Flared Jeans","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H1331J.jpg","price":24.08,"category":6},{"id":"5005","originalTitle":"Distressed Stretch Denim Jeans Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H1115U.jpg","price":24.9,"category":6},{"id":"5004","originalTitle":"Corteiz Alcatraz Zip Hoodie and Jogger Set","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H05Tc.jpg","price":20.24,"category":5},{"id":"5003","originalTitle":"Sp5der Graphic Hoodie Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H045455.jpg","price":20.05,"category":5},{"id":"5002","originalTitle":"Polo Pony Zip Hoodie and Jogger Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H021107.jpg","price":29.83,"category":4},{"id":"5001","originalTitle":"Relaxed Sweatshirt and Jogger Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101H00A55.jpg","price":25.48,"category":4},{"id":"5000","originalTitle":"Reflective Zip Tracksuit Set","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101G9461O.jpg","price":32.19,"category":4},{"id":"4999","originalTitle":"Zip Hoodie and Jogger Set Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101G920194.jpg","price":29.08,"category":5},{"id":"4998","originalTitle":"National Team Football Jersey Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101GZC40.jpg","price":26.23,"category":3},{"id":"4997","originalTitle":"Burberry Check Lined Zip Hoodie","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101GU2B5.jpg","price":39.57,"category":5},{"id":"4996","originalTitle":"Essentials Hoodie and Shorts Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101GR34R.jpg","price":19.74,"category":4},{"id":"4995","originalTitle":"Wide Leg Fleece Jogger Pants","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101GP94Q.jpg","price":25.45,"category":6},{"id":"4994","originalTitle":"BAPE Kids Graphic T-Shirt Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101GK5911.jpg","price":20.05,"category":3},{"id":"4993","originalTitle":"Long Sleeve Graphic T-Shirt Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101GI3Y1.jpg","price":23.05,"category":3},{"id":"4992","originalTitle":"BAPE Graphic T-Shirt Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101G625262.jpg","price":22.4,"category":3},{"id":"4991","originalTitle":"Embroidered Jeans and Tops Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101G601348.jpg","price":23.68,"category":4},{"id":"4990","originalTitle":"Supreme Graphic Hoodie and Sweatshirt Collection","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101G53O39.jpg","price":35.22,"category":5},{"id":"4989","originalTitle":"Stone Island Sleeve Badge Crewneck Sweatshirt","image":"https://kakobuymake.com/uploads/allimg/20261210/1-2612101634149B.jpg","price":5.06,"category":4},{"id":"4988","originalTitle":"Chrome Hearts Cross Print Zip Hoodie","image":"https://kakobuymake.com/uploads/allimg/20261210/1-261210163340H7.jpg","price":21.55,"category":5}];

export async function getCatalog(category=0,page=1,sort='newest',featured=false) {
 const u=new URL(SOURCE);
 u.searchParams.set('m','home');
 u.searchParams.set('c','Lists');
 u.searchParams.set('a','index');
 u.searchParams.set('tid',String(category||1));
 u.searchParams.set('page',String(page));
 u.searchParams.set('sort',sort==='newest'?'new':'price');
 u.searchParams.set('sort_asc',sort==='price-low'?'asc':'desc');
 try {
  const data=parseCatalog(await readSource(u,4500),category);
  if(!data.products.length)throw new Error('No products');
  return {...data,partial:false};
 } catch(error) {
  if(page!==1&&!featured)throw error;
  const products=RECENT_PRODUCTS.filter(item=>!category||item.category===category).map(item=>({
   ...item,title:englishTitle(item.originalTitle,item.category),sourceUrl:SOURCE+'/?m=home&c=View&a=index&aid='+item.id
  }));
  if(sort==='price-low'||sort==='price-high')products.sort((a,b)=>sort==='price-low'?a.price-b.price:b.price-a.price);
  return {products,totalPages:1,totalItems:products.length,partial:true};
 }
}
export function parseWeidianGallery(html:string,itemId:string):string[]{
 const tag=html.match(/<script\b[^>]*id=["']__rocker-render-inject__["'][^>]*>/i)?.[0];
 const payload=tag?.match(/data-obj="([^"]*)"/i)?.[1];if(!payload)return [];
 try{const data=JSON.parse(decode(payload));const info=data?.result?.default_model?.item_info;
  if(String(info?.item_id)!==itemId||!Array.isArray(info.imgs))return [];
  return [...new Set<string>(info.imgs.filter((value:unknown):value is string=>typeof value==='string').map((value:string)=>{try{const u=new URL(value);return u.protocol==='https:'&&(u.hostname==='geilicdn.com'||u.hostname.endsWith('.geilicdn.com'))?u.href:'';}catch{return '';}}).filter(Boolean))].slice(0,50);
 }catch{return [];}
}
export async function getProduct(id:string) {
 if(!/^[1-9]\d{0,9}$/.test(id))throw new Error('Invalid product');
 const product=parseDetail(await readSource(`${SOURCE}/?m=home&c=View&a=index&aid=${id}`),id);
 if(product.marketplaceUrl){const itemId=new URL(product.marketplaceUrl).searchParams.get('itemID')!;
  try{const photos=parseWeidianGallery(await readSource(product.marketplaceUrl),itemId);if(photos.length){product.gallery=photos;product.gallerySource='weidian';}}catch{}
 }
 return product;
}
