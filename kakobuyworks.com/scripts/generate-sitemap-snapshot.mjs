import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const snapshot=JSON.parse(fs.readFileSync(process.argv[2]||path.join(root,'src/data/sitemap-snapshot.json'),'utf8'));
const output=process.argv[3]||path.join(root,'public');
const origin='https://kakobuyworks.com';
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
if(snapshot.source!=='https://kakobuymake.com'||!Number.isFinite(Date.parse(snapshot.capturedAt)))throw Error('Invalid sitemap provenance');
if(!snapshot.languages.length||new Set(snapshot.languages).size!==snapshot.languages.length)throw Error('Invalid languages');
for(const lang of snapshot.languages)if(!/^[a-z]{2}(?:-[A-Za-z]{2,4})?$/.test(lang))throw Error('Invalid language '+lang);
const write=(name,value)=>{const file=path.join(output,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,value)};
const document=routes=>'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+snapshot.languages.flatMap(lang=>routes.map(route=>'<url><loc>'+escape(origin+'/'+lang+'/'+route)+'</loc></url>')).join('')+'</urlset>';
const maps=['sitemaps/static.xml'];
for(const route of snapshot.staticRoutes)if(route.startsWith('/')||route.includes('..')||/^https?:/.test(route))throw Error('Invalid static route');
write(maps[0],document(snapshot.staticRoutes));
let products=0;
const categoryIds=new Map();
for(const [key,ids] of Object.entries(snapshot.productPages)){
 if(!/^\d+\/\d+$/.test(key)||!ids.length||ids.some(id=>!/^\d+$/.test(id))||new Set(ids).size!==ids.length)throw Error('Invalid product page '+key);
 const category=key.split('/')[0],seen=categoryIds.get(category)||new Set();
 for(const id of ids){if(seen.has(id))throw Error('Duplicate category product '+category+':'+id);seen.add(id)}
 categoryIds.set(category,seen);
 const file='sitemaps/category/'+key+'.xml';maps.push(file);products+=ids.length;
 write(file,document(ids.map(id=>'product/'+id+'/')));
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+maps.map(file=>'<sitemap><loc>'+origin+'/'+file+'</loc><lastmod>'+snapshot.capturedAt.slice(0,10)+'</lastmod></sitemap>').join('')+'</sitemapindex>');
console.log(JSON.stringify({sitemapSnapshot:snapshot.capturedAt,maps:maps.length,productRecords:products,languages:snapshot.languages.length,liveSourceRequests:0}));
