from pathlib import Path
import re,json,html,concurrent.futures,subprocess
R=Path(__file__).parent;S=R/'gallery-state';S.mkdir(exist_ok=True);catalog=json.loads((R/'dist/catalog.json').read_text())
def fetch(p):
 f=S/(p['id']+'.json')
 if f.exists():return p['id'],json.loads(f.read_text())
 if p.get('purchaseUnavailable'):return p['id'],{'error':'missing marketplace ID'}
 try:
  s=subprocess.run(['curl','-fsSL','--max-time','20','https://weidian.com/item.html?itemID='+p['id']],capture_output=True).stdout.decode()
  m=re.search(r'id="__rocker-render-inject__"\s+data-obj="([^"]+)',s)
  if not m:raise ValueError('No structured seller data in page')
  d=json.loads(html.unescape(m[1]));r=d['result'];models={}
  for v in r.values():
   if isinstance(v,dict):models.update(v)
  info=models.get('item_info',{});props=models.get('sku_properties',{});images=[]
  for k,v in info.items():
   if ('img' in k.lower() or 'image' in k.lower()) and isinstance(v,list):
    for u in v:
     if isinstance(u,str) and u.startswith('http'):images.append(u)
     elif isinstance(u,dict):
      for key in ['url','img','src']: 
       if str(u.get(key,'')).startswith('http'):images.append(u[key]);break
  styles=[v['img'] for a in props.get('attr_list',[]) for v in a.get('attr_values',[]) if v.get('img')]
  result={'source':'https://weidian.com/item.html?itemID='+p['id'],'checked':'2026-12-25','carousel':list(dict.fromkeys(images)),'styles':list(dict.fromkeys(styles))}
  if not images:result['error']='No original carousel returned'
  f.write_text(json.dumps(result));return p['id'],result
 except Exception as e:return p['id'],{'error':str(e)}
# First prioritize the supplied example and home selection, then the complete catalogue.
catalog.sort(key=lambda p:p['id']!='7939180544')
result={}
with concurrent.futures.ThreadPoolExecutor(max_workers=16) as ex:
 for n,(id,g) in enumerate(ex.map(fetch,catalog)):
  result[id]=g
  if n%100==0:
   (R/'dist/galleries.json').write_text(json.dumps(result));print('Seller gallery checks',n+1,'/',len(catalog),flush=True)
(R/'dist/galleries.json').write_text(json.dumps(result));report={'products':len(catalog),'carousel':sum(bool(x.get('carousel')) for x in result.values()),'styles':sum(bool(x.get('styles')) for x in result.values()),'failures':{k:v.get('error') for k,v in result.items() if v.get('error')}};(R/'gallery-coverage.json').write_text(json.dumps(report,indent=2));print({k:v for k,v in report.items() if k!='failures'},flush=True)
