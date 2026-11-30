"""Check language maps against real catalogue routes and reciprocal HTML metadata."""
from pathlib import Path
import json,re,xml.etree.ElementTree as ET
from build_languages import CODES,ORIGIN,language_path

root=Path(__file__).parent/'dist'
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
paths=[x.text.removeprefix(ORIGIN) for name in ['sitemap-pages.xml','sitemap-products.xml'] for x in ET.parse(root/name).findall('s:url/s:loc',ns)]
assert len(paths)==len(set(paths))==4786
index=[x.text for x in ET.parse(root/'sitemap.xml').findall('s:sitemap/s:loc',ns)]
assert len(index)==len(set(index))==26
for code in CODES:
    url=ORIGIN+'/sitemap-'+code+'.xml'
    assert url in index
    locs=[x.text for x in ET.parse(root/('sitemap-'+code+'.xml')).findall('s:url/s:loc',ns)]
    assert locs==[ORIGIN+language_path(code,p) for p in paths]
    assert len(locs)==len(set(locs))<50000
    for path in paths:
        assert (root/path.lstrip('/')/'index.html').exists(),path
for path in ['/','/guide/','/categories/','/category/0/','/product/7916152524/']:
    page=(root/path.lstrip('/')/'index.html').read_text()
    assert page.count('rel="canonical"')==1,path
    assert f'rel="canonical" href="{ORIGIN}{path}"' in page
    assert page.count('hreflang=')==25,path
    assert page.count('/language-routing.js?')==1,path
    for code in CODES:
        assert f'hreflang="{code}" href="{ORIGIN}{language_path(code,path)}"' in page
assert 'Page not found' in (root/'404.html').read_text()
assert '<section class="vip-hero">' not in (root/'404.html').read_text()
routes=json.loads((root/'_routes.json').read_text())
assert len(routes['include'])==48 and '*' not in routes['include']
print('PASS: 24 language maps, 114864 language URLs, 26 index entries, real source routes, reciprocal canonical/hreflang and 404')
