from pathlib import Path
import json,re,subprocess,concurrent.futures,time,os
R=Path(__file__).parent; D=R/'dist';cache=R/'translation-state';cache.mkdir(exist_ok=True)
source=(D/'app.js').read_text();keys=set()
for s in re.findall(r"'([^'\\]*(?:\\.[^'\\]*)*)'",source):
 if re.search('[A-Za-z]',s) and (len(s.split())>1 or s in ['Home','Spreadsheet','Categories','Search','Privacy','Analytics','products','columns','Copied']):
  if not any(x in s for x in ['<','>','https:','/assets/','usfansvip.','grid-template','data-','querySelector']):keys.add(s)
g=json.loads((D/'guide.json').read_text())
def gather(v):
 if isinstance(v,dict):
  for k,x in v.items():
   if k.endswith('Zh') or k in ['image','imageWidth','imageHeight','officialGuide','helpCenter','exampleId','value']:continue
   gather(x)
 elif isinstance(v,list):
  for x in v:gather(x)
 elif isinstance(v,str) and re.search('[A-Za-z]',v) and not v.startswith('http'):keys.add(v)
gather(g)
keys.update(p['name'] for p in json.loads((D/'catalog.json').read_text()))
keys.update(['Your next find starts here.','An independent product directory. Checkout and shipping are handled by USFans.','Referral links may earn a commission. Reference prices exclude international shipping and additional fees.'])
langs=['de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','zh-CN','th'];dictionary=json.loads((D/'translations.json').read_text())
for lang in langs:
 p=cache/(lang+'.json')
 if p.exists():dictionary[lang].update(json.loads(p.read_text()))
# Retain original button names and URLs inside instructions.
def translate(job):
 lang,rows=job;text='\n'.join(rows)
 for attempt in range(3):
  try:
   r=subprocess.run(['curl','-fsSG','--max-time','30','https://translate.googleapis.com/translate_a/single','--data-urlencode','client=gtx','--data-urlencode','sl=en','--data-urlencode','tl='+lang,'--data-urlencode','dt=t','--data-urlencode','q='+text],capture_output=True)
   data=json.loads(r.stdout);translated=''.join(p[0] or '' for p in data[0]).split('\n')
   if len(translated)==len(rows):return lang,dict(zip(rows,translated))
  except Exception:pass
 return lang,{}
jobs=[]
for lang in langs:
 missing=sorted(keys-set(dictionary.get(lang,{})));batch=[];size=0
 for s in missing:
  if size+len(s)>4500 or len(batch)>=100:jobs.append((lang,batch));batch=[];size=0
  batch.append(s);size+=len(s)+1
 if batch:jobs.append((lang,batch))
print('Translation keys',len(keys),'jobs',len(jobs),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=20) as ex:
 for n,(lang,values) in enumerate(ex.map(translate,jobs)):
  dictionary.setdefault(lang,{}).update(values);p=cache/(lang+'.json');p.write_text(json.dumps(dictionary[lang],ensure_ascii=False))
  if n%20==0:print('Translated batches',n+1,'/',len(jobs),flush=True)
(D/'translations.json').write_text(json.dumps(dictionary,ensure_ascii=False))
(D/'locales').mkdir(exist_ok=True)
(D/'locales/en.json').write_text('{}')
for locale,values in dictionary.items():(D/'locales'/(locale+'.json')).write_text(json.dumps(values,ensure_ascii=False))
report={l:{'translated':len(keys&set(dictionary[l])),'missing':len(keys-set(dictionary[l]))} for l in langs};(R/'translation-coverage.json').write_text(json.dumps(report,indent=2));(R/'translation-keys.json').write_text(json.dumps(sorted(keys),ensure_ascii=False));print(report,flush=True)
