// Pages advanced mode: only language-prefixed HTML requests invoke this handler.
const codes=['en','de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','zh-CN','th'];
const origin='https://cssbuyvip.com';
const route=/^(?:\/|\/(?:spreadsheet|categories|guide|image-search)\/|\/category\/[0-9]\/|\/product\/(?:\d{9,12}|source-\d+)\/)$/;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decodeEntities=s=>s.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi,(full,key)=>{if(key[0]==='#'){const n=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):Number(key.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):full}return {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'}[key.toLowerCase()]||full});
const nativeNames=['English','Deutsch','Français','Español','Italiano','Português','Nederlands','Polski','Svenska','Dansk','Norsk','Suomi','Čeština','Română','Magyar','Ελληνικά','Türkçe','Русский','Українська','العربية','日本語','한국어','简体中文','ไทย'];
function pathFor(code,path){return (code==='en'?'':'/'+code)+path;}
function seoHead(code,path){return '<link rel="canonical" href="'+origin+pathFor(code,path)+'">'+[...codes,'x-default'].map(c=>'<link rel="alternate" hreflang="'+c+'" href="'+origin+pathFor(c==='x-default'?'en':c,path)+'">').join('');}
class TextTranslator{
 constructor(dictionary){this.dictionary=dictionary;this.pending='';}
 text(chunk){
  this.pending+=chunk.text;
  if(!chunk.lastInTextNode){chunk.remove();return}
  const text=this.pending;this.pending='';const decoded=decodeEntities(text),key=decoded.trim();
  const translated=this.dictionary[key];
  if(translated)chunk.replace(decoded.replace(key,translated));
  else chunk.replace(text,{html:true});
 }
}
export default {
 async fetch(request,env){
  const url=new URL(request.url),first=url.pathname.split('/')[1];
  const code=codes.find(c=>c.toLowerCase()===first.toLowerCase());
  if(!code)return env.ASSETS.fetch(request);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  let path=url.pathname.slice(first.length+1)||'/';
  if(!path.endsWith('/'))path+='/';
  if(!route.test(path))return new Response('Page not found',{status:404,headers:{'X-Robots-Tag':'noindex'}});
  const normalized=pathFor(code,path);
  if(url.pathname!==normalized){url.pathname=normalized;return Response.redirect(url.href,301)}
  const assetUrl=new URL(request.url);assetUrl.pathname=path;
  // GET the body even for HEAD so conditional requests cannot expose English metadata.
  const assetRequest=new Request(assetUrl,{method:'GET'});
  try{
   const [asset,locale]=await Promise.all([
    env.ASSETS.fetch(assetRequest),
    env.ASSETS.fetch(new Request(new URL('/locales/'+code+'.json',request.url)))
   ]);
   if(!asset.ok)return new Response(asset.body,{status:asset.status,headers:{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}});
   if(!locale.ok)throw Error('Missing locale '+code);
   // Each versioned locale is a bounded, build-owned JSON asset (under 250 KB).
   const dictionary=await locale.json(),t=s=>dictionary[decodeEntities(s)]||decodeEntities(s);
   const headers=new Headers(asset.headers);
   for(const name of ['etag','content-length','content-encoding','last-modified'])headers.delete(name);
   headers.set('Content-Type','text/html; charset=utf-8');headers.set('Content-Language',code);
   headers.set('Cache-Control','public, max-age=0, s-maxage=3600');
   const response=new Response(asset.body,{status:200,headers});
   const translator=new TextTranslator(dictionary);
   const localized=new HTMLRewriter()
    .on('html',{element(el){el.setAttribute('lang',code);el.setAttribute('dir',code==='ar'?'rtl':'ltr')}})
    .on('link[rel="canonical"],link[rel="alternate"][hreflang]',{element(el){el.remove()}})
    .on('head',{element(el){el.append(seoHead(code,path),{html:true})}})
    .on('title',{element(el){const labels={'/':'CSSBuy '+t('Spreadsheet'),'/spreadsheet/':t('The spreadsheet.'),'/categories/':t('Browse categories'),'/guide/':t('How to order'),'/image-search/':t('Search by photo')};if(labels[path])el.setInnerContent(labels[path]+' | CSSBuy VIP')}})
    .on('body',translator)
    .on('[data-t]',{element(el){el.setInnerContent(t(el.getAttribute('data-t')))}})
    .on('[aria-label],[placeholder],[title]',{element(el){for(const attr of ['aria-label','placeholder','title']){const value=el.getAttribute(attr);if(value)el.setAttribute(attr,t(value))}}})
    .on('a[href],form[action]',{element(el){const attr=el.tagName==='form'?'action':'href',raw=el.getAttribute(attr);if(!raw||raw.startsWith('#'))return;let link;try{link=new URL(raw,request.url)}catch{return}if(link.origin!==url.origin||!route.test(link.pathname))return;el.setAttribute(attr,pathFor(code,link.pathname)+link.search+link.hash)}})
    .on('#langBtn .picker-label',{element(el){el.setInnerContent(nativeNames[codes.indexOf(code)])}})
    .transform(response);
   return request.method==='HEAD'?new Response(null,{status:localized.status,headers:localized.headers}):localized;
  }catch(error){
   console.error(JSON.stringify({event:'locale_render_failed',locale:code,path,message:error.message}));
   return new Response('This language page could not load. Please try again.',{status:503,headers:{'Retry-After':'60','X-Robots-Tag':'noindex'}});
  }
 }
};
