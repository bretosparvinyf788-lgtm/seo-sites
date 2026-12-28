"""Verify the complete catalogue against USFans' public Weidian product endpoint.

Only explicit option/SKU images become styles. Main photos and QC are never
used to manufacture an option image. Results are checkpointed per marketplace ID.
"""
import argparse
import concurrent.futures
import hashlib
import json
import re
import subprocess
import threading
from pathlib import Path
from urllib.parse import urlencode, urlsplit, parse_qs

ROOT = Path(__file__).parent
STATE = ROOT / 'seller-api-state'
STATE.mkdir(exist_ok=True)
STOP = threading.Event()


def atomic(path, value):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False))
    temporary.replace(path)


def image_urls(values):
    output = []
    for value in values:
        if not isinstance(value, str):
            continue
        if value.startswith('//'):
            value = 'https:' + value
        parsed = urlsplit(value)
        if parsed.scheme == 'https' and parsed.hostname and value not in output:
            output.append(value)
    return output


def parse_product(product_id, payload, endpoint):
    data = payload.get('data') or {}
    result = {'weidian_id': product_id, 'checked': '2026-12-26',
              'source_endpoint': endpoint, 'response_code': payload.get('code')}
    if str(payload.get('code')) != '200' or not isinstance(data, dict):
        result.update(status='source_error', error=str(payload.get('msg', 'Product source failed'))[:500])
        return result
    if str(data.get('goodsId')) != product_id or str(data.get('channel')) != '3':
        result.update(status='id_mismatch', error='Returned goodsId/channel did not match the requested Weidian ID')
        return result
    detail = data.get('detailUrl', '')
    detail_id = parse_qs(urlsplit(detail).query).get('itemID', [None])[0]
    if detail_id and detail_id != product_id:
        result.update(status='id_mismatch', error='Returned original listing URL uses another item ID')
        return result
    options = []
    for prop in data.get('properties') or []:
        for value in prop.get('valuesList') or []:
            for url in image_urls([value.get('picUrl')]):
                options.append({'property_id': prop.get('propId'), 'value_id': value.get('valueId'),
                                'label': value.get('valueNameEn') or value.get('valueName'), 'url': url})
    sku_images = [{'sku_id': str(sku.get('skuId')), 'url': url}
                  for sku in data.get('skuList') or []
                  for url in image_urls([sku.get('imgUrl')])]
    styles = image_urls([v['url'] for v in options] + [v['url'] for v in sku_images])
    carousel = image_urls(data.get('images') or [])
    result.update(status='verified' if styles else 'seller_has_no_style_images',
                  detail_url=detail, source_title=data.get('titleEn') or data.get('title'),
                  carousel=carousel, styles=styles, options=options, sku_images=sku_images,
                  property_count=len(data.get('properties') or []), sku_count=len(data.get('skuList') or []))
    return result


def fetch_product(product_id):
    checkpoint = STATE / (product_id + '.json')
    if checkpoint.exists():
        saved = json.loads(checkpoint.read_text())
        if saved.get('status') in ('verified', 'seller_has_no_style_images'):
            return saved
    if STOP.is_set():
        return {'weidian_id': product_id, 'status': 'not_attempted'}
    endpoint = 'https://www.usfans.com/api/goods/info?' + urlencode({
        'channel': '3', 'goodsId': product_id, 'refresh': 'false', 'queryDelivery': 'false'})
    response = subprocess.run(['curl', '-sSL', '--max-time', '35', '-H', 'Accept: application/json',
                               '-w', '\n%{http_code}', endpoint], capture_output=True, text=True)
    body, separator, http_status = response.stdout.rpartition('\n')
    if response.returncode or not separator or http_status != '200':
        result = {'weidian_id': product_id, 'checked': '2026-12-26', 'source_endpoint': endpoint,
                  'status': 'http_error', 'http_status': http_status,
                  'error': response.stderr[-300:] or body[:300]}
        if http_status in ('429', '403', '401'):
            STOP.set()
            result['stop_reason'] = 'Source requested rate-limit/access/authorization handling'
    else:
        try:
            payload = json.loads(body)
            result = parse_product(product_id, payload, endpoint)
            result['response_sha256'] = hashlib.sha256(body.encode()).hexdigest()
            message = str(payload.get('msg', ''))
            if re.search(r'captcha|verify.{0,12}human|risk error|risk.control|人机|验证码|访问频繁|频率限制', message, re.I):
                STOP.set()
                result['stop_reason'] = 'Source returned a verification or rate-limit requirement'
        except (ValueError, TypeError) as error:
            result = {'weidian_id': product_id, 'checked': '2026-12-26', 'status': 'invalid_response',
                      'source_endpoint': endpoint, 'error': str(error)[:300]}
    atomic(checkpoint, result)
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--limit', type=int)
    parser.add_argument('--ids-file')
    parser.add_argument('--workers', type=int, default=4)
    args = parser.parse_args()
    catalogue = json.loads((ROOT / 'dist/catalog.json').read_text())
    confirmed = json.loads((ROOT / 'missing-id-source-check.json').read_text()) if (ROOT / 'missing-id-source-check.json').exists() else {}
    route_ids = {}
    for product in catalogue:
        item_id = product['id']
        if not re.fullmatch(r'\d{9,12}', item_id):
            check = confirmed.get(item_id) or {}
            item_id = check.get('candidate') if check.get('confirmed') else None
        if item_id:
            route_ids[product['id']] = item_id
    ids = list(dict.fromkeys(route_ids.values()))
    if args.ids_file:
        requested = set(json.loads(Path(args.ids_file).read_text()))
        ids = [item_id for item_id in ids if item_id in requested]
    if args.limit:
        ids = ids[:args.limit]
    results = {}
    iterator = iter(ids)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
        pending = {}
        for _ in range(args.workers):
            item_id = next(iterator, None)
            if item_id:
                pending[executor.submit(fetch_product, item_id)] = item_id
        while pending:
            finished, _ = concurrent.futures.wait(pending, return_when=concurrent.futures.FIRST_COMPLETED)
            for job in finished:
                item_id = pending.pop(job)
                results[item_id] = job.result()
                if len(results) % 25 == 0 or len(results) == len(ids):
                    print(json.dumps({'completed': len(results), 'target': len(ids),
                                      'styles_verified': sum(v.get('status') == 'verified' for v in results.values()),
                                      'seller_no_style_images': sum(v.get('status') == 'seller_has_no_style_images' for v in results.values()),
                                      'errors': sum(v.get('status') not in ('verified', 'seller_has_no_style_images') for v in results.values())}), flush=True)
                if not STOP.is_set():
                    following = next(iterator, None)
                    if following:
                        pending[executor.submit(fetch_product, following)] = following
    report = {'checked': '2026-12-26', 'catalogue_products': len(catalogue), 'target': len(ids),
              'checked_ids': len(results), 'stopped': STOP.is_set(), 'route_ids': route_ids,
              'statuses': {status: sum(r.get('status') == status for r in results.values())
                           for status in sorted({r.get('status') for r in results.values()})},
              'missing_weidian_id': [p['id'] for p in catalogue if p['id'] not in route_ids]}
    atomic(ROOT / 'seller-api-coverage.json', report)
    print(json.dumps({k: v for k, v in report.items() if k != 'route_ids'}), flush=True)


if __name__ == '__main__':
    main()
