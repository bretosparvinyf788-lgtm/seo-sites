"""Update only FAQ text using the user's approved Google Translate workflow."""
from pathlib import Path
import json,subprocess,concurrent.futures,os,time
R=Path(__file__).parent;D=R/'dist';content=json.loads((R/'faq-content.json').read_text());dictionary=json.loads((D/'translations.json').read_text());checkpoint=R/'faq-translation-state';checkpoint.mkdir(exist_ok=True)
keys=list(content['ui'])+[g['label'] for g in content['groups']]+[v for item in content['items'] for v in (item['q'],item['a'])]
keys=list(dict.fromkeys(keys));langs=['de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','th']
for lang in langs:
 dictionary[lang]=json.loads((D/'locales'/(lang+'.json')).read_text())
 p=checkpoint/(lang+'.json')
 if p.exists():dictionary[lang].update(json.loads(p.read_text()))
def one(job):
 lang,rows=job
 for attempt in range(2):
  try:
   r=subprocess.run(['curl','-fsSG','--max-time','25','https://translate.googleapis.com/translate_a/single','--data-urlencode','client=gtx','--data-urlencode','sl=en','--data-urlencode','tl='+lang,'--data-urlencode','dt=t','--data-urlencode','q='+'\n'.join(rows)],capture_output=True)
   data=json.loads(r.stdout);out=''.join(x[0] or '' for x in data[0]).split('\n')
   if len(out)==len(rows) and all(out):return lang,dict(zip(rows,out))
  except Exception:pass
 return lang,{}
jobs=[]
for lang in langs:
 batch=[];size=0
 for key in keys:
  if key in dictionary[lang]:continue
  if size+len(key)>3200 or len(batch)>=16:
   jobs.append((lang,batch));batch=[];size=0
  batch.append(key);size+=len(key)+1
 if batch:jobs.append((lang,batch))
print('FAQ keys',len(keys),'translation batches',len(jobs),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 for n,(lang,values) in enumerate(pool.map(one,jobs),1):
  dictionary[lang].update(values);p=checkpoint/(lang+'.json');temp=p.with_suffix('.tmp');temp.write_text(json.dumps({k:dictionary[lang][k] for k in keys if k in dictionary[lang]},ensure_ascii=False));os.replace(temp,p)
  if n%10==0:print('Completed FAQ translation batches',n,'/',len(jobs),flush=True)
# Retry individual entries only when batch boundaries were not preserved.
missing=[(lang,[key]) for lang in langs for key in keys if key not in dictionary[lang]]
if missing:
 print('Retrying individual entries',len(missing),flush=True)
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
  for lang,values in pool.map(one,missing):dictionary[lang].update(values)
report={lang:{'questions':len(content['items']),'text_keys':len(keys),'missing':sum(k not in dictionary[lang] for k in keys)} for lang in langs+['zh-CN']}
(R/'faq-translation-coverage.json').write_text(json.dumps(report,indent=2));print(report,flush=True)
if any(v['missing'] for v in report.values()):raise SystemExit('FAQ translations remain incomplete; checkpoints retained')
for lang in langs+['zh-CN']:
 (D/'locales'/(lang+'.json')).write_text(json.dumps(dictionary[lang],ensure_ascii=False))
(D/'translations.json').write_text(json.dumps(dictionary,ensure_ascii=False))
print('Saved complete FAQ translations for 24 languages including source English',flush=True)
