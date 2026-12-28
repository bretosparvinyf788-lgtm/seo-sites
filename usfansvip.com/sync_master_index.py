import json,re,html,subprocess,concurrent.futures
from pathlib import Path
R=Path(__file__).parent;S=R/'catalog-state'
def get(page):
 cache=S/f'master-{page}.json'
 if cache.exists():return json.loads(cache.read_text())
 s=subprocess.run(['curl','-fsL','--retry','1','--max-time','30',f'https://kakobuymake.com/?m=home&c=Lists&a=index&tid=1&page={page}'],capture_output=True).stdout.decode()
 m=re.search(r'共<strong>(\d+)</strong>页\s*<strong>(\d+)</strong>条',s)
 if not m:raise RuntimeError(f'Missing master pagination: page {page}')
 out=[]
 for aid,block in re.findall(r'<a href="/\?m=home&c=View&a=index&aid=(\d+)" class="product-card"(.*?)</a>',s,re.S):
  name=re.search(r'<h3[^>]*>(.*?)</h3>',block,re.S);price=re.search(r'class="price">\$?([\d.]+)',block);img=re.search(r'<img src="([^"]+)',block)
  if name and price and img:out.append(dict(aid=aid,name=html.unescape(name[1]).strip(),price=float(price[1]),image='https://kakobuymake.com'+img[1],cat=9,sourceUncategorized=True))
 result={'products':out,'pages':int(m[1]),'total':int(m[2])};cache.write_text(json.dumps(result,ensure_ascii=False));return result
first=get(1);rows=first['products']
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 for result in ex.map(get,range(2,first['pages']+1)):rows+=result['products']
master={p['aid']:p for p in rows};assert len(master)==first['total'],(len(master),first['total'])
known={p['aid']:p for p in json.loads((S/'listings.json').read_text())};extra=set(master)-set(known)
for aid in extra:known[aid]=master[aid]
(S/'listings.json').write_text(json.dumps(list(known.values()),ensure_ascii=False))
report={'pages':first['pages'],'total':first['total'],'unique_master_records':len(master),'additional_source_ids':sorted(extra),'source_ids':sorted(master)}
(S/'master-coverage.json').write_text(json.dumps(report));print('Master reconciliation:',{k:v for k,v in report.items() if k!='source_ids'},flush=True)
