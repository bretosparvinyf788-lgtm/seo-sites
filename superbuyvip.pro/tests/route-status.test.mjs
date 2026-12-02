import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';

const source=fs.readFileSync(new URL('../worker/index.ts',import.meta.url),'utf8').replace(/^import .*;$/gm,'').replace('export default worker;','this.worker=worker;');
function setup(){
 const context={URL,Request,Response,Headers,handler:{fetch:async()=>new Response('application')},DEFAULT_DEVICE_SIZES:[],DEFAULT_IMAGE_SIZES:[]};
 vm.runInNewContext(stripTypeScriptTypes(source),context);
 const env={ASSETS:{fetch:async request=>new URL(request.url).pathname==='/guides/existing/'?new Response('guide'):new Response('missing',{status:404})}};
 return url=>context.worker.fetch(new Request(url),env,{});
}
test('Homepage stays dynamic; valid guide stays available; missing document returns 404',async()=>{
 const fetch=setup();
 assert.equal(await (await fetch('https://superbuyvip.pro/')).text(),'application');
 assert.equal(await (await fetch('https://superbuyvip.pro/guides/existing/')).text(),'guide');
 const missing=await fetch('https://superbuyvip.pro/unknown-page');
 assert.equal(missing.status,404);
 assert.equal(missing.headers.get('x-robots-tag'),'noindex, follow');
 assert.equal(await (await fetch('https://superbuyvip.pro/api/existing')).text(),'application');
});
test('Canonical host redirect preserves the path and query',async()=>{
 const response=await setup()('https://www.superbuyvip.pro/guides/existing/?lang=de');
 assert.equal(response.status,301);
 assert.equal(response.headers.get('location'),'https://superbuyvip.pro/guides/existing/?lang=de');
});
