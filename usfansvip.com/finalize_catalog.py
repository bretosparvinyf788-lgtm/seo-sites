"""Reconcile ALL source records with the storefront, including honest missing-link placeholders."""
from pathlib import Path
import json,re,html,concurrent.futures,subprocess,collections
from normalize_names import english_name
R=Path(__file__).parent;S=R/'catalog-state'
listings={p['aid']:p for p in json.loads((S/'listings.json').read_text())}
records=json.loads((S/'details.json').read_text())
recovered_path=S/'recovered.json';recovered=json.loads(recovered_path.read_text()) if recovered_path.exists() else {}
missing=[p for aid,p in listings.items() if aid not in records and aid not in recovered]
def recover(p):
 s=subprocess.run(['curl','-fsL','--retry','1','--max-time','35','https://kakobuymake.com/?m=home&c=View&a=index&aid='+p['aid']],capture_output=True).stdout.decode()
 title=re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S)
 if not title:return None
 p=dict(p,name=html.unescape(re.sub('<[^>]+>','',title[1])).strip());ids=re.findall(r'(?:itemID=|itemID%3D)(\d{9,12})',s)
 gallery=s[s.find('class="thumbnail-carousel"'):s.find('<!-- 图片轮播相关')]
 p['qc']=list(dict.fromkeys('https://kakobuymake.com'+x for x in re.findall(r'<img src="([^"]+)',gallery)))
 if ids:p['id']=ids[0]
 else:p.update(id='source-'+p['aid'],purchaseUnavailable=True)
 return p
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
 for p in ex.map(recover,missing):
  if p:recovered[p['aid']]=p
recovered_path.write_text(json.dumps(recovered,ensure_ascii=False));records.update(recovered)
unresolved=sorted(set(listings)-set(records))
if unresolved:raise SystemExit('Unresolved source details: '+','.join(unresolved))
overrides=json.loads((R/'name-overrides.json').read_text())
if (S/'full-titles.json').exists():overrides.update(json.loads((S/'full-titles.json').read_text()))
(R/'name-overrides.json').write_text(json.dumps(overrides,ensure_ascii=False))
merged={}
for p in sorted(records.values(),key=lambda p:int(p['aid']),reverse=True):
 if p['aid'] not in listings:continue
 p=dict(p);p['sourceName']=p['name'];p['name']=overrides.get(p['id'],english_name(p))
 if p['id'] not in merged:
  p['sourceAids']=[p['aid']];p['sourceCategories']=[p['cat']];merged[p['id']]=p
 else:
  keep=merged[p['id']];keep['sourceAids'].append(p['aid']);keep['sourceCategories']=list(dict.fromkeys(keep['sourceCategories']+[p['cat']]))
  keep['qc']=list(dict.fromkeys(keep['qc']+p['qc']))
result=list(merged.values());mapped={aid for p in result for aid in p['sourceAids']}
assert mapped==set(listings),'Source-record coverage mismatch'
assert all(p['name'] and p['image'] and p['price']>=0 for p in result)
assert not any(re.search('[\u4e00-\u9fff]',p['name']) for p in result),'English display names required'
assert all(p.get('purchaseUnavailable') or re.fullmatch(r'\d{9,12}',p['id']) for p in result)
(R/'dist/catalog.json').write_text(json.dumps(result,ensure_ascii=False));(R/'catalog-checkpoint.json').write_text(json.dumps(records,ensure_ascii=False))
totals=json.loads((S/'totals.json').read_text());master=json.loads((S/'master-coverage.json').read_text()) if (S/'master-coverage.json').exists() else {}
if master:assert set(master['source_ids']).issubset(mapped),'Master-index coverage mismatch'
coverage={'as_of':'2026-11-25','source':'https://kakobuymake.com','source_category_pages':sum(v['pages'] for v in totals.values()),'master_index_pages':master.get('pages'),'master_source_records':master.get('total'),'additional_uncategorized_source_ids':master.get('additional_source_ids',[]),'source_records':len(listings),'resolved_source_records':len(mapped),'unique_storefront_products':len(result),'merged_duplicate_source_records':len(listings)-len(result),'reference_images':sum(len(p['qc']) for p in result),'source_records_without_qc':[{'aid':p['aid'],'name':p['name']} for p in result if not p['qc']],'missing_purchase_ids':[{'aid':p['aid'],'name':p['name']} for p in result if p.get('purchaseUnavailable')],'unresolved_details':unresolved,'source_category_counts':{int(tid)-2:v['total'] for tid,v in totals.items()},'source_aid_to_route_id':{aid:p['id'] for p in result for aid in p['sourceAids']}}
(R/'catalog-coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2));(S/'coverage.json').write_text(json.dumps(coverage,ensure_ascii=False))
print(json.dumps({k:v for k,v in coverage.items() if k!='source_aid_to_route_id'},ensure_ascii=False))
