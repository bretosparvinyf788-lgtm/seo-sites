"""Fetch every published source-category page; retain resumable detail records."""
import re,json,concurrent.futures,html,subprocess,os,time,argparse
from pathlib import Path
BASE='https://kakobuymake.com'; PROJECT=Path(__file__).parent;ROOT=PROJECT/'dist';STATE=PROJECT/'catalog-state';STATE.mkdir(exist_ok=True)
parser=argparse.ArgumentParser();parser.add_argument('--refresh-listings',action='store_true');parser.add_argument('--refresh-details',action='store_true');args=parser.parse_args()
if args.refresh_listings:
 for path in list(STATE.glob('list-*.json'))+list(STATE.glob('master-*.json')):path.unlink()
def write(path,data):
 tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False));os.replace(tmp,path)
def get(url):
 r=subprocess.run(['curl','-f','-sL','--max-time','30',url],capture_output=True)
 if r.returncode:raise RuntimeError('HTTP fetch failed')
 return r.stdout.decode()
def listing(tid,page=1):
 path=STATE/f'list-{tid}-{page}.json'
 if path.exists():return json.loads(path.read_text())
 s=get(BASE+f'/?m=home&c=Lists&a=index&tid={tid}&page={page}')
 out=[]
 for aid,block in re.findall(r'<a href="/\?m=home&c=View&a=index&aid=(\d+)" class="product-card"(.*?)</a>',s,re.S):
  name=re.search(r'<h3[^>]*>(.*?)</h3>',block,re.S);price=re.search(r'class="price">\$?([\d.]+)',block);img=re.search(r'<img src="([^"]+)',block)
  if name and price and img:out.append(dict(aid=aid,name=html.unescape(name[1]).strip(),price=float(price[1]),image=BASE+img[1],cat=tid-2))
 m=re.search(r'共<strong>(\d+)</strong>页\s*<strong>(\d+)</strong>条',s)
 if not m:raise RuntimeError('Source pagination missing')
 result=dict(products=out,pages=int(m[1]),total=int(m[2]));write(path,result);return result
def retry(job):
 for attempt in range(3):
  try:return job()
  except Exception as e:
   if attempt==2:return {'error':str(e)}
first={}
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
 jobs={ex.submit(retry,lambda tid=tid:listing(tid)):tid for tid in range(2,12)}
 for f in concurrent.futures.as_completed(jobs):first[jobs[f]]=f.result()
print('Category totals',[(k,v.get('total'),v.get('pages')) for k,v in sorted(first.items())],flush=True)
write(STATE/'totals.json',first)
allpages=list(first.values());jobs=[(tid,p) for tid,v in first.items() for p in range(2,v.get('pages',0)+1)]
with concurrent.futures.ThreadPoolExecutor(max_workers=16) as ex:
 for tid,p,result in ex.map(lambda x:(*x,retry(lambda:listing(*x))),jobs):
  allpages.append(result)
products={p['aid']:p for page in allpages for p in page.get('products',[])}
write(STATE/'listings.json',list(products.values()));print('All source listings',len(products),'expected',sum(v.get('total',0) for v in first.values()),flush=True)
records={p['aid']:p for p in json.loads((ROOT/'catalog.json').read_text())}
if (PROJECT/'catalog-checkpoint.json').exists():records.update(json.loads((PROJECT/'catalog-checkpoint.json').read_text()))
if (STATE/'details.json').exists():records.update(json.loads((STATE/'details.json').read_text()))
def detail(p):
 s=get(BASE+'/?m=home&c=View&a=index&aid='+p['aid'])
 ids=re.findall(r'(?:itemID=|itemID%3D)(\d{9,12})',s)
 if not ids:raise RuntimeError('No Weidian ID in source product')
 p=dict(p,id=ids[0]);name=re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S)
 if name:p['name']=html.unescape(re.sub('<[^>]+>','',name[1])).strip()
 gallery=s[s.find('class="thumbnail-carousel"'):s.find('<!-- 图片轮播相关')]
 p['qc']=list(dict.fromkeys(BASE+x for x in re.findall(r'<img src="([^"]+)',gallery)))
 return p
if args.refresh_details:records={}
for aid,p in records.items():
 if aid in products:
  for key in ['price','image','cat']:p[key]=products[aid][key]
pending=[p for aid,p in products.items() if aid not in records];failures={};count=0
print('Details pending',len(pending),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=24) as ex:
 jobs={ex.submit(retry,lambda p=p:detail(p)):p['aid'] for p in pending}
 for f in concurrent.futures.as_completed(jobs):
  aid=jobs[f];p=f.result()
  if 'error' in p:failures[aid]=p['error']
  else:records[aid]=p
  count+=1
  if count%100==0:
   write(STATE/'details.json',records);write(STATE/'failures.json',failures);print('Detail progress',count,'/',len(pending),'failures',len(failures),flush=True)
write(STATE/'details.json',records);write(STATE/'failures.json',failures)
overrides=json.loads((PROJECT/'name-overrides.json').read_text())
result=[]
for aid,p in records.items():
 if aid not in products:continue
 p['name']=overrides.get(p['id'],p['name']);result.append(p)
result=list({p['id']:p for p in result}.values());result.sort(key=lambda p:int(p['aid']),reverse=True)
write(ROOT/'catalog.json',result)
print('Saved',len(result),'products; failures',len(failures),flush=True)
