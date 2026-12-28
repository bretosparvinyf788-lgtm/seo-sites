"""Publish all supported locale routes from the verified release URL set."""
from pathlib import Path
from html import escape
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
import xml.etree.ElementTree as ET

def apply(root):
    root = Path(root)
    ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    document = ET.parse(root / 'sitemap.xml').getroot()
    urls = [n.text for n in document.findall('s:url/s:loc', ns)]
    if not urls:
        raise ValueError('Verified release sitemap has no routes')
    langs = ['en','de','fr','es','it','pt','nl','pl','sv','da','no','fi','cs','ro','hu','el','tr','ru','uk','ar','ja','ko','zh-CN','th']
    for lang in langs:
        entries = []
        for url in urls:
            u = urlsplit(url)
            query = dict(parse_qsl(u.query)); query['lang'] = lang
            entries.append(urlunsplit((u.scheme,u.netloc,u.path,urlencode(query),u.fragment)))
        (root / ('sitemap-' + lang + '.xml')).write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join('<url><loc>' + escape(u) + '</loc></url>' for u in entries) + '</urlset>')
    (root / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join('<sitemap><loc>https://litbuyvip.net/sitemap-' + c + '.xml</loc></sitemap>' for c in langs) + '</sitemapindex>')
    print('Published 24 language sitemaps with', len(urls), 'routes each')
