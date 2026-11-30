"""Expose all 24 real language variants and their independently submitted maps."""
from pathlib import Path
import json, re, subprocess, xml.etree.ElementTree as ET

ROOT = Path(__file__).parent / 'dist'
ORIGIN = 'https://cssbuyvip.com'
CODES = ['en','de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','zh-CN','th']

def language_path(code, path):
    return ('' if code == 'en' else '/' + code) + path

def seo_head(code, path):
    canonical = f'<link rel="canonical" href="{ORIGIN}{language_path(code,path)}">'
    return canonical + ''.join(f'<link rel="alternate" hreflang="{c}" href="{ORIGIN}{language_path("en" if c=="x-default" else c,path)}">' for c in CODES + ['x-default'])

def build():
    ns = {'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    paths = [x.text.removeprefix(ORIGIN) for name in ['sitemap-pages.xml','sitemap-products.xml'] for x in ET.parse(ROOT/name).findall('s:url/s:loc',ns)]
    assert len(paths) == len(set(paths))
    subprocess.run(['node', str(Path(__file__).parent/'snapshot_core.mjs')], check=True)
    for page in ROOT.rglob('index.html'):
        relative = page.relative_to(ROOT)
        route_path = '/' + str(relative.parent).replace('\\','/').removeprefix('.')
        if route_path != '/': route_path += '/'
        # Legacy product aliases use the same canonical item route as before.
        content = page.read_text()
        old = re.search(r'<link rel="canonical" href="'+re.escape(ORIGIN)+r'([^"]+)">',content)
        if old and route_path not in paths: route_path = old.group(1)
        if route_path not in paths: continue
        content = re.sub(r'<link\b(?=[^>]*rel="(?:canonical|alternate)")[^>]*>', '',content)
        content = content.replace('</head>',seo_head('en',route_path)+'</head>')
        page.write_text(content)
    names = ['sitemap-pages.xml','sitemap-products.xml']
    for code in CODES:
        filename = f'sitemap-{code}.xml';names.append(filename)
        content = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        content += ''.join(f'<url><loc>{ORIGIN}{language_path(code,p)}</loc></url>' for p in paths) + '</urlset>'
        (ROOT/filename).write_text(content,encoding='utf-8')
    (ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<sitemap><loc>{ORIGIN}/{name}</loc></sitemap>' for name in names)+'</sitemapindex>')
    includes = [pattern for code in CODES for pattern in ['/'+code,'/'+code+'/*']]
    (ROOT/'_routes.json').write_text(json.dumps({'version':1,'include':includes,'exclude':[]}))
    print('Language maps:',len(CODES),'x',len(paths),'URLs; English keeps its existing canonical URLs')

if __name__ == '__main__': build()
