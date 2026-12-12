const ORIGIN='https://kakobuymake.com';
const REGISTER='https://litbuy.com/register?inviteCode=E32JME4UQ';
const PURCHASE_CODE='7N6D4Y6EE';
const DOMAIN='https://litbuyqcnotes.com';
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function decode(s=''){return s.replace(/&(?:amp|quot|#39|lt|gt|nbsp);|&#(?:x[0-9a-f]+|\d+);/gi,m=>{const d={'&amp;':'&','&quot;':'"','&#39;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' '};if(d[m.toLowerCase()])return d[m.toLowerCase()];const n=m.startsWith('&#x')?parseInt(m.slice(3,-1),16):parseInt(m.slice(2,-1),10);return n>=0&&n<0x110000?String.fromCodePoint(n):'';})}
const clean=(s='')=>decode(s.replace(/<[^>]*>/g,'').trim());
const cap=(s,re)=>s.match(re)?.[1]||'';
function sourceImage(s){try{let u=new URL(decode(s),ORIGIN);return ['kakobuymake.com','www.kakobuymake.com'].includes(u.hostname)&&u.pathname.startsWith('/uploads/')?u.href:''}catch{return ''}}
function infer(t){if(/内裤|短裤|长裤|牛仔裤|卫裤|trousers|shorts|jeans/i.test(t)&&!/套装/.test(t))return 6;if(/鞋|slipper|sneaker|yeezy|spez|gel-nyc/i.test(t))return 2;if(/卫衣|hoodie/i.test(t))return 5;if(/T-Shirt|T恤|短袖|球衣|tee|jersey|polo/i.test(t))return 3;if(/腰带|皮带|belt/i.test(t))return 7;if(/包|wallet|bag/i.test(t))return 8;if(/香水|perfume/i.test(t))return 9;if(/耳机|手机|electronics|headphone/i.test(t))return 10;if(/服|夹克|套装|衬衫|clothing|jacket|sweater|tracksuit/i.test(t))return 4;return 11;}
const TERMS={en:['T-shirt','Polo shirt','Football shirt','Tracksuit','Sweater','Shorts','Sneakers','Bag','Glasses','Bracelet','Jeans','Hoodie','Belt','Perfume','Electronics','Accessory','Clothing','Slippers','Trousers','Boxer briefs','Jacket'],zh:['T恤','Polo衫','足球球衣','运动套装','毛衣','短裤','运动鞋','包袋','眼镜','手链','牛仔裤','卫衣','腰带','香水','电子产品','配饰','服装','拖鞋','长裤','平角内裤','夹克'],de:['T-Shirt','Poloshirt','Fußballtrikot','Trainingsanzug','Pullover','Shorts','Sneaker','Tasche','Brille','Armband','Jeans','Hoodie','Gürtel','Parfüm','Elektronik','Accessoire','Bekleidung','Slipper','Hose','Boxershorts','Jacke'],fr:['T-shirt','Polo','Maillot de football','Survêtement','Pull','Short','Baskets','Sac','Lunettes','Bracelet','Jean','Sweat à capuche','Ceinture','Parfum','Électronique','Accessoire','Vêtement','Claquettes','Pantalon','Boxer','Veste'],es:['Camiseta','Polo','Camiseta de fútbol','Chándal','Jersey','Pantalones cortos','Zapatillas','Bolso','Gafas','Pulsera','Vaqueros','Sudadera','Cinturón','Perfume','Electrónica','Accesorio','Ropa','Chanclas','Pantalones','Calzoncillos','Chaqueta'],it:['T-shirt','Polo','Maglia da calcio','Tuta','Maglione','Pantaloncini','Sneakers','Borsa','Occhiali','Bracciale','Jeans','Felpa','Cintura','Profumo','Elettronica','Accessorio','Abbigliamento','Ciabatte','Pantaloni','Boxer','Giacca'],pt:['T-shirt','Polo','Camisola de futebol','Fato de treino','Camisola','Calções','Sapatilhas','Mala','Óculos','Pulseira','Jeans','Sweatshirt','Cinto','Perfume','Eletrónica','Acessório','Roupa','Chinelos','Calças','Boxers','Casaco'],pl:['Koszulka','Koszulka polo','Koszulka piłkarska','Dres','Sweter','Szorty','Buty sportowe','Torba','Okulary','Bransoletka','Jeansy','Bluza','Pasek','Perfumy','Elektronika','Akcesorium','Odzież','Klapki','Spodnie','Bokserki','Kurtka']};
for(const [lang,words]of Object.entries({en:['Cap','Scarf'],zh:['帽子','围巾'],de:['Kappe','Schal'],fr:['Casquette','Écharpe'],es:['Gorra','Bufanda'],it:['Cappello','Sciarpa'],pt:['Boné','Cachecol'],pl:['Czapka','Szalik']}))TERMS[lang].push(...words);
function title(p,l){let raw=p.originalTitle.replace(/^DJ[-—]*/i,'').replace(/(?:reptz\d+|repai|jump\d+|phbsy|phb\d+|HD-mryp\d+|mryp\d+)(?:[-—]*)/gi,'');if(l==='zh'&&/[\u4e00-\u9fff]/.test(raw))return raw.replace(/\(.*Styles.*|（.*Styles.*/i,'').trim();let k= p.term ?? (/polo/i.test(raw)?1:/jersey|球衣/i.test(raw)?2:/tracksuit|套装/i.test(raw)?3:/sweater|毛衣/i.test(raw)?4:/shorts|短裤/i.test(raw)?5:/glasses|眼镜/i.test(raw)?8:/bracelet|手链/i.test(raw)?9:/jeans|牛仔/i.test(raw)?10:/内裤/.test(raw)?19:({2:6,3:0,4:16,5:11,6:18,7:12,8:7,9:13,10:14,11:15}[p.category]));let brand=raw.replace(/\(.*|（.*/,'').replace(/football tracksuit|football jersey|T-shirt|polo|tracksuit|sweater|shorts|sneakers?|fashion|glasses|bracelet|hoodie|bag|jeans|belt|perfume|slippers?/ig,'').replace(/[^a-zA-Z0-9 &.-]/g,' ').replace(/\s+/g,' ').replace(/^[- .]+|[- .]+$/g,'').trim();if(typeof p.displayBrand==='string')brand=p.displayBrand;if(brand.length>45)brand=brand.slice(0,45).trim();return (brand?brand+' ':'')+TERMS[l][k];}
function parseCatalog(html,category=0){let out=[];for(const m of html.matchAll(/<a\b[^>]*href="[^"]*[?&]aid=(\d+)[^"]*"[^>]*class="product-card[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)){const b=m[2],originalTitle=clean(cap(b,/<h3\b[^>]*class="product-title"[^>]*>([\s\S]*?)<\/h3>/i));const image=sourceImage(cap(b,/<img\b[^>]*data-src="([^"]+)"/i)||cap(b,/<img\b[^>]*src="([^"]+)"/i));const price=Number(clean(cap(b,/<span\b[^>]*class="price"[^>]*>([\s\S]*?)<\/span>/i)).replace(/[^0-9.]/g,''));if(image&&originalTitle&&!out.some(p=>p.id===m[1]))out.push({id:m[1],originalTitle,image,price,category:category||infer(originalTitle)});}const n=html.match(/共\s*<strong>(\d+)<\/strong>\s*页\s*<strong>(\d+)<\/strong>\s*条/i);return {products:out,totalPages:n?+n[1]:1,totalItems:n?+n[2]:out.length};}
function parseDetail(html,id){const originalTitle=clean(cap(html,/<h1\b[^>]*class="product-title"[^>]*>([\s\S]*?)<\/h1>/i));const image=sourceImage(cap(html,/<img\b[^>]*id="mainImage"[^>]*src="([^"]+)"/i));if(!originalTitle||!image)throw Error('Missing product');const block=cap(html,/<div\b[^>]*class="thumbnail-carousel"[^>]*>([\s\S]*?)<\/div>/i);const photos=[...new Set([...block.matchAll(/<img\b[^>]*src="([^"]+)"/gi)].map(m=>sourceImage(m[1])).filter(x=>x&&x!==image))];let buy='',itemId='';for(const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)){try{let u=new URL(decode(m[1]));if(['litbuy.com','www.litbuy.com'].includes(u.hostname)&&/^\/product\/2\/\d{5,15}$/.test(u.pathname)){itemId=u.pathname.split('/').pop();buy='https://litbuy.com/product/2/'+itemId+'?inviteCode='+PURCHASE_CODE;break;}}catch{}}
return {id,originalTitle,image,photos,buy,itemId,category:infer(originalTitle),price:Number(clean(cap(html,/<span\b[^>]*class="current-price price"[^>]*>([\s\S]*?)<\/span>/i)).replace(/[^0-9.]/g,''))};}
async function readSource(url,timeout=12000){const key=new Request(String(url));let cache;try{cache=globalThis.caches?.default;const hit=await cache?.match(key);if(hit)return hit.text();}catch{}const r=await fetch(url,{headers:{Accept:'text/html','User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(timeout)});if(!r.ok)throw Error('Source unavailable');const h=await r.text();if(h.length>3000000)throw Error('Source too large');try{await cache?.put(key,new Response(h,{headers:{'cache-control':'public, max-age=300'}}));}catch{}return h;}
const RECENT_PRODUCTS=[
  {"id": "5037", "originalTitle": "Logo Shorts Collection", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-26121111314D42.jpg", "price": 35.78, "category": 6},
  {"id": "5036", "originalTitle": "Straight Leg Jeans Collection", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-261211113125547.jpg", "price": 37.28, "category": 6},
  {"id": "5035", "originalTitle": "Printed Short Sleeve Shirt", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-261211113114596.jpg", "price": 44.77, "category": 4},
  {"id": "5034", "originalTitle": "Brown Turtleneck Knit Sweater", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-261211113103196.jpg", "price": 65.58, "category": 4},
  {"id": "5033", "originalTitle": "Navy Crewneck Top", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-261211113040124.jpg", "price": 53.75, "category": 4},
  {"id": "5032", "originalTitle": "Long Sleeve Crewneck Top", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-2612111130295J.jpg", "price": 32.79, "category": 4},
  {"id": "5031", "originalTitle": "Long Sleeve Collared Top Collection", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-26121111301I08.jpg", "price": 55.25, "category": 4},
  {"id": "5030", "originalTitle": "Polo Pony Outerwear and Knitwear Collection", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-261211112K5O9.jpg", "price": 13.62, "category": 4},
  {"id": "5029", "originalTitle": "Branch Camo Wide Leg Jeans", "image": "https://kakobuymake.com/uploads/allimg/20261211/1-261211112325130.jpg", "price": 32.94, "category": 6},
  {"id": "5028", "originalTitle": "Supreme Satin Logo Hoodie and Jogger Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101J011604.jpg", "price": 43.32, "category": 5},
  {"id": "5027", "originalTitle": "Dior Logo Patch Denim Jeans", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101I942O5.jpg", "price": 40.17, "category": 6},
  {"id": "5026", "originalTitle": "Half Zip Knit Sweater", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101I92VY.jpg", "price": 64.45, "category": 4},
  {"id": "5025", "originalTitle": "Adidas x Brain Dead V Neck Jersey", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101I914S6.jpg", "price": 37.32, "category": 3},
  {"id": "5024", "originalTitle": "Acne Studios Cropped Work Jacket", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101I53V64.jpg", "price": 44.82, "category": 4},
  {"id": "5023", "originalTitle": "Air Jordan 1 High and Low Sneaker Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101I344430.jpg", "price": 46.47, "category": 2},
  {"id": "5022", "originalTitle": "Contrast Stripe Cable Knit V Neck Sweater", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101I019143.jpg", "price": 41.82, "category": 4},
  {"id": "5021", "originalTitle": "Stainless Steel Link Bracelet", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H5521X.jpg", "price": 6.0, "category": 11},
  {"id": "5020", "originalTitle": "Lacoste Crocodile Chain Bracelet", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H532b8.jpg", "price": 20.23, "category": 11},
  {"id": "5019", "originalTitle": "Stainless Steel Link Bracelet Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H516413.jpg", "price": 16.49, "category": 11},
  {"id": "5018", "originalTitle": "Crystal Set Quartz Watch Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H459624.jpg", "price": 34.48, "category": 11},
  {"id": "5017", "originalTitle": "Submariner Style Stainless Steel Watch", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H436348.jpg", "price": 34.23, "category": 11},
  {"id": "5016", "originalTitle": "Shark Print Backpack Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H422G9.jpg", "price": 27.13, "category": 8},
  {"id": "5015", "originalTitle": "Monogram Saddle Crossbody Bag", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H40M30.jpg", "price": 28.15, "category": 8},
  {"id": "5014", "originalTitle": "Shark Graphic Backpack Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H3464N.jpg", "price": 26.12, "category": 8},
  {"id": "5013", "originalTitle": "Backpack and Crossbody Bag Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H332N6.jpg", "price": 27.61, "category": 8},
  {"id": "5012", "originalTitle": "Nike Elite Backpack Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H319326.jpg", "price": 25.51, "category": 8},
  {"id": "5011", "originalTitle": "Nike NOCTA Tech Fleece Shorts", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H2562G.jpg", "price": 16.49, "category": 6},
  {"id": "5010", "originalTitle": "Script Logo Embroidered Shorts", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H242130.jpg", "price": 26.83, "category": 6},
  {"id": "5009", "originalTitle": "Script Logo Cotton Shorts", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H22N21.jpg", "price": 26.23, "category": 6},
  {"id": "5008", "originalTitle": "Quick Dry Sports T-Shirt and Shorts Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H202414.jpg", "price": 6.03, "category": 4},
  {"id": "5007", "originalTitle": "Jordan Diamond Mesh Basketball Shorts", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H14G61.jpg", "price": 11.78, "category": 6},
  {"id": "5006", "originalTitle": "Washed Wide Leg Flared Jeans", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H1331J.jpg", "price": 24.08, "category": 6},
  {"id": "5005", "originalTitle": "Distressed Stretch Denim Jeans Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H1115U.jpg", "price": 24.9, "category": 6},
  {"id": "5004", "originalTitle": "Corteiz Alcatraz Zip Hoodie and Jogger Set", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H05Tc.jpg", "price": 20.24, "category": 5},
  {"id": "5003", "originalTitle": "Sp5der Graphic Hoodie Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H045455.jpg", "price": 20.05, "category": 5},
  {"id": "5002", "originalTitle": "Polo Pony Zip Hoodie and Jogger Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H021107.jpg", "price": 29.83, "category": 4},
  {"id": "5001", "originalTitle": "Relaxed Sweatshirt and Jogger Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101H00A55.jpg", "price": 25.48, "category": 4},
  {"id": "5000", "originalTitle": "Reflective Zip Tracksuit Set", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101G9461O.jpg", "price": 32.19, "category": 4},
  {"id": "4999", "originalTitle": "Zip Hoodie and Jogger Set Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101G920194.jpg", "price": 29.08, "category": 5},
  {"id": "4998", "originalTitle": "National Team Football Jersey Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101GZC40.jpg", "price": 26.23, "category": 3},
  {"id": "4997", "originalTitle": "Burberry Check Lined Zip Hoodie", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101GU2B5.jpg", "price": 39.57, "category": 5},
  {"id": "4996", "originalTitle": "Essentials Hoodie and Shorts Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101GR34R.jpg", "price": 19.74, "category": 4},
  {"id": "4995", "originalTitle": "Wide Leg Fleece Jogger Pants", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101GP94Q.jpg", "price": 25.45, "category": 6},
  {"id": "4994", "originalTitle": "BAPE Kids Graphic T-Shirt Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101GK5911.jpg", "price": 20.05, "category": 3},
  {"id": "4993", "originalTitle": "Long Sleeve Graphic T-Shirt Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101GI3Y1.jpg", "price": 23.05, "category": 3},
  {"id": "4992", "originalTitle": "BAPE Graphic T-Shirt Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101G625262.jpg", "price": 22.4, "category": 3},
  {"id": "4991", "originalTitle": "Embroidered Jeans and Tops Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101G601348.jpg", "price": 23.68, "category": 4},
  {"id": "4990", "originalTitle": "Supreme Graphic Hoodie and Sweatshirt Collection", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101G53O39.jpg", "price": 35.22, "category": 5},
  {"id": "4989", "originalTitle": "Stone Island Sleeve Badge Crewneck Sweatshirt", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-2612101634149B.jpg", "price": 5.06, "category": 4},
  {"id": "4988", "originalTitle": "Chrome Hearts Cross Print Zip Hoodie", "image": "https://kakobuymake.com/uploads/allimg/20261210/1-261210163340H7.jpg", "price": 21.55, "category": 5}
];

async function catalog(category,page,sort){
 const u=new URL(ORIGIN);
 u.search=new URLSearchParams({m:'home',c:'Lists',a:'index',tid:String(category||1),page:String(page),sort:sort==='newest'?'new':'price',sort_asc:sort==='price-low'?'asc':'desc'}).toString();
 try{
  const data=parseCatalog(await readSource(u,4500),category);
  if(!data.products.length)throw Error('No products');
  return data;
 }catch(error){
  if(page!==1)throw error;
  const products=RECENT_PRODUCTS.filter(item=>!category||item.category===category);
  if(sort!=='newest')products.sort((a,b)=>sort==='price-low'?a.price-b.price:b.price-a.price);
  return {products,totalPages:1,totalItems:products.length,partial:true};
 }
}

function sellerImage(value){if(typeof value!=='string')return '';try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='si.geilicdn.com'?u.href:''}catch{return ''}}
function parseSellerGallery(html,itemId){
 const encoded=html.match(/<script\b[^>]*id="__rocker-render-inject__"[^>]*data-obj="([^"]+)"/i)?.[1];
 if(!encoded)throw Error('Seller gallery missing');
 const model=JSON.parse(decode(encoded))?.result?.default_model,item=model?.item_info;
 if(String(item?.item_id)!==itemId||!Array.isArray(item?.imgs))throw Error('Seller item mismatch');
 const uniq=a=>[...new Set(a.map(sellerImage).filter(Boolean))].slice(0,40);
 const images=uniq(item.imgs),sku=model.sku_properties||{};
 const styles=uniq([...(Array.isArray(sku.attr_list)?sku.attr_list:[]).flatMap(g=>Array.isArray(g?.attr_values)?g.attr_values.map(v=>v?.img):[]),...Object.values(sku.sku||{}).map(v=>v?.img)]).filter(x=>!images.includes(x));
 if(!images.length)throw Error('No seller pictures');
 return {itemId,images,styles};
}
async function sellerGallery(p){
 if(!p.buy||!/^https:\/\/litbuy\.com\/product\/2\/\d+\?/.test(p.buy)||!p.itemId)throw Error('No verified seller ID');
 const url='https://weidian.com/item.html?itemID='+p.itemId;
 return parseSellerGallery(await readSource(url),p.itemId);
}
