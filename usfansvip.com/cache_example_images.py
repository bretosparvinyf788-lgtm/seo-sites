from pathlib import Path
import json,concurrent.futures,subprocess,hashlib
R=Path(__file__).parent;D=R/'dist';out=D/'assets/seller';out.mkdir(exist_ok=True);g=json.loads((D/'galleries.json').read_text());example=g['7939180544'];urls=list(dict.fromkeys(example['carousel']+example['styles']))
def one(u):
 name=hashlib.sha256(u.encode()).hexdigest()[:24]+'.'+u.split('?')[0].rsplit('.',1)[-1];p=out/name
 if not p.exists():
  r=subprocess.run(['curl','-fsSL','--max-time','30','--retry','1',u,'-o',str(p)],capture_output=True)
  if r.returncode:p.unlink(missing_ok=True);return u,None
 b=p.read_bytes();valid=b.startswith(b'\xff\xd8') or b.startswith(b'\x89PNG') or (b[:4]==b'RIFF' and b[8:12]==b'WEBP')
 if not valid:p.unlink(missing_ok=True);return u,None
 return u,'/assets/seller/'+name
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:result=dict(ex.map(one,urls))
for id,record in g.items():
 for k in ['carousel','styles']:record[k]=[result.get(u) or u for u in record.get(k,[])]
(D/'galleries.json').write_text(json.dumps(g));(R/'seller-asset-provenance.json').write_text(json.dumps(result,indent=2));print('Example seller images cached',sum(bool(v) for v in result.values()),'/',len(result),flush=True)
