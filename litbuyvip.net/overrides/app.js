'use strict';

const config = window.litbuyConfig;
const {categories, faq} = window.findsContent;
const languages = Object.entries({
  en:'English',de:'Deutsch',fr:'Français',es:'Español',it:'Italiano',pt:'Português',
  nl:'Nederlands',pl:'Polski',sv:'Svenska',da:'Dansk',no:'Norsk',fi:'Suomi',
  cs:'Čeština',ro:'Română',hu:'Magyar',el:'Ελληνικά',tr:'Türkçe',ru:'Русский',
  uk:'Українська',ar:'العربية',ja:'日本語',ko:'한국어','zh-CN':'简体中文',th:'ไทย'
});
const rates = {
  USD:[1,'$'],EUR:[.92,'€'],GBP:[.79,'£'],CAD:[1.4,'C$'],AUD:[1.54,'A$'],
  NZD:[1.68,'NZ$'],CHF:[.88,'CHF '],SEK:[10.6,'kr '],NOK:[10.9,'kr '],
  DKK:[6.87,'kr '],PLN:[3.98,'zł '],CZK:[23.3,'Kč '],HUF:[375,'Ft '],
  RON:[4.58,'lei '],TRY:[34,'₺'],JPY:[150,'¥'],KRW:[1400,'₩'],CNY:[7.25,'¥'],
  HKD:[7.78,'HK$'],SGD:[1.35,'S$'],THB:[35,'฿'],AED:[3.67,'د.إ '],
  SAR:[3.75,'﷼ '],INR:[84,'₹'],BRL:[5.8,'R$'],MXN:[20,'MX$']
};
const iconPaths = {
  camera:'M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  menu:'M4 6h16M4 12h16M4 18h16',
  chevron:'m6 9 6 6 6-6',
  previous:'m15 6-6 6 6 6',
  next:'m9 6 6 6-6 6',
  search:'M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 5 5',
  shoe:'M3 15 7 9l4 2 2-3 3 6 5 1v4H3v-4Zm0 2h18',
  tee:'M8 4 3 7l2 5 3-1v9h8v-9l3 1 2-5-5-3c0 3-8 3-8 0Z',
  coat:'m8 4-4 3-2 11 4 1 2-8v9h8v-9l2 8 4-1-2-11-4-3M12 7v13M8 4l4 3 4-3',
  hoodie:'M8 8V6a4 4 0 0 1 8 0v2l4 3v7h-4v2H8v-2H4v-7l4-3Zm0 0 4 4 4-4M12 12v4',
  pants:'M6 3h12l2 18h-5l-3-12-3 12H4L6 3Zm0 4h12',
  belt:'M3 9h18v6H3zM8 7h7v10H8zm7 5h3',
  bag:'M4 8h16l2 12H2L4 8Zm4 1V6a4 4 0 0 1 8 0v3',
  perfume:'M9 3h6v5H9zM7 11l2-3h6l2 3v10H7zM9 14h6',
  tech:'M6 2h12v20H6zM10 18h4',
  other:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
};
const categoryIcons = ['shoe','tee','coat','hoodie','pants','belt','bag','perfume','tech','other'];
const icon = key => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[key]}"/></svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = document.querySelector('#app');
const header = document.querySelector('#header');
const footer = document.querySelector('#footer');
const params = new URLSearchParams(location.search);
const path = location.pathname.replace(/index\.html$/, '');
const route = path.split('/')[1];
const imageSearchLabel = 'Image Search';
const nav = [['/','Home'],['/spreadsheet/','Spreadsheet'],['/categories/','Categories'],['/guide/','How to order'],['/faq/','FAQ']];
const purchase = id => `https://litbuy.com/product/2/${encodeURIComponent(id)}?inviteCode=${config.inviteCode}`;

function stored(key, area = 'localStorage') {
  try { return window[area].getItem(key); } catch { return null; }
}
function remember(key, value, area = 'localStorage') {
  try { window[area].setItem(key, value); } catch { /* Preferences are optional. */ }
}
let lang = params.get('lang') || 'en';
if (!languages.some(([code]) => code === lang)) lang = 'en';
if (params.has('lang')) remember('litbuy-language',lang);
let currency = stored('litbuy-currency');
if (!Object.hasOwn(rates,currency)) currency = 'USD';
let dict = {};
let productNames = {};
let baseProductNames = {};
let requestedLanguage = lang;
const productNameRequests = new Map();
let catalog = [];
let products = new Map();
let productGallery = null;
let purchasingAgents = [];
let gallerySelection = null;
let page = Math.max(1, Number.parseInt(params.get('page'),10) || 1);
let photo = null;
let photoBusy = false;
let photoError = '';
const photoStorageKey = 'litbuy-photo-v2';
const photoScrollKey = 'litbuy-photo-scroll';
try { photo = JSON.parse(stored(photoStorageKey, 'sessionStorage')); } catch { /* Discard invalid session data. */ }
if (photo && (!Array.isArray(photo.ids) || !photo.ids.every(id=>typeof id === 'string'))) photo=null;
function message(value, replacements = {}) {
  return (dict[lang]?.[value] || value).replace(/\{(\w+)\}/g,
    (token, key) => Object.hasOwn(replacements,key) ? replacements[key] : token);
}
const t = (value, replacements) => esc(message(value,replacements));
const localNumber = number => number.toLocaleString(lang);
const productName = product => {
  const local=productNames[product.name];
  if (local && (['zh-CN','ja'].includes(lang) || !/[\u3400-\u9fff]/.test(local))) return local;
  const english=baseProductNames[product.name] || product.name;
  return productNames[english] || english;
};
const labels = c => t(categories[c]?.name || 'Other Stuff');
const displayPrice = price => {
  if (!(price > 0)) return message('Check on LitBuy');
  const [rate, symbol] = rates[currency];
  const digits = ['JPY','KRW'].includes(currency) ? 0 : 2;
  return symbol + new Intl.NumberFormat(lang,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(price * rate);
};

function localizedHtml(html) {
  return html.replace(/href="([/?][^"]*)"/g, (attribute, href) => {
    if (href.startsWith('//')) return attribute;
    const url = new URL(href.replaceAll('&amp;', '&'), location.href);
    url.searchParams.set('lang', lang);
    return `href="${esc(url.pathname + url.search + url.hash)}"`;
  });
}

function brand() {
  return '<a class="brand" href="/"><img src="/assets/litbuy-logo.png" width="38" height="38" alt=""><span>LitBuy<span class="brand-suffix"> VIP</span></span></a>';
}
function join(classes = 'btn primary') {
  return `<a class="${classes}" href="${config.registerUrl}" rel="sponsored noopener" target="_blank">Join LitBuy</a>`;
}
function headerHtml() {
  const menuOpen = header.classList.contains('open');
  const selectedLanguage = languages.find(([code]) => code === lang)[1];
  header.innerHTML = localizedHtml(`<div class="wrap mast-inner">${brand()}
    <button class="btn menu" id="menu" type="button" aria-label="${t("Menu")}" aria-controls="navigation settings" aria-expanded="${menuOpen}">${icon('menu')}</button>
    <nav id="navigation" aria-label="${t("Primary navigation")}">${nav.map(([url,label]) =>
      `<a href="${url}"${path === url || (route === 'category' && url === '/categories/') ? ' aria-current="page"' : ''}>${label === imageSearchLabel ? icon('camera') : ''}${t(label)}</a>`).join('')}</nav>
    <div class="options" id="settings">
      <div class="pick"><button class="btn" type="button" data-panel="language-options" aria-controls="language-options" aria-expanded="false" aria-label="${t('Language')}, ${esc(selectedLanguage)}">${esc(selectedLanguage)}${icon('chevron')}</button>
      <div class="pick-panel" id="language-options" hidden>${languages.map(([code,label]) => `<button type="button" lang="${code}" data-language="${code}" aria-pressed="${lang === code}">${esc(label)}</button>`).join('')}</div></div>
      <div class="pick"><button class="btn" type="button" data-panel="currency-options" aria-controls="currency-options" aria-expanded="false" aria-label="${t('Currency')}, ${currency}">${currency}${icon('chevron')}</button>
      <div class="pick-panel" id="currency-options" hidden>${Object.entries(rates).map(([code,[,symbol]]) => `<button type="button" data-currency="${code}" aria-pressed="${currency === code}">${code} ${esc(symbol.trim())}</button>`).join('')}</div></div>
      ${join()}
    </div></div>`);
}
function footerHtml() {
  footer.innerHTML = localizedHtml(`<div class="wrap"><div class="foot-inner">${brand()}<div class="foot-links">
    <a href="/spreadsheet/">${t('Spreadsheet')}</a><a href="/categories/">${t('Categories')}</a><a href="/faq/">${t('FAQ')}</a>
    ${join('')}
    </div></div><p class="disclosure">${t("Independent product directory. Some links contain our LitBuy referral code.")} ${t('Catalog and reference photos from {site}.').replace('{site}','<a href="https://kakobuymake.com">kakobuymake.com</a>')}</p></div>`);
}
function searchBar(value = '') {
  return `<form class="search" action="/spreadsheet/" role="search">${icon('search')}
    <input type="hidden" name="lang" value="${esc(lang)}"><input name="q" type="search" aria-label="${t('Search')}" placeholder="${t('Search sneakers, hoodies, bags…')}" value="${esc(value)}">
    <button type="submit" class="btn primary">${t('Search')}</button></form>`;
}
function categoryList({active = -1} = {}) {
  return `<div class="categories">${categories.map(({name},idx) =>
    `<a class="category" href="/category/${idx}/"${idx === active ? ' aria-current="page"' : ''}>${icon(categoryIcons[idx])}
    <span>${t(name)}</span></a>`).join('')}</div>`;
}
function categoryDescriptions() {
  return `<section class="section category-descriptions" aria-labelledby="category-descriptions-title">
    <div class="section-head"><h2 id="category-descriptions-title">${t("Category descriptions")}</h2></div>
    <div class="category-notes">
      ${categories.map(({name,homeDescription},index) => `<a class="category-note" href="/category/${index}/">
        <span class="category-note-icon">${icon(categoryIcons[index])}</span>
        <div><h3>${t(name)}</h3><p>${t(homeDescription)}</p></div>
      </a>`).join('')}
    </div>
  </section>`;
}
function categoryDirectory() {
  return `<div class="wrap category-directory">
    <div class="subhead"><h1>${t('Browse categories')}</h1></div>
    <div class="category-directory-grid">
      ${categories.map(({name,directoryDescription},index) => `<a class="category-directory-card" href="/category/${index}/">
        <h2>${t(name)}</h2><p>${t(directoryDescription)}</p>
      </a>`).join('')}
    </div>
  </div>`;
}
function card(p) {
  return `<a class="card" href="/product/${esc(p.id)}/"><div class="card-img"><span aria-hidden="true">${t("Photo unavailable")}</span>
    <img loading="lazy" decoding="async" src="${esc(p.image)}" alt="${esc(productName(p))}"></div>
    <div class="card-info"><small>${labels(p.cat)}</small><h3>${esc(productName(p))}</h3>${p.purchaseUnavailable ? '' : `<span class="price" dir="ltr">${esc(displayPrice(p.price))}</span>`}</div></a>`;
}
function grid(items, extra = '') {
  return items.length ? `<div class="grid ${extra}">${items.map(card).join('')}</div>` : `<p class="empty">${t("No items match this search.")}</p>`;
}
function featured() {
  const chosen = [];
  for (const cat of [6,0,2,3,4,1,0,6,3,4,0,2,1,6,4]) {
    const item = catalog.find(p => p.cat === cat && !chosen.includes(p));
    if (item) chosen.push(item);
  }
  return chosen;
}
function showcaseItem(product, index) {
  return `<a class="showcase-item showcase-item-${index + 1}" href="/product/${esc(product.id)}/" aria-label="${esc(productName(product))}">
    <img src="${esc(product.image)}" alt="" width="480" height="480" decoding="async"${index === 0 ? ' fetchpriority="high"' : ''}>
    <span class="showcase-caption"><span>${labels(product.cat)}</span>${product.purchaseUnavailable ? '' : `<strong dir="ltr">${esc(displayPrice(product.price))}</strong>`}</span>
  </a>`;
}
function editionTile(p, cls='', eager=false) {
 return `<a class="edition-tile ${cls}" href="/product/${esc(p.id)}/"><div class="edition-photo"><img src="${esc(p.image)}" alt="${esc(productName(p))}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async"></div><div class="edition-tile-meta"><div><small>${labels(p.cat)}</small><h3>${esc(productName(p))}</h3></div>${p.purchaseUnavailable ? '' : `<span dir="ltr">${esc(displayPrice(p.price))}</span>`}</div></a>`;
}
function home() {
 const picks=featured();
 return `<div class="wrap edition-home">
 <section class="edition-cover" aria-labelledby="edition-title">
   <div class="edition-cover-copy"><div class="edition-tag">LITBUY VIP <span>${t('All finds')}</span></div>
   <h1 id="edition-title">LitBuy VIP <span>${t('Spreadsheet')}</span></h1>
   <p>${t("Browse {count} products. Compare photos and view listings on LitBuy.",{count:localNumber(catalog.length)})}</p>
   ${searchBar()}
   <div class="edition-cover-bottom"><a href="/spreadsheet/">${t('View spreadsheet')}</a><span>${t('{count} products',{count:localNumber(catalog.length)})}</span></div></div>
   <div class="edition-cover-picks">${editionTile(picks[1],'edition-cover-main',true)}<div class="edition-cover-stack">${editionTile(picks[0],'edition-cover-small',true)}${editionTile(picks[2],'edition-cover-small',true)}</div></div>
 </section>
 <nav class="edition-category-ribbon" aria-label="${t('Browse categories')}">${categories.map(({name},i)=>`<a href="/category/${i}/">${icon(categoryIcons[i])}<span>${t(name)}</span></a>`).join('')}</nav>
 <section class="edition-collection" aria-labelledby="edition-products-title"><div class="edition-section-head"><div><span class="edition-overline">LITBUY VIP</span><h2 id="edition-products-title">${t('Featured products')}</h2></div><a class="edition-link" href="/spreadsheet/">${t('All finds')}<span class="edition-dot" aria-hidden="true"></span></a></div>
 <div class="edition-product-grid">${picks.slice(3).map(p=>editionTile(p)).join('')}</div>
 </section>
 <section class="edition-guide"><div class="edition-guide-title"><span class="edition-overline">LITBUY VIP</span><h2>${t('How to order')}</h2></div><div class="edition-guide-body"><p>${t('Compare listing details, review QC photos and plan shipping before you order.')}</p><div><a href="/guide/?device=desktop">${icon('search')}${t('Desktop')}</a><a href="/guide/?device=mobile">${icon('tech')}${t('Mobile')}</a></div></div></section>
 <section class="edition-faq" id="faq"><div><span class="edition-overline">LITBUY VIP</span><h2>${t('Frequently asked questions')}</h2></div><div class="edition-questions">${faq.map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join('')}</div></section>
 </div>`;
}

function faqGuidance(index) {
 const text=message(window.vipFaq.guidance[index]);
 const sentences=typeof Intl.Segmenter === 'function'
  ? [...new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text)].map(part=>part.segment.trim()).filter(Boolean)
  : [text];
 return `<ol class="faq-guidance-list">${sentences.map(sentence=>`<li>${esc(sentence)}</li>`).join('')}</ol>`;
}

function faqPage() {
 const {questions,groups,finalChecks}=window.vipFaq;
 return `<div class="wrap faq-page" id="faq-page">
 <div class="subhead"><span class="vip-eyebrow">LITBUY VIP</span><h1>${t('Frequently asked questions')}</h1><p>${t('Independent product directory. Some links contain our LitBuy referral code.')}</p></div>
 <nav class="faq-topics" aria-label="${t('FAQ')}">${groups.map((group,i)=>`<a href="#faq-topic-${i}">${t(group.title)}</a>`).join('')}</nav>
 <div class="faq-topic-grid">${groups.map((group,i)=>`<section class="faq-topic" id="faq-topic-${i}" aria-labelledby="faq-heading-${i}"><h2 id="faq-heading-${i}">${t(group.title)}</h2><div class="edition-questions">${group.items.map(index=>{const [q,a]=questions[index];return `<details id="faq-question-${index}"><summary>${t(q)}</summary><div class="faq-answer"><p>${t(a)}</p><h3>${t('Detailed guidance')}</h3>${faqGuidance(index)}<h3>${t('Before you continue')}</h3><p>${t(finalChecks[index])}</p></div></details>`;}).join('')}</div></section>`).join('')}</div>
 </div>`;
}

const verifiedMobileGuideScreenshots = {"1":[{"src":"/assets/guide/mobile-search-home.png","width":380,"height":594},{"src":"/assets/guide/mobile-search-fields.png","width":386,"height":306},{"src":"/assets/guide/mobile-search-product-link.jpeg","width":609,"height":551}],"3":[{"src":"/assets/guide/mobile-style-options.png","width":382,"height":662}],"4":[{"src":"/assets/guide/mobile-confirm-order.png","width":379,"height":821}],"7":[{"src":"/assets/guide/mobile-order-photos.png","width":384,"height":460},{"src":"/assets/guide/mobile-warehouse-qc-entry.png","width":320,"height":299}],"6":[{"src":"/assets/guide/mobile-seller-dispatch.png","width":321,"height":244},{"src":"/assets/guide/mobile-order-status-filter.png","width":323,"height":680},{"src":"/assets/guide/mobile-domestic-tracking.png","width":381,"height":313}],"8":[{"src":"/assets/guide/mobile-create-parcel-address.png","width":323,"height":699},{"src":"/assets/guide/mobile-parcel-options.png","width":323,"height":699}],"5":[{"src":"/assets/guide/mobile-checkout-payment.png","width":383,"height":760}],"9":[{"src":"/assets/guide/mobile-international-parcel-overview.png","width":323,"height":328,"kind":"parcel"},{"src":"/assets/guide/mobile-confirm-receipt.png","width":323,"height":328,"kind":"receipt"}],"0":[{"src":"/assets/guide/mobile-vip-registration-entry-20261224.jpg","width":375,"height":420,"date":"2026-12-24","brand":"LitBuy VIP","officialExample":false,"kind":"registration-entry"}],"2":[{"src":"/assets/guide/mobile-vip-purchase-entry-7938305006-20261224.jpg","width":362,"height":279,"date":"2026-12-24","brand":"LitBuy VIP","officialExample":false,"kind":"purchase-entry"}]};
const verifiedDesktopGuideScreenshots = {"0":[{"src":"/assets/guide/desktop-register-20261013.jpg","width":1363,"height":936,"date":"2026-10-13"}],"3":[{"src":"/assets/guide/desktop-litbuy-options-7938305006-20261224.jpg","width":600,"height":620,"date":"2026-12-24","brand":"LitBuy","officialExample":false}],"1":[{"src":"/assets/guide/desktop-vip-search-20261224.jpg","width":1425,"height":650,"date":"2026-12-24","brand":"LitBuy VIP","officialExample":false}],"2":[{"src":"/assets/guide/desktop-litbuy-listing-7938305006-20261224.jpg","width":1240,"height":850,"date":"2026-12-24","brand":"LitBuy","officialExample":false}],"4":[{"src":"/assets/guide/mobile-confirm-order.png","width":379,"height":821,"sourceDevice":"mobile","officialExample":true,"desktopReference":true}],"5":[{"src":"/assets/guide/mobile-checkout-payment.png","width":383,"height":760,"sourceDevice":"mobile","officialExample":true,"desktopReference":true}],"6":[{"src":"/assets/guide/mobile-seller-dispatch.png","width":321,"height":244,"sourceDevice":"mobile","officialExample":true,"desktopReference":true},{"src":"/assets/guide/mobile-order-status-filter.png","width":323,"height":680,"sourceDevice":"mobile","officialExample":true,"desktopReference":true},{"src":"/assets/guide/mobile-domestic-tracking.png","width":381,"height":313,"sourceDevice":"mobile","officialExample":true,"desktopReference":true}],"7":[{"src":"/assets/guide/mobile-order-photos.png","width":384,"height":460,"sourceDevice":"mobile","officialExample":true,"desktopReference":true},{"src":"/assets/guide/mobile-warehouse-qc-entry.png","width":320,"height":299,"sourceDevice":"mobile","officialExample":true,"desktopReference":true}],"8":[{"src":"/assets/guide/mobile-create-parcel-address.png","width":323,"height":699,"sourceDevice":"mobile","officialExample":true,"desktopReference":true},{"src":"/assets/guide/mobile-parcel-options.png","width":323,"height":699,"sourceDevice":"mobile","officialExample":true,"desktopReference":true}],"9":[{"src":"/assets/guide/mobile-international-parcel-overview.png","width":323,"height":328,"kind":"parcel","sourceDevice":"mobile","officialExample":true,"desktopReference":true},{"src":"/assets/guide/mobile-confirm-receipt.png","width":323,"height":328,"kind":"receipt","sourceDevice":"mobile","officialExample":true,"desktopReference":true}]};
const guideOfficialExampleLabels = {"en":["Official example","Parcel overview","Confirm receipt"],"zh-CN":["官方示例","包裹概览","确认收货"],"de":["Offizielles Beispiel","Paketübersicht","Empfang bestätigen"],"fr":["Exemple officiel","Aperçu du colis","Confirmer la réception"],"es":["Ejemplo oficial","Resumen del paquete","Confirmar recepción"],"it":["Esempio ufficiale","Riepilogo del pacco","Conferma ricezione"],"pt":["Exemplo oficial","Resumo do pacote","Confirmar receção"],"nl":["Officieel voorbeeld","Pakketoverzicht","Ontvangst bevestigen"],"pl":["Oficjalny przykład","Przegląd paczki","Potwierdź odbiór"],"sv":["Officiellt exempel","Paketöversikt","Bekräfta mottagande"],"da":["Officielt eksempel","Pakkeoversigt","Bekræft modtagelse"],"no":["Offisielt eksempel","Pakkeoversikt","Bekreft mottak"],"fi":["Virallinen esimerkki","Paketin yleiskuva","Vahvista vastaanotto"],"cs":["Oficiální příklad","Přehled zásilky","Potvrdit převzetí"],"ro":["Exemplu oficial","Prezentarea coletului","Confirmă primirea"],"hu":["Hivatalos példa","Csomag áttekintése","Átvétel megerősítése"],"el":["Επίσημο παράδειγμα","Επισκόπηση δέματος","Επιβεβαίωση παραλαβής"],"tr":["Resmî örnek","Paket özeti","Teslim almayı onayla"],"ru":["Официальный пример","Обзор посылки","Подтвердить получение"],"uk":["Офіційний приклад","Огляд посилки","Підтвердити отримання"],"ar":["مثال رسمي","نظرة عامة على الطرد","تأكيد الاستلام"],"ja":["公式の例","荷物の概要","受取確認"],"ko":["공식 예시","택배 개요","수령 확인"],"th":["ตัวอย่างจากทางการ","ภาพรวมพัสดุ","ยืนยันการรับสินค้า"]};
const guideMobileReferenceLabels = {"en":"Official mobile interface reference","de":"Referenz: offizielle Mobilansicht","fr":"Référence : interface mobile officielle","es":"Referencia de la interfaz móvil oficial","it":"Riferimento: interfaccia mobile ufficiale","pt":"Referência da interface móvel oficial","nl":"Referentie: officiële mobiele interface","pl":"Oficjalny widok mobilny — przykład","sv":"Referens: officiellt mobilgränssnitt","da":"Reference: officiel mobilgrænseflade","no":"Referanse: offisielt mobilgrensesnitt","fi":"Viite: virallinen mobiilinäkymä","cs":"Ukázka oficiálního mobilního rozhraní","ro":"Referință: interfața mobilă oficială","hu":"Hivatalos mobilfelület – példa","el":"Αναφορά επίσημης διεπαφής κινητού","tr":"Resmî mobil arayüz referansı","ru":"Пример официального мобильного интерфейса","uk":"Приклад офіційного мобільного інтерфейсу","ar":"مرجع الواجهة الرسمية للهاتف","ja":"公式モバイル画面の参考例","ko":"공식 모바일 화면 참고","zh-CN":"官方手机界面参考","th":"ภาพอ้างอิงหน้าจอมือถืออย่างเป็นทางการ"};
function guideScreenshotGallery(index, mobile, title) {
 const device=mobile ? 'mobile' : 'desktop';
 const deviceLabel=mobile ? 'Mobile' : 'Desktop';
 const shots=(mobile ? verifiedMobileGuideScreenshots : verifiedDesktopGuideScreenshots)[index] || [];
 if (!shots.length) return '';
 return `<div class="guide-screenshots">${shots.map(shot=>{const officialLabels=guideOfficialExampleLabels[lang] || guideOfficialExampleLabels.en;const screenshotLabel=shot.kind === 'parcel' ? officialLabels[1] : shot.kind === 'receipt' ? officialLabels[2] : '';const caption=`${esc(shot.brand || 'LitBuy')} · ${t(shot.sourceDevice === 'mobile' ? 'Mobile' : deviceLabel)}${shot.desktopReference ? ` · ${esc(guideMobileReferenceLabels[lang])}` : ''}${shot.date ? ` · ${esc(shot.date)}` : ''}${(mobile || shot.desktopReference) && shot.officialExample !== false ? ` · ${esc(officialLabels[0])}${screenshotLabel ? ` · ${esc(screenshotLabel)}` : ''} · ${t('Check on LitBuy')}` : ''}`;return `<figure class="guide-screenshot"><button class="guide-screenshot-button" type="button" data-zoom="${esc(shot.src)}" data-guide-zoom="${device}" data-zoom-alt="${t(title)} · ${caption}" aria-label="${t('Enlarge photo')} · ${t(title)}"><img src="${esc(shot.src)}" width="${shot.width}" height="${shot.height}" loading="lazy" decoding="async" alt="${t(title)} · ${caption}"></button><figcaption><span>${caption}</span><span>${t('Enlarge photo')}</span></figcaption></figure>`;}).join('')}</div>`;
}

function buyingGuide(){
 const mobile = params.get('device') === 'mobile';
 return `<div class="wrap guide-page"><div class="subhead"><span class="vip-eyebrow">LITBUY VIP</span><h1>${t('How to order')}</h1><p>${t('Compare listing details, review QC photos and plan shipping before you order.')}</p></div><nav class="guide-tabs"><a class="btn ${!mobile?'primary':''}" href="?device=desktop">${t('Desktop')}</a><a class="btn ${mobile?'primary':''}" href="?device=mobile">${t('Mobile')}</a></nav><div class="guide-steps">${window.vipGuide.map((step,i)=>`<article class="guide-step"><span class="guide-step-count">${i+1}</span><div><h2>${t(step[0])}</h2><p>${t(step[mobile?2:1])}</p>${guideScreenshotGallery(i,mobile,step[0])}${i===0?join():''}${i===2?`<a class="btn" href="${purchase(config.exampleId)}" target="_blank" rel="sponsored noopener">${t('Open example listing')}</a>`:''}</div></article>`).join('')}</div></div>`;
}

function listing() {
  const cat = route === 'category' ? Number(path.split('/')[2]) : -1;
  if (route === 'category' && !categories[cat]) return notFound();
  const q = (params.get('q') || '').trim();
  const itemId = q.match(/(?:itemID=|\/product\/2\/)(\d{9,12})/i)?.[1];
  const key = (itemId || q).normalize('NFC').toLowerCase();
  const sort = params.get('sort') || 'recent';
  const rows = catalog.filter(p => (cat < 0 || p.cat === cat || p.sourceCategories?.includes(cat)) &&
    (!key || `${productName(p)} ${p.name} ${p.id} ${p.sourceName || ''}`.normalize('NFC').toLowerCase().includes(key)));
  if (sort === 'low') rows.sort((a,b) => (a.price > 0 ? a.price : Infinity) - (b.price > 0 ? b.price : Infinity));
  if (sort === 'high') rows.sort((a,b) => (b.price > 0 ? b.price : 0) - (a.price > 0 ? a.price : 0));
  const max = Math.max(1,Math.ceil(rows.length / 48));
  page = Math.min(page,max);
  const heading = cat >= 0 ? labels(cat) : q ? t('Search results') : `LitBuy ${t('Spreadsheet')}`;
  return `<div class="wrap"><div class="subhead"><h1>${heading}</h1>
    ${cat >= 0 ? `<p class="muted">${t(categories[cat].summary)}</p>` : ''}${searchBar(q)}</div>
    <div class="section">${categoryList({active:cat})}</div>
    <section class="section"><div class="section-head"><strong>${t("{count} products", {count:localNumber(rows.length)})}</strong>
    <label class="sort"><select id="sort" class="btn" aria-label="${t("Sort products")}">
      ${[['recent','Newest first'],['low','Price: low to high'],['high','Price: high to low']].map(([id,label]) => `<option value="${id}"${sort === id ? ' selected' : ''}>${t(label)}</option>`).join('')}
    </select></label></div>${grid(rows.slice((page - 1)*48,page*48))}
    ${max > 1 ? `<nav class="pager" aria-label="${t("Catalog pages")}">${pageButton(page-1,'Previous',page === 1)}
    <span>${localNumber(page)} / ${localNumber(max)}</span>${pageButton(page+1,'Next',page === max)}</nav>` : ''}</section></div>`;
}
function pageButton(n,label,disabled) {
  const query = new URLSearchParams(params);
  query.set('page',n);
  return disabled ? `<button class="btn" disabled>${t(label)}</button>` : `<a class="btn" href="?${esc(query.toString())}">${t(label)}</a>`;
}
function imgButton(image,name,cls) {
  return `<button class="${cls}" type="button" data-zoom="${esc(image)}" aria-label="${t("Enlarge photo")}"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(image)}" alt="${esc(name)}"></button>`;
}
function photoThumbs(urls, group, selected) {
  return `<div class="thumbs gallery-thumbs gallery-thumbs--${group}" aria-label="${t(group === 'style' ? 'Style photos' : 'Product photos')}">
    ${urls.map((url,i) => `<button class="thumb" type="button" data-gallery="${esc(url)}" data-gallery-group="${group}"
      aria-pressed="${selected.group === group && selected.url === url}" aria-label="${t(group === 'style' ? 'Style {number}' : 'Product photo {number}',{number:localNumber(i+1)})}">
      <img loading="lazy" referrerpolicy="no-referrer" src="${esc(url)}" alt=""></button>`).join('')}
  </div>`;
}
function purchasingAgentPicker(productId) {
  if (!purchasingAgents.length) return '';
  const weidianUrl = encodeURIComponent(`https://weidian.com/item.html?itemID=${productId}`);
  const rows = purchasingAgents.map(agent => {
    const url = esc(agent.template.replaceAll('{id}',productId).replaceAll('{url}',weidianUrl));
    const name = esc(agent.name);
    const current = agent.id === 'litbuy';
    return `<li class="agent-row${current ? ' agent-current' : ''}" data-agent-name="${name}">
      <img src="${esc(agent.icon)}" width="32" height="32" alt="">
      <span class="agent-name"><strong>${name}</strong>${current ? `<small>${t('Current platform')}</small>` : ''}</span>
      <a class="btn" href="${url}" target="_blank" rel="sponsored noopener" aria-label="${t('Open')} · ${name}">${t('Open')}</a>
      <button class="btn" type="button" data-agent-copy="${url}" aria-label="${t('Copy link')} · ${name}">${t('Copy link')}</button>
    </li>`;
  }).join('');
  return `<button type="button" class="btn agent-trigger" data-open-agents aria-haspopup="dialog" aria-controls="agent-picker">${t('Other purchasing agents')}</button>
    <dialog id="agent-picker" class="agent-picker" aria-labelledby="agent-title">
      <div class="agent-panel">
        <div class="agent-heading"><h2 id="agent-title">${t('Other purchasing agents')}</h2>
          <form method="dialog"><button type="submit" class="btn" autofocus>${t('Close')}</button></form>
        </div>
        <input class="agent-search" type="search" aria-label="${t('Search platforms')}" placeholder="${t('Search platforms')}">
        <ul class="agent-list">${rows}</ul>
        <p class="agent-empty muted" hidden>${t('No matching platforms')}</p>
        <div class="agent-copy-status" role="status"></div>
        <input class="agent-fallback" type="text" readonly hidden aria-label="${t('Select and copy this link')}">
      </div>
    </dialog>`;
}
function itemDetail(p) {
  if (!p) return notFound();
  const gallery = productGallery?.id === p.id ? productGallery : null;
  const qc = gallery?.qc || p.qc || [];
  const images = gallery?.carousel || [];
  const styles = gallery?.styles || [];
  const selected = gallerySelection && (gallerySelection.group === 'style' ? styles : images).includes(gallerySelection.url)
    ? gallerySelection : {url:styles[0] || images[0] || p.image, group:styles.length ? 'style' : 'carousel'};
  const purchaseUrl = !p.purchaseUnavailable && /^\d{9,12}$/.test(p.id) ? purchase(p.id) : '';
  const returnPath = photo && document.referrer.startsWith(location.origin + '/photo-search/')
    ? '/photo-search/' : `/category/${p.cat}/`;
  return `<div class="wrap detail">
    <a class="back" href="${returnPath}">${returnPath === '/photo-search/' ? t('Back to photo results') : labels(p.cat)}</a>
    <div class="detail-grid"><div class="product-gallery">
    <div class="gallery-main">
      <button class="media-main" type="button" data-zoom="${esc(selected.url)}" aria-label="${t("Enlarge selected product photo")}">
        <span class="gallery-photo-unavailable">${t("Photo unavailable")}</span>
        <img fetchpriority="high" referrerpolicy="no-referrer" src="${esc(selected.url)}" alt="${esc(productName(p))}">
      </button>
      ${images.length > 1 ? `<button class="gallery-step gallery-prev" type="button" data-gallery-step="-1" aria-label="${t("Previous carousel photo")}">${icon('previous')}</button>
      <button class="gallery-step gallery-next" type="button" data-gallery-step="1" aria-label="${t("Next carousel photo")}">${icon('next')}</button>` : ''}
    </div>
    ${images.length ? `<h2 class="gallery-heading">${t("Product photos")}</h2>${photoThumbs(images,'carousel',selected)}` : `<p class="muted gallery-unavailable">${t("Seller carousel photos are unavailable for this listing.")}</p>`}
    </div><div class="product-info"><div class="product-intro"><h1>${esc(productName(p))}</h1>
    ${purchaseUrl ? `<p class="muted">${t("Weidian item {id}", {id:p.id})}</p>` : `<p class="muted">${t("This listing has no verified LitBuy purchase link.")}</p>`}
    </div><div class="product-order">${!p.purchaseUnavailable && (p.price > 0 || purchaseUrl) ? `<span class="price" dir="ltr">${esc(displayPrice(p.price))}</span>` : ''}
    ${purchaseUrl ? `<p class="muted">${t("Catalog price · check the live listing for current options and charges.")}</p>` : ''}
    ${purchaseUrl ? `<div class="buy" role="group" aria-label="${t("Purchase options")}">
    <a class="btn primary" href="${purchaseUrl}" rel="sponsored noopener" target="_blank">${t('Buy on LitBuy')}</a>
    <button class="btn" type="button" data-copy="${purchaseUrl}">${t("Copy purchase link")}</button></div>
    <p class="muted copy-status" id="copy-status" role="status"></p>
    ${purchasingAgentPicker(p.id)}` : ''}
    </div><div class="product-styles">${styles.length ? `<h2 class="gallery-heading">${t("Style photos")}</h2>${photoThumbs(styles,'style',selected)}` : `<p class="muted gallery-unavailable">${t("Seller style photos are unavailable for this listing.")}</p>`}
    </div></div></div>
    <section class="section qc"><h2>${t('QC reference photos')}</h2>
    ${qc.length ? `<div class="qc-grid">${qc.map(url => imgButton(url,productName(p),'thumb')).join('')}</div>` : `<p class="muted">${t("No additional reference photos are available for this listing.")}</p>`}</section>
  </div>`;
}
function photoPage() {
  const matches = photo?.ids.map(id => products.get(id)).filter(Boolean) || [];
  let summary = t('Find the same or similar catalog items using a photo.');
  if (photo?.needsCategory) summary = t('Select a category to finish the search.');
  if (photo?.category !== undefined) summary = labels(photo.category);
  const choose = `<button type="button" class="btn primary" data-photo-choose
    aria-describedby="photo-status"${photoBusy ? ' disabled' : ''}>${t(photo ? 'Change photo' : 'Choose photo')}</button>`;
  return `<div class="wrap image-search${photo ? ' has-photo' : ''}">
    <header class="image-search-heading">
      <h1>${t(imageSearchLabel)}</h1>
      <p>${summary}</p>
    </header>
    <section class="image-input" data-photo-drop aria-label="${t("Choose an image for search")}">
      <input id="photo-file" type="file" accept="image/*" hidden>
      ${photo ? `
        <img class="image-preview" src="${esc(photo.preview)}" alt="${t("Photo used for this search")}">
        <strong class="image-selection">${t("Selected photo")}</strong>
        <div class="image-actions">${choose}
          <button type="button" class="btn" data-photo-clear${photoBusy ? ' disabled' : ''}>${t("Clear")}</button>
        </div>` : `
        <span class="image-camera">${icon('camera')}</span>
        <div class="image-drop-copy"><h2>${t("Choose a product photo")}</h2><p>${t("Drag and drop an image here, or choose one from your device.")}</p></div>
        ${choose}
        <p class="image-limits">${t("Up to 20 MB · The search runs on your device")}</p>`}
    </section>
    <p id="photo-status" class="image-status" role="status">${t(photoBusy ? 'Comparing photos…' : photoError)}</p>
    ${photo?.needsCategory ? `<section class="image-results" aria-labelledby="photo-results-heading">
      <div class="image-results-head"><h2 id="photo-results-heading" tabindex="-1">${t("Choose a category")}</h2></div>
      <p class="muted">${t("We couldn’t confidently identify the item’s category.")}</p>
      <form id="photo-category-form" class="image-category-form">
        <select name="category" class="btn" aria-label="${t("Product category")}" required>
          <option value="">${t("Select a category")}</option>
          ${categories.map(({name},i) => `<option value="${i}">${t(name)}</option>`).join('')}
        </select>
        <button class="btn primary" type="submit"${photoBusy ? ' disabled' : ''}>${t("Search category")}</button>
      </form>
    </section>` : photo ? `<section class="image-results" aria-labelledby="photo-results-heading">
      <div class="image-results-head"><h2 id="photo-results-heading" tabindex="-1">${t("Image Search results")}</h2>
      <span class="muted">${t(matches.length === 1 ? '{count} match' : '{count} matches',{count:localNumber(matches.length)})}</span></div>
      ${matches.length ? grid(matches,'image-results-grid') : `<p class="empty">${t("No close matches. Try a clear photo with one item in view.")}</p>`}
    </section>` : ''}
    </div>`;
}
function notFound() {
  return `<div class="wrap section"><h1>${t("Page not found")}</h1><p><a class="btn" href="/spreadsheet/">${t("Open the spreadsheet")}</a></p></div>`;
}
function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  headerHtml();
  footerHtml();
  const views = {
    '':home, spreadsheet:listing, category:listing,
    categories:categoryDirectory, guide:buyingGuide, faq:faqPage,
    'photo-search':photoPage, product:() => itemDetail(products.get(path.split('/')[2]))
  };
  const openQuestions = [...app.querySelectorAll('#faq details, #faq-page details')].map(question => question.open);
  app.innerHTML = localizedHtml((views[route] || notFound)());
  app.querySelectorAll('#faq details, #faq-page details').forEach((question,index) => {
    question.open = Boolean(openQuestions[index]);
  });
  const heading = app.querySelector('h1')?.textContent;
  if (heading) document.title = route ? `${heading} | LitBuy VIP` : heading.replace('VIP','VIP ');
  lightbox.setAttribute('aria-label',message('Product image'));
  lightbox.querySelector('button').textContent = message('Close');
  lightbox.querySelector('img').alt = message('Expanded product photo');
}
function closePanels() {
  for (const panel of header.querySelectorAll('.pick-panel')) panel.hidden = true;
  for (const toggle of header.querySelectorAll('[data-panel]')) toggle.setAttribute('aria-expanded','false');
}
header.addEventListener('click', async e => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.id === 'menu') {
    button.setAttribute('aria-expanded',header.classList.toggle('open'));
    closePanels();
  }
  if (button.dataset.panel) {
    const panel = document.getElementById(button.dataset.panel);
    const nextOpen = panel.hidden;
    closePanels();
    panel.hidden = !nextOpen;
    button.setAttribute('aria-expanded',String(nextOpen));
  }
  if (button.dataset.language) {
    const nextLanguage = button.dataset.language;
    requestedLanguage = nextLanguage;
    const names = await loadProductNames(nextLanguage);
    if (requestedLanguage !== nextLanguage) return;
    lang = nextLanguage;
    productNames = names;
    remember('litbuy-language',lang);
    params.set('lang',lang);
    const nextUrl=new URL(location.href);
    nextUrl.searchParams.set('lang',lang);
    history.replaceState(null,'',nextUrl);
    render();
    header.querySelector('[data-panel="language-options"]').focus({preventScroll:true});
  }
  if (button.dataset.currency) {
    currency = button.dataset.currency;
    remember('litbuy-currency',currency);
    render();
    header.querySelector('[data-panel="currency-options"]').focus({preventScroll:true});
  }
});
document.addEventListener('click', e => { if (!e.target.closest('.pick')) closePanels(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = header.querySelector('[data-panel][aria-expanded=true]');
  if (open) { closePanels(); open.focus(); }
  else if(header.classList.contains('open')) {
    header.classList.remove('open');
    const menu=header.querySelector('#menu');
    menu.setAttribute('aria-expanded','false');
    menu.focus();
  }
});
app.addEventListener('error', e => {
  if (e.target instanceof HTMLImageElement) e.target.hidden = true;
},true);

const lightbox = document.createElement('dialog');
lightbox.className = 'lightbox';
lightbox.innerHTML = '<button class="btn" type="button"></button><img referrerpolicy="no-referrer" alt="">';
document.body.append(lightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox || e.target.closest('button')) lightbox.close();
});
function selectGalleryPhoto(button) {
  const main = app.querySelector('.media-main');
  const image = main.querySelector('img');
  gallerySelection = {url:button.dataset.gallery, group:button.dataset.galleryGroup};
  for (const thumb of app.querySelectorAll('[data-gallery]')) {
    thumb.setAttribute('aria-pressed',String(thumb === button));
  }
  main.dataset.zoom = button.dataset.gallery;
  image.hidden = false;
  image.src = button.dataset.gallery;
  button.scrollIntoView?.({block:'nearest',inline:'nearest'});
}
app.addEventListener('click', async e => {
  if (e.target.closest('[data-open-agents]')) {
    const picker = app.querySelector('#agent-picker');
    const search = picker.querySelector('.agent-search');
    search.value = '';
    search.dispatchEvent(new Event('input',{bubbles:true}));
    picker.querySelector('.agent-copy-status').textContent = '';
    picker.querySelector('.agent-fallback').hidden = true;
    picker.showModal();
    return;
  }
  if (e.target.id === 'agent-picker') {
    e.target.close();
    return;
  }
  const agentCopy = e.target.closest('[data-agent-copy]');
  if (agentCopy) {
    const picker = agentCopy.closest('dialog');
    const fallback = picker.querySelector('.agent-fallback');
    const status = picker.querySelector('.agent-copy-status');
    fallback.hidden = true;
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(agentCopy.dataset.agentCopy);
      status.textContent = message('Purchase link copied.');
    } catch {
      fallback.value = agentCopy.dataset.agentCopy;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
    return;
  }
  if (e.target.closest('[data-photo-choose]')) {
    const picker = app.querySelector('#photo-file');
    picker.click();
    return;
  }
  if (e.target.closest('[data-photo-clear]')) {
    photo = null;
    photoError = '';
    remember(photoStorageKey,'null','sessionStorage');
    remember(photoScrollKey,'0','sessionStorage');
    render();
    app.querySelector('[data-photo-choose]').focus();
    return;
  }
  const zoom = e.target.closest('[data-zoom]');
  const gallery = e.target.closest('[data-gallery]');
  const galleryStep = e.target.closest('[data-gallery-step]');
  const copy = e.target.closest('[data-copy]');
  if (zoom && zoom.dataset.zoom && !zoom.querySelector('img')?.hidden) {
    lightbox.querySelector('img').src = zoom.dataset.zoom;
    lightbox.querySelector('img').alt = zoom.dataset.zoomAlt || message('Expanded product photo');
    lightbox.setAttribute('aria-label',zoom.dataset.guideZoom ? message('How to order') : message('Product image'));
    lightbox.classList.toggle('lightbox--guide',Boolean(zoom.dataset.guideZoom));
    lightbox.showModal();
  }
  if (gallery) selectGalleryPhoto(gallery);
  if (galleryStep) {
    const thumbs = [...app.querySelectorAll('[data-gallery-group="carousel"]')];
    const current = thumbs.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    const step = Number(galleryStep.dataset.galleryStep);
    const next = current < 0 ? (step > 0 ? 0 : thumbs.length - 1) : (current + step + thumbs.length) % thumbs.length;
    selectGalleryPhoto(thumbs[next]);
  }
  if (copy) {
    const status = app.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      status.textContent = message('Purchase link copied.');
    } catch {
      status.textContent = copy.dataset.copy;
    }
  }
});
app.addEventListener('input', e => {
  if (!e.target.matches('.agent-search')) return;
  const picker = e.target.closest('dialog');
  const query = e.target.value.trim().toLowerCase();
  for (const row of picker.querySelectorAll('.agent-row')) {
    row.hidden = !row.dataset.agentName.toLowerCase().includes(query);
  }
  picker.querySelector('.agent-empty').hidden = !!picker.querySelector('.agent-row:not([hidden])');
});
app.addEventListener('keydown', e => {
  const picker = e.target.closest('#agent-picker');
  if (!picker || e.key !== 'Escape') return;
  e.preventDefault();
  picker.close();
});
function lookupJson(url) {
  return fetch(url).then(r => {
    if (!r.ok) throw new Error(`Unable to load ${url}`);
    return r.json();
  });
}
async function searchPhoto({file, category}) {
  if (photoBusy || (!file && !photo?.query)) return;
  photoBusy = true;
  photoError = '';
  render();
  try {
    if (file && ((file.type && !file.type.startsWith('image/')) || file.size > 20_000_000)) {
      throw new Error('Choose an image smaller than 20 MB.');
    }
    const {describePhoto, matchPhoto} = await import('/image-match.mjs');
    const query = file ? await describePhoto(file) : photo.query;
    const result = await matchPhoto(query, products, category);
    photo = {...result, preview:query.preview, query:result.needsCategory ? query : undefined};
    remember(photoStorageKey,JSON.stringify(photo),'sessionStorage');
    remember(photoScrollKey,'0','sessionStorage');
  } catch (error) {
    const knownError = [
      'Choose an image smaller than 20 MB.',
      'The photo index could not load. Try again.',
      'This image could not be opened. Try a JPEG, PNG or WebP photo.',
      'The image model could not load. Try again.',
      'The image index is being refreshed. Try again shortly.'
    ].includes(error.message);
    photoError = knownError ? error.message : 'Unable to search this image.';
  } finally {
    photoBusy = false;
    render();
  }
  if (photoError) app.querySelector('[data-photo-choose]').focus();
  else app.querySelector('#photo-results-heading').focus({preventScroll:true});
}
app.addEventListener('change', e => {
  if (e.target.id === 'sort') {
    const query = new URLSearchParams(params);
    query.set('sort',e.target.value);
    query.delete('page');
    location.search = query.toString();
  }
  if (e.target.id === 'photo-file' && e.target.files[0]) searchPhoto({file:e.target.files[0]});
});
app.addEventListener('submit', e => {
  if (e.target.id !== 'photo-category-form') return;
  e.preventDefault();
  searchPhoto({category:Number(new FormData(e.target).get('category'))});
});
app.addEventListener('dragover', e => {
  const drop = e.target.closest('[data-photo-drop]');
  if (!drop || !e.dataTransfer?.types.includes('Files')) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = photoBusy ? 'none' : 'copy';
  if (!photoBusy) drop.classList.add('dragging');
});
app.addEventListener('dragleave', e => {
  const drop = e.target.closest('[data-photo-drop]');
  if (drop && !drop.contains(e.relatedTarget)) drop.classList.remove('dragging');
});
app.addEventListener('drop', e => {
  const drop = e.target.closest('[data-photo-drop]');
  if (!drop || !e.dataTransfer?.files.length) return;
  e.preventDefault();
  drop.classList.remove('dragging');
  searchPhoto({file:e.dataTransfer.files[0]});
});
if (route === 'photo-search') {
  window.addEventListener('pagehide', () => {
    if (photo) remember(photoScrollKey,String(window.scrollY),'sessionStorage');
  });
}
function analytics() {
  if (!config.analyticsEnabled) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${config.measurementId}`;
  document.head.append(script);
  gtag('js',new Date());
  gtag('config',config.measurementId);
  document.addEventListener('click', e => {
    const link=e.target.closest('a[href^="https://litbuy.com/"]');
    if(link) gtag('event',link.href.includes('/register')?'sign_up_click':'purchase_link_click',{link_url:link.href});
  });
}
function loadProductNames(language) {
  if (!['','spreadsheet','photo-search','category','product'].includes(route)) return Promise.resolve({});
  if (!productNameRequests.has(language)) {
    const request = lookupJson(`/data/names/${language}.json`).catch(() => {
      productNameRequests.delete(language);
      return {};
    });
    productNameRequests.set(language,request);
  }
  return productNameRequests.get(language);
}
const galleryRequest = route === 'product'
  ? lookupJson('/data/galleries/' + encodeURIComponent(path.split('/')[2]) + '.json').catch(() => null)
  : Promise.resolve(null);
const agentsRequest = Promise.resolve([]);
const needsCatalog=['','spreadsheet','category','product','photo-search'].includes(route);
const catalogRequest=needsCatalog ? lookupJson('/catalog.json') : Promise.resolve([]);
const baseNamesRequest=needsCatalog ? lookupJson('/data/names/en.json').catch(()=>({})) : Promise.resolve({});
Promise.all([catalogRequest,lookupJson('/translations.json').catch(() => ({})),galleryRequest,loadProductNames(lang),agentsRequest,baseNamesRequest]).then(([rows,translations,gallery,names,agents,baseNames]) => {
  baseProductNames = baseNames;
  productNames = names;
  purchasingAgents = agents;
  catalog = rows;
  products = new Map(rows.map(p => [p.id,p]));
  if (photo) {
    const legacyIds = new Map(rows.filter(p => p.legacyId).map(p => [p.legacyId,p.id]));
    const ids = photo.ids.map(id => legacyIds.get(id) || id);
    if (ids.some((id,index) => id !== photo.ids[index])) {
      photo = {...photo,ids};
      remember(photoStorageKey,JSON.stringify(photo),'sessionStorage');
    }
  }
  dict = translations;
  productGallery = gallery;
  render();
  if (route === 'photo-search' && photo) {
    const position = Number(stored(photoScrollKey,'sessionStorage'));
    if (position > 0) requestAnimationFrame(() => window.scrollTo(0,position));
  }
  if (location.hash) {
    const anchor = document.getElementById(location.hash.slice(1));
    if (anchor) {
      if (anchor.tagName === 'DETAILS') anchor.open = true;
      requestAnimationFrame(() => anchor.scrollIntoView({block:'start'}));
    }
  }
  analytics();
}).catch(() => {
  headerHtml();
  footerHtml();
  app.innerHTML = `<div class="wrap section"><p class="empty">${t("The catalog could not be loaded.")} <a class="btn" href="">${t("Retry")}</a></p></div>`;
});
