// Pre-render the existing page functions without a browser or a new dependency.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=path.join(import.meta.dirname,'dist');
const appSource=fs.readFileSync(path.join(root,'app.js'),'utf8').split("document.querySelector('#languages .picker-options').innerHTML=")[0];
const experience=fs.readFileSync(path.join(root,'experience.js'),'utf8');
const routing=fs.readFileSync(path.join(root,'language-routing.js'),'utf8');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'catalog.json'),'utf8'));
const guides=['guide.json','guide-mobile.json'].map(name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8')));
const paths=['/','/spreadsheet/','/categories/','/guide/','/image-search/',...Array.from({length:10},(_,i)=>'/category/'+i+'/')];
for(const pathname of paths){
 const nodes=new Map();
 const node=key=>{if(!nodes.has(key))nodes.set(key,{innerHTML:'',textContent:'',style:{},classList:{contains:()=>false,toggle(){}},querySelectorAll:()=>[],querySelector:()=>node('child'),getAttribute:()=>'',setAttribute(){},focus(){}});return nodes.get(key)};
 const document={querySelector:node,querySelectorAll:()=>[],getElementById:node,fonts:{ready:{then(){}}}};
 const location={pathname,search:'',hash:'',href:'https://cssbuyvip.com'+pathname,origin:'https://cssbuyvip.com'};
 const context=vm.createContext({document,location,localStorage:{},sessionStorage:{},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},URL,URLSearchParams,Intl,console,requestAnimationFrame(){},history:{replaceState(){}}});
 vm.runInContext(routing+'\n'+experience+'\n'+appSource,context);
 context.inputCatalog=catalog;context.inputGuides=guides;
 vm.runInContext('catalog=inputCatalog;guideData=inputGuides[0];mobileGuideData=inputGuides[1];translate=()=>{};bindProductGallery=()=>{};bindOtherAgents=()=>{};balanceCategoryRows=()=>{};',context);
 let body;
 if(pathname==='/image-search/')body='<section class="hero"><h1>Search by photo</h1><p>Find your next favorite. Check the photos. Shop with confidence.</p><a href="/spreadsheet/">Browse the spreadsheet</a></section>';
 else {vm.runInContext('render()',context);body=node('#app').innerHTML;}
 if(!body.includes('<h1'))throw Error('Missing heading: '+pathname);
 const file=path.join(root,pathname,'index.html');
 const html=fs.readFileSync(file,'utf8').replace(/<main id="app">[\s\S]*?<\/main>/,'<main id="app">'+body+'</main>');
 fs.writeFileSync(file,html);
}
console.log('Pre-rendered',paths.length,'core pages with existing rendering functions');
