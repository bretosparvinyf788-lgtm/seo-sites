import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {packagePages} from '../scripts/package-pages.mjs';
test('Pages publishes its own not-found document together with the existing site',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'superbuy-pages-'));
 try{
  const pub=path.join(root,'public');fs.mkdirSync(pub,{recursive:true});
  for(const name of ['robots.txt','sitemap.xml','favicon.svg','site.webmanifest','_headers'])fs.writeFileSync(path.join(pub,name),name);
  fs.writeFileSync(path.join(pub,'404.html'),'<!doctype html><h1>Page not found</h1>');
  for(const name of ['guides','products']){fs.mkdirSync(path.join(pub,name));fs.writeFileSync(path.join(pub,name,'fixture.html'),'existing '+name)}
  const original='<html><body><img src="https://superbuyvip.prodata:image/webp;base64,broken"><img src="data:image/webp;base64,valid"><h1>Superbuy</h1></body></html>';
  fs.writeFileSync(path.join(root,'superbuyvip-pro-single-file.html'),original);
  const {output}=packagePages({root});
  assert.equal(fs.readFileSync(path.join(output,'404.html'),'utf8'),'<!doctype html><h1>Page not found</h1>');
  assert.match(fs.readFileSync(path.join(output,'index.html'),'utf8'),/https:\/\/superbuyvip\.pro\/products\/product-01\.webp/);
  assert.match(fs.readFileSync(path.join(output,'index.html'),'utf8'),/data:image\/webp;base64,valid/);
  assert.equal(fs.readFileSync(path.join(output,'guides','fixture.html'),'utf8'),'existing guides');
  assert.equal(fs.readFileSync(path.join(output,'960032e297ab47a87a28dec9d71659dc.txt'),'utf8'),'960032e297ab47a87a28dec9d71659dc');
  fs.unlinkSync(path.join(pub,'404.html'));assert.throws(()=>packagePages({root}),/404\.html/,'Omitting the error document must fail the build rather than silently restore SPA fallback');
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});
