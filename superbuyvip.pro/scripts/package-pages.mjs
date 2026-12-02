import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function packagePages({root=projectRoot,out=path.join(root,'pages-dist')}={}){
 const publicRoot=path.join(root,'public');
 let html=fs.readFileSync(path.join(root,'superbuyvip-pro-single-file.html'),'utf8');
 html=html.replace(/https:\/\/superbuyvip\.prodata:image\/webp;base64,[^"]*/g,'https://superbuyvip.pro/products/product-01.webp');
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,'index.html'),html);
 for(const name of ['robots.txt','sitemap.xml','favicon.svg','site.webmanifest','_headers','404.html']){
  const file=path.join(publicRoot,name);if(!fs.existsSync(file))throw Error('Required Pages file is missing: '+name);
  fs.copyFileSync(file,path.join(out,name));
 }
 for(const name of ['guides','products'])fs.cpSync(path.join(publicRoot,name),path.join(out,name),{recursive:true});
 fs.writeFileSync(path.join(out,'960032e297ab47a87a28dec9d71659dc.txt'),'960032e297ab47a87a28dec9d71659dc');
 if(fs.existsSync(path.join(out,'_redirects')))throw Error('Unexpected redirect fallback in Pages output');
 const error=fs.readFileSync(path.join(out,'404.html'),'utf8');if(!/<h1[^>]*>Page not found<\/h1>/.test(error))throw Error('Invalid not-found document');
 return {output:out,homepageBytes:Buffer.byteLength(html),errorDocument:'404.html'};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(packagePages()));
