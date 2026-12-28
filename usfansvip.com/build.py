from pathlib import Path
import json,html,argparse,re
R=Path(__file__).parent;D=R/'dist';template=(D/'index.html').read_text();catalog=json.loads((D/'catalog.json').read_text());config=json.loads((R/'site-config.json').read_text());origin='https://'+config['domain']
parser=argparse.ArgumentParser();parser.add_argument('--production',action='store_true');args=parser.parse_args()
# Development and previews never initialize Analytics. Release requires an explicit build flag.
tag=''
template=re.sub(r'<script data-production-analytics>.*?</script>','',template,flags=re.S)
if args.production and config['analytics'].get('enabled',False):
 mid=config['analytics']['measurement_id'];tag=f'''<script data-production-analytics>if(location.hostname==='usfansvip.com'||location.hostname==='www.usfansvip.com'){{var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id={mid}';document.head.appendChild(s);window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','{mid}');}}</script>'''
paths=['','spreadsheet/','categories/','guide/','faq/','privacy/']+[f'category/{n}/' for n in range(10)]
for p in catalog:paths.append('product/'+p['id']+'/')
for route in paths:
 title='USFans VIP Spreadsheet';body=''
 if route.startswith('product/'):
  p=next(p for p in catalog if p['id']==route.split('/')[1]);title=p['name']+' | USFans VIP';body=f'<section class="product-placeholder"><h1>{html.escape(p["name"])}</h1><img width="400" src="{html.escape(p["image"])}" alt="{html.escape(p["name"])}">'
  if not p.get('purchaseUnavailable'):body+=f'<p><a href="https://www.usfans.com/product/3/{p.get("weidianId",p["id"])}?ref=T2JMMC" rel="sponsored">Buy on USFans</a></p>'
  body+='</section>'
 elif route=='faq/':
  title='USFans VIP FAQ | Browsing, QC & Shipping'
  faq=json.loads((R/'faq-content.json').read_text());body='<div class="faq-page"><h1>USFans VIP FAQ</h1>'+''.join('<section class="faq-topic"><h2>'+html.escape(g['label'])+'</h2>'+''.join('<details><summary>'+html.escape(q['q'])+'</summary><p>'+html.escape(q['a'])+'</p></details>' for q in faq['items'] if q['group']==g['id'])+'</section>' for g in faq['groups'])+'</div>'
 elif route:title=route.split('/')[0].title()+' | USFans VIP'
 content=re.sub(r'<title>.*?</title>',lambda m:'<title>'+html.escape(title)+'</title>',template,count=1)
 content=re.sub(r'<link rel="canonical"[^>]*>','',content)
 content=content.replace('</head>',f'<link rel="canonical" href="{origin}/{route}">{tag}</head>')
 if route=='faq/':content=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="USFans VIP FAQ: 40 answers about the spreadsheet, product photos, QC references, pricing, USFans ordering, parcel shipping and after-sales.">',content,count=1)
 if body:content=content.replace('<div class="loading">Loading the spreadsheet…</div>',body)
 f=D/route/'index.html';f.parent.mkdir(exist_ok=True,parents=True);f.write_text(content)
langs=['en','de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','zh-CN','th']
# Language selectors currently use query parameters. Include one matching sitemap per supported locale.
for lang in langs:
 urls=[origin+'/'+p+('' if lang=='en' else '?lang='+lang) for p in paths]
 (D/f'sitemap-{lang}.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+html.escape(u)+'</loc></url>' for u in urls)+'</urlset>')
(D/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<sitemap><loc>'+origin+'/sitemap-'+l+'.xml</loc></sitemap>' for l in langs)+'</sitemapindex>')
(D/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
(D/'404.html').write_text(template)
print('Generated',len(paths),'routes; analytics', 'production-host gated' if args.production else 'disabled')
