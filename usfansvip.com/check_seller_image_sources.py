"""Resumeable HTTP image-source audit without downloading the entire catalogue."""
import argparse
import concurrent.futures
import json
import threading
import time
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit
import requests

ROOT = Path(__file__).parent
JOURNAL = ROOT / 'seller-image-health.jsonl'
LOCAL = threading.local()
STOP = threading.Event()
CERTIFICATE = '/opt/codex/browser-runtime/acs-proxy-ca-bundle.pem'


def session():
    if not hasattr(LOCAL, 'session'):
        value = requests.Session()
        value.verify = CERTIFICATE if Path(CERTIFICATE).exists() else True
        value.max_redirects = 3
        value.headers['Accept'] = 'image/avif,image/webp,image/*;q=0.9'
        value.mount('https://', requests.adapters.HTTPAdapter(max_retries=0, pool_connections=8, pool_maxsize=1))
        LOCAL.session = value
    return LOCAL.session


def check(url):
    if STOP.is_set():
        return {'url': url, 'status': 'not_attempted'}
    result = {'url': url, 'checked': '2026-12-26'}
    if url.startswith('/'):
        result['status'] = 'local_reference'
        return result
    try:
        response = session().head(url, timeout=(10, 15), allow_redirects=True)
        result.update(http_status=response.status_code,
                      content_type=response.headers.get('Content-Type', '').split(';')[0],
                      size=int(response.headers.get('Content-Length', '0') or 0))
        if response.status_code in (401, 403, 429) or response.headers.get('cf-mitigated') == 'challenge':
            result['status'] = 'source_access_or_rate_limit'
            STOP.set()
        elif response.status_code == 405:
            with session().get(url, headers={'Range': 'bytes=0-1023'}, stream=True,
                               timeout=(10, 15), allow_redirects=True) as partial:
                result.update(http_status=partial.status_code,
                              content_type=partial.headers.get('Content-Type', '').split(';')[0])
                result['status'] = 'ok' if partial.status_code in (200, 206) and result['content_type'].startswith('image/') else 'failed'
        else:
            result['status'] = 'ok' if response.status_code == 200 and result['content_type'].startswith('image/') else 'failed'
        response.close()
    except requests.RequestException as error:
        result.update(status='network_error', error=str(error)[:250])
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--limit', type=int)
    parser.add_argument('--workers', type=int, default=16)
    args = parser.parse_args()
    records = json.loads((ROOT / 'seller-gallery-source-index.json').read_text())
    urls = sorted({url for record in records.values() for kind in ('carousel', 'styles')
                   for url in record.get(kind, []) if url.startswith('https://')})
    previous = {}
    if JOURNAL.exists():
        for line in JOURNAL.read_text().splitlines():
            try:
                result = json.loads(line)
                previous[result['url']] = result
            except (ValueError, KeyError):
                continue
    pending_urls = [url for url in urls if url not in previous]
    if args.limit:
        pending_urls = pending_urls[:args.limit]
    started = time.monotonic()
    completed = 0
    iterator = iter(pending_urls)
    with JOURNAL.open('a') as journal, concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
        jobs = {}
        for _ in range(args.workers):
            url = next(iterator, None)
            if url:
                jobs[executor.submit(check, url)] = url
        while jobs:
            done, _ = concurrent.futures.wait(jobs, return_when=concurrent.futures.FIRST_COMPLETED)
            for future in done:
                jobs.pop(future)
                result = future.result()
                if result['status'] != 'not_attempted':
                    previous[result['url']] = result
                    journal.write(json.dumps(result, separators=(',', ':')) + '\n')
                    completed += 1
                if completed and completed % 500 == 0:
                    journal.flush()
                    checked = [previous[url] for url in urls if url in previous]
                    print(json.dumps({'checked': len(checked), 'total': len(urls),
                                      'statuses': dict(Counter(row['status'] for row in checked)),
                                      'seconds_this_run': round(time.monotonic() - started)}), flush=True)
                if not STOP.is_set():
                    url = next(iterator, None)
                    if url:
                        jobs[executor.submit(check, url)] = url
    current = {url: previous[url] for url in urls if url in previous}
    failures = {url: value for url, value in current.items() if value['status'] != 'ok'}
    affected = [{'route_id': key, 'weidian_id': record['weidian_id'],
                 'failed_urls': [url for kind in ('carousel', 'styles') for url in record.get(kind, []) if url in failures]}
                for key, record in records.items()]
    affected = [row for row in affected if row['failed_urls']]
    report = {'checked': '2026-12-26', 'unique_source_urls': len(urls), 'checked_urls': len(current),
              'stopped': STOP.is_set(), 'statuses': dict(Counter(row['status'] for row in current.values())),
              'failures': failures, 'affected_products': affected,
              'unattempted': len(urls) - len(current), 'verification': 'HTTP status and image Content-Type; full rendering tested separately'}
    (ROOT / 'seller-image-health-summary.json').write_text(json.dumps(report, ensure_ascii=False))
    print(json.dumps({key: value for key, value in report.items() if key not in ('failures', 'affected_products')}), flush=True)


if __name__ == '__main__':
    main()
