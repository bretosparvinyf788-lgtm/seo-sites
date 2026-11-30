// Each translated page has its own stable URL; currency remains independent.
const cssvipLanguageCodes=['en','de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','zh-CN','th'];
function splitLanguagePath(path){
 const first=path.split('/')[1];
 const code=cssvipLanguageCodes.find(c=>c.toLowerCase()===first.toLowerCase());
 return code?{code,path:path.slice(first.length+1)||'/'}:{code:'en',path};
}
const routeLocale=splitLanguagePath(location.pathname).code;
const routePath=splitLanguagePath(location.pathname).path;
function languagePath(code,path=routePath){return (code==='en'?'':'/'+code)+path;}
function localizeNavigation(){
 for(const [selector,attr] of [['a[href]','href'],['form[action]','action']]){
  document.querySelectorAll(selector).forEach(el=>{
   const raw=el.getAttribute(attr);if(!raw||raw.startsWith('#'))return;
   let url;try{url=new URL(raw,location.href)}catch{return}
   if(url.origin!==location.origin)return;
   const base=splitLanguagePath(url.pathname).path;
   if(!/^(?:\/|\/(?:spreadsheet|categories|guide|image-search)\/?|\/category\/[0-9]\/?|\/product\/(?:\d{9,12}|source-\d+)\/?)$/.test(base))return;
   el.setAttribute(attr,languagePath(lang,base)+url.search+url.hash);
  });
 }
}
function updateLanguageSeo(){
 if(!validRoute)return;
 const origin='https://cssbuyvip.com',base=routePath.endsWith('/')?routePath:routePath+'/';
 document.querySelectorAll('link[rel="canonical"],link[rel="alternate"][hreflang]').forEach(el=>el.remove());
 const canonical=document.createElement('link');canonical.rel='canonical';canonical.href=origin+languagePath(lang,base);document.head.append(canonical);
 for(const code of [...cssvipLanguageCodes,'x-default']){const link=document.createElement('link');link.rel='alternate';link.hreflang=code;link.href=origin+languagePath(code==='x-default'?'en':code,base);document.head.append(link)}
}
