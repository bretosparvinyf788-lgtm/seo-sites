import {weidianPhotosCode} from '../../shared-product-media/build-weidian-photos.mjs';
import {sourceSnapshotCode} from '../../shared-product-media/build-source-snapshot.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=f=>fs.readFileSync(new URL('../worker/'+f,import.meta.url),'utf8')+(f==='client.js'?'\n'+fs.readFileSync(new URL('../../product-layout-v1.js',import.meta.url),'utf8').replace('\n`;\n  const layouts','\n.km-detail-layout .km-detail-right .km-style-grid{margin:0!important;}\n`;\n  const layouts'):'');
const logo=read('logo.js').replace('export default ','const LOGO=');
const shotFiles=['registration.jpg','catalog.jpg','detail.jpg','currentoptions.jpg','payment.jpg','warehouse.jpg','estimation.jpg','tracking.jpg'];
const assetMeta=JSON.parse(fs.readFileSync(new URL('../guide-assets/manifest.json',import.meta.url),'utf8'));
const guideImages=Object.fromEntries(shotFiles.map(name=>[name,{...assetMeta[name],data:fs.readFileSync(new URL('../guide-assets/'+name,import.meta.url)).toString('base64')}]));
const assetVersion=createHash('sha256').update(read('style.css')+read('client.js')+read('guide-instructions.js')+read('guide-meta.js')+JSON.stringify(guideImages)).digest('hex').slice(0,12);
const output=[logo,sourceSnapshotCode(),weidianPhotosCode(),fs.readFileSync(new URL('../../shared-product-media/cover.js',import.meta.url),'utf8').replace('export default ','')+'\nconst VERIFIED_MAIN_COVERS='+ fs.readFileSync(new URL('../../shared-product-media/covers.json',import.meta.url),'utf8') +';\n'+'const HOME_SELECTION='+fs.readFileSync(new URL('../../shared-product-media/home-selection.json',import.meta.url),'utf8')+';\n'+'const VERIFIED_SELLER_MEDIA='+ fs.readFileSync(new URL('../../shared-product-media/seller.json',import.meta.url),'utf8') +';','const ASSET_VERSION='+JSON.stringify(assetVersion)+';','const CSS='+JSON.stringify(read('style.css'))+';','const CLIENT='+JSON.stringify(read('client.js'))+';','const GUIDE_SHOTS='+JSON.stringify(shotFiles)+';','const GUIDE_IMAGES='+JSON.stringify(guideImages)+';',read('data.js'),read('currency.js'),read('content.js'),read('locales-extra.js'),read('parcel-content.js'),read('compare-content.js'),read('guide-instructions.js'),read('guide-meta.js'),read('render.js'),read('routes.js')].join('\n');
fs.writeFileSync(new URL('../worker/index.js',import.meta.url),output);

// Site-local build revision: balanced product layout, 2026-12-19.
console.log("Product detail layout revision: 20261219g");
