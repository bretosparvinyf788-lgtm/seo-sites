import {readFile,writeFile} from 'node:fs/promises';
import {bundledWorker} from './catalog-runtime.mjs';
import {prepareLiveTemplates} from './prepare-live-templates.mjs';
import {existsSync} from 'node:fs';
if(existsSync('dist/client/spreadsheet/index.html'))await prepareLiveTemplates();
let worker=await bundledWorker();
worker=worker.replace('const url=new URL(request.url);',`const url=new URL(request.url);
 if(url.hostname==='www.usfansfindsbook.com'){url.hostname='usfansfindsbook.com';url.protocol='https:';return Response.redirect(url.toString(),301);}`);
await writeFile('dist/client/_worker.js',worker);
await writeFile('dist/client/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:['/robots.txt','/sitemap.xml','/assets/*','/*.css','/*.js','/*.png','/*.svg','/*.webp']}));


await import('./prepare-indexnow.mjs');

console.log("Product detail alignment revision: 20261221i");
