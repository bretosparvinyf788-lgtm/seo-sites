import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {bundledWorker} from './catalog-runtime.mjs';
import {prepareLiveTemplates} from './prepare-live-templates.mjs';
import {existsSync} from 'node:fs';
if(existsSync('dist/client/spreadsheet/index.html'))await prepareLiveTemplates();
let worker=await bundledWorker();
worker=worker.replace('const url=new URL(request.url);',`const url=new URL(request.url);
 if(url.hostname==='www.usfansfindsbook.com'){url.hostname='usfansfindsbook.com';url.protocol='https:';return Response.redirect(url.toString(),301);}`);

const compactLayout=await readFile(new URL('../../product-layout-v1.js',import.meta.url),'utf8');
await writeFile('dist/client/product-layout-v1.js',compactLayout.replace('\n`;\n  const layouts','\n.km-detail-layout .km-detail-right .km-style-grid{margin:0!important;}\n`;\n  const layouts'));
const patchProductHtml = `function latestProductLayout(response,url){
 if(!/\\/products\\/\\d+(?:\\/|$)/.test(url.pathname)||!response.headers.get('Content-Type')?.includes('text/html'))return response;
 return new HTMLRewriter()
 .on('script[src*="product-layout-v1.js"],script[src*="product-layout-clean.js"]',{element(e){e.remove()}})
 .on('body',{element(e){e.append('<script defer src="/product-layout-v1.js?v=20261221l"></script>',{html:true})}})
 .transform(response);
}
`;
worker=patchProductHtml+worker;
worker=worker.replace('if(live)return live;','if(live)return latestProductLayout(live,url);');
worker=worker.replace("if(url.pathname!=='/api/finds')return env.ASSETS.fetch(request);","if(url.pathname!=='/api/finds')return latestProductLayout(await env.ASSETS.fetch(request),url);");

await writeFile('dist/client/_worker.js',worker);
await writeFile('dist/client/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:['/robots.txt','/sitemap.xml','/assets/*','/*.css','/*.js','/*.png','/*.svg','/*.webp']}));


await import('./prepare-indexnow.mjs');

console.log("Product detail alignment revision: 20261221l");
