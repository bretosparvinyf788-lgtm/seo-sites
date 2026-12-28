"""Generate the FAQ from its canonical bilingual editorial source."""
from pathlib import Path
import json
R=Path(__file__).parent;D=R/'dist';content=json.loads((R/'faq-content.json').read_text());count=len(content['items'])
assert len({q['id'] for q in content['items']})==count
assert all(q['group'] in {g['id'] for g in content['groups']} for q in content['items'])
intro=content.get('intro','Answers for browsing, checking photos and ordering through USFans.');all_label=f'View all {count} questions';content['ui'].setdefault(all_label,f'查看全部 {count} 条问答')
s=(D/'app.js').read_text();a=s.index('const faqGroups=') if 'const faqGroups=' in s else s.index('const faqs=');b=s.index('function search(',a)
public=[{k:v for k,v in q.items() if k not in ['qZh','aZh']} for q in content['items']]
s=s[:a]+'const faqGroups='+json.dumps([{'id':g['id'],'label':g['label']} for g in content['groups']],ensure_ascii=False)+';\nconst faqIntro='+json.dumps(intro)+';\nconst faqAllLabel='+json.dumps(all_label)+';\nconst faqs='+json.dumps(public,ensure_ascii=False)+';\n'+s[b:]
a=s.index('function faqQuestion(');b=s.index('function picks()',a)
functions='''function faqQuestion(item){return `<details id="faq-${item.id}"><summary>${tr(item.q)}</summary><p>${tr(item.a)}</p></details>`}
function faq(){const selected=['about-site','price-includes','photo-types','own-qc','purchase-flow','shipping-payment'].map(id=>faqs.find(q=>q.id===id));return `<section class="faq faq-preview"><div class="section-head"><h2>${tr('Before you order')}</h2><a class="textlink" href="${href('/faq/')}">${tr(faqAllLabel)}</a></div><div class="faq-grid">${selected.map(faqQuestion).join('')}</div></section>`}
function renderFaqPage(){document.title=t('USFans VIP FAQ');return `<div class="faq-page"><div class="faq-page-intro"><h1>${tr('USFans VIP FAQ')}</h1><p>${tr(faqIntro)}</p></div><nav class="faq-topics" aria-label="${tr('Choose a topic')}">${faqGroups.map(g=>`<a href="#faq-topic-${g.id}">${tr(g.label)}</a>`).join('')}</nav>${faqGroups.map(g=>`<section class="faq-topic" id="faq-topic-${g.id}"><h2>${tr(g.label)}</h2>${faqs.filter(q=>q.group===g.id).map(faqQuestion).join('')}</section>`).join('')}<div class="faq-platform-note"><p>${tr('Current platform rules and account details are shown on USFans. For an existing order or parcel, contact support through your USFans account.')}</p><div><a href="https://usfans.com/page/beginnerGuide" target="_blank" rel="noopener">${tr('USFans official buying guide')}</a><a href="https://www.usfans.com/help/HCON_STATIC_006" target="_blank" rel="noopener">${tr('USFans returns information')}</a></div></div></div>`}
'''
s=s[:a]+functions+s[b:];(D/'app.js').write_text(s)
dictionary=json.loads((D/'translations.json').read_text());zh=dictionary.setdefault('zh-CN',{});zh.update(content['ui'])
for g in content['groups']:zh[g['label']]=g['labelZh']
for q in content['items']:zh[q['q']]=q['qZh'];zh[q['a']]=q['aZh']
(D/'translations.json').write_text(json.dumps(dictionary,ensure_ascii=False));(D/'locales/zh-CN.json').write_text(json.dumps(zh,ensure_ascii=False))
print('Generated',count,'FAQ entries; homepage keeps its six-question selection')
