import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'works-sitemap-'));
const script=fileURLToPath(new URL('./generate-sitemap-snapshot.mjs',import.meta.url));
const source=path.join(dir,'snapshot.json'),output=path.join(dir,'public');
const sample={capturedAt:'2026-12-02T00:00:00Z',source:'https://kakobuymake.com',languages:['en','de'],staticRoutes:['','category/2/?page=2&sort=name'],productPages:{'2/1':['4428','4427']}};
function run(data){fs.writeFileSync(source,JSON.stringify(data));return spawnSync(process.execPath,[script,source,output],{encoding:'utf8'})}
try{
 assert.equal(run(sample).status,0);
 const xml=fs.readFileSync(path.join(output,'sitemaps/category/2/1.xml'),'utf8');
 assert.equal((xml.match(/<url>/g)||[]).length,4);
 for(const language of sample.languages)for(const id of sample.productPages['2/1'])assert(xml.includes('/'+language+'/product/'+id+'/'));
 assert(fs.readFileSync(path.join(output,'sitemaps/static.xml'),'utf8').includes('?page=2&amp;sort=name'));
 assert.equal((fs.readFileSync(path.join(output,'sitemap.xml'),'utf8').match(/<sitemap>/g)||[]).length,2);
 assert.notEqual(run({...sample,productPages:{'2/1':['4428'],'2/2':['4428']}}).status,0,'A moving source snapshot must reject duplicate IDs across category pages');
 assert.notEqual(run({...sample,productPages:{'../../escape':['4428']}}).status,0);
 console.log('PASS: all language/product URLs, XML escaping, index paths, cross-page duplicate and unsafe path checks');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
