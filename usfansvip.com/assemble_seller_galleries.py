"""Join seller-option records by exact Weidian ID and emit small per-item files."""
import argparse
import csv
import json
import shutil
import subprocess
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit

ROOT = Path(__file__).parent
DIST = ROOT / 'dist'
DELIVERY = 'https://usfansvip-seller-images.wengxianxian2.workers.dev/image'


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    temporary.replace(path)


def prepare_reference(directory):
    reference = Path(directory)
    catalogue = {p['id']: p for p in json.loads((reference / 'hipobuysheetguide.com/dist/catalog.json').read_text())}
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=reference, text=True).strip()
    records = {}
    for path in (reference / 'hipobuysheetguide.com/dist/data/galleries').glob('*.json'):
        record = json.loads(path.read_text())
        assert str(record.get('id')) == path.stem and path.stem in catalogue, path
        original = catalogue[path.stem].get('source', '')
        stated_id = parse_qs(urlsplit(original).query).get('itemID', [None])[0]
        assert stated_id in (None, path.stem), (path, original)
        records[path.stem] = {'weidian_id': path.stem, 'source': original or 'https://weidian.com/item.html?itemID=' + path.stem,
                              'source_id_basis': 'gallery.id and catalogue.id exact match',
                              'carousel': record.get('carousel') or [], 'styles': record.get('styles') or [],
                              'reference_path': str(path.relative_to(reference)), 'reference_commit': commit}
    write(ROOT / 'legacy-seller-records.json', records)
    local_assets = json.loads((ROOT / 'reference-local-assets.json').read_text())
    copied = {}
    for asset in local_assets:
        assert len(asset['shas']) == 1 and asset['paths'], asset
        source = reference / asset['paths'][0]
        if not source.exists():
            continue
        target = DIST / 'assets/seller' / ('reference-' + asset['shas'][0] + source.suffix)
        shutil.copyfile(source, target)
        copied[asset['url']] = '/assets/seller/' + target.name
    write(ROOT / 'reference-local-asset-map.json', copied)
    print('Imported exact-ID source records:', len(records), 'local source images:', len(copied), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--reference')
    parser.add_argument('--emit', action='store_true')
    args = parser.parse_args()
    if args.reference:
        prepare_reference(args.reference)
    catalogue = json.loads((DIST / 'catalog.json').read_text())
    reference = json.loads((ROOT / 'legacy-seller-records.json').read_text())
    supplementary = json.loads((ROOT / 'supplementary-seller-records.json').read_text()) if (ROOT / 'supplementary-seller-records.json').exists() else {}
    missing_ids = json.loads((ROOT / 'missing-id-source-check.json').read_text())
    local_assets = json.loads((ROOT / 'reference-local-asset-map.json').read_text())
    cached = {}
    for path in (ROOT / 'seller-cache-state').glob('*.json'):
        data = json.loads(path.read_text())
        if data.get('status') == 'ok' and (DIST / data['local_path'].lstrip('/')).is_file():
            cached[data['source_url']] = data['local_path']
    source_records = {}
    audit = []
    for product in catalogue:
        route_id = product['id']
        item_id = route_id
        confirmation = missing_ids.get(route_id)
        if confirmation and confirmation.get('confirmed'):
            item_id = confirmation['candidate']
            product['weidianId'] = item_id
            product['purchaseUnavailable'] = False
        base = dict(reference.get(item_id) or {})
        checkpoint = ROOT / 'gallery-state' / (item_id + '.json')
        if checkpoint.exists():
            original = json.loads(checkpoint.read_text())
            if original.get('source') and (original.get('carousel') or original.get('styles')):
                base = {'weidian_id': item_id, 'source': original['source'],
                        'carousel': original.get('carousel') or [], 'styles': original.get('styles') or [],
                        'reference_path': 'gallery-state/' + checkpoint.name}
        if not base.get('styles') and supplementary.get(item_id, {}).get('styles'):
            base = dict(supplementary[item_id])
            verification = 'stored_browser_sku_record'
        else:
            verification = 'stored_seller_record' if base else 'not_available'
        api_path = ROOT / 'seller-api-state' / (item_id + '.json')
        state = json.loads(api_path.read_text()) if api_path.exists() else {}
        if state.get('status') in ('verified', 'seller_has_no_style_images'):
            assert state['weidian_id'] == item_id
            options = state.get('options') or []
            carousel = state.get('carousel') or []
            explicit_options = {option['url'] for option in options}
            styles = [url for url in state.get('styles') or []
                      if not carousel or url != carousel[0] or url in explicit_options]
            base = {'weidian_id': item_id, 'source': state.get('detail_url'),
                    'source_endpoint': state.get('source_endpoint'), 'checked': state.get('checked'),
                    'carousel': carousel, 'styles': styles, 'options': options,
                    'sku_images': state.get('sku_images') or []}
            verification = 'current_sku_verified' if styles else 'seller_has_no_dedicated_style_images'
        elif state:
            verification += '; live_source_' + state.get('status', 'unknown')
        for kind in ('carousel', 'styles'):
            base[kind] = list(dict.fromkeys(base.get(kind) or []))
        base.update(route_id=route_id, weidian_id=item_id, verification=verification)
        source_records[route_id] = base
        audit.append({'route_id': route_id, 'weidian_id': item_id, 'verification': verification,
                      'carousel_count': len(base['carousel']), 'style_count': len(base['styles']),
                      'source': base.get('source', '')})
    write(ROOT / 'seller-gallery-source-index.json', source_records)
    with (ROOT / 'seller-style-audit.csv').open('w', newline='') as handle:
        writer = csv.DictWriter(handle, fieldnames=list(audit[0]))
        writer.writeheader()
        writer.writerows(audit)

    def delivery(url):
        if url in local_assets:
            return local_assets[url]
        if url in cached:
            return cached[url]
        if url.startswith('https://'):
            return DELIVERY + '?' + urlencode({'url': url})
        if url.startswith('/assets/seller/') and (DIST / url.lstrip('/')).exists():
            return url
        raise ValueError('Unresolved seller image: ' + url)

    if args.emit:
        for product in catalogue:
            record = source_records[product['id']]
            rendered = {'source': record.get('source'), 'weidian_id': record['weidian_id'],
                        'verification': record['verification'],
                        'carousel': [delivery(url) for url in record['carousel']],
                        'styles': [delivery(url) for url in record['styles']]}
            write(DIST / 'data/galleries' / (product['id'] + '.json'), rendered)
            write(DIST / 'data/products' / (product['id'] + '.json'), product)
        write(DIST / 'catalog.json', catalogue)
    report = {'checked': '2026-12-26', 'catalogue_products': len(catalogue),
              'with_carousel': sum(bool(record['carousel']) for record in source_records.values()),
              'with_styles': sum(bool(record['styles']) for record in source_records.values()),
              'unique_seller_images': len({url for record in source_records.values()
                                           for kind in ('carousel', 'styles') for url in record[kind]}),
              'missing_styles': [row for row in audit if not row['style_count']],
              'local_cached_images': len(cached), 'reference_local_images': len(local_assets),
              'emitted': bool(args.emit), 'image_delivery': DELIVERY}
    write(ROOT / 'all-seller-style-coverage.json', report)
    print(json.dumps({key: value for key, value in report.items() if key != 'missing_styles'}), flush=True)


if __name__ == '__main__':
    main()
