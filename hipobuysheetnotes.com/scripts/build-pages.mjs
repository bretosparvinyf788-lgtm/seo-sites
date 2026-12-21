import {weidianPhotosCode} from '../../shared-product-media/build-weidian-photos.mjs';
import {sourceSnapshotCode} from '../../shared-product-media/build-source-snapshot.mjs';
import {catalogFallbackSource} from './catalog-fallbacks.mjs';
import {homeFallbackSource} from './home-fallbacks.mjs';
import fs from 'node:fs';
import {writeCrawlerAssets} from './crawler-assets.mjs';
// Package the standalone production Worker directly, without an unused Astro build.
const template=fs.readFileSync('worker/index.js','utf8');
const page=fs.readFileSync('worker/page.html','utf8').replace('__CLIENT_SCRIPT__',()=>(fs.readFileSync('worker/client.js','utf8')+'\n'+fs.readFileSync(new URL('../../product-layout-v1.js',import.meta.url),'utf8')).replace(/<\/script/gi,'<\\/script'));
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/_worker.js',sourceSnapshotCode()+weidianPhotosCode()+fs.readFileSync(new URL('../../shared-product-media/cover.js',import.meta.url),'utf8').replace('export default ','')+'\nconst VERIFIED_MAIN_COVERS='+ fs.readFileSync(new URL('../../shared-product-media/covers.json',import.meta.url),'utf8') +';\n'+'const HOME_SELECTION='+fs.readFileSync(new URL('../../shared-product-media/home-selection.json',import.meta.url),'utf8')+';\n'+'const VERIFIED_SELLER_MEDIA='+ fs.readFileSync(new URL('../../shared-product-media/seller.json',import.meta.url),'utf8') +';\n'+homeFallbackSource(page,'Hipobuy Sheet Notes')+catalogFallbackSource(page,fs.readFileSync('worker/client.js','utf8'),'Hipobuy Sheet Notes')+template.replace('__RECOVERY_CATALOG__',()=>fs.readFileSync('worker/catalog-snapshot.json','utf8')).replace('__PAGE__',()=>JSON.stringify(page)));
fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:[]}));
await writeCrawlerAssets({out:'dist',worker:'dist/_worker.js',origin:'https://hipobuysheetnotes.com'});
console.log('Built production Worker and independent static crawler assets.');

await import('./prepare-indexnow.mjs');

import {writeStaticFallbacks} from "./static-fallbacks.mjs";
await writeStaticFallbacks({"out": "dist", "worker": "dist/_worker.js", "origin": "https://hipobuysheetnotes.com"});

// Site-local build revision: balanced product layout, 2026-12-19.
console.log("Product detail layout revision: 20261221n");
