"""Cache verified seller images locally, preserving their product-ID provenance."""
import concurrent.futures
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).parent
DIST = ROOT / 'dist'
STATE = ROOT / 'seller-cache-state'
ASSETS = DIST / 'assets' / 'seller'
STATE.mkdir(exist_ok=True)
ASSETS.mkdir(exist_ok=True)


def atomic(path, data):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    tmp.replace(path)


def cache_one(url):
    key = hashlib.sha256(url.encode()).hexdigest()[:24]
    checkpoint = STATE / (key + '.json')
    target = ASSETS / (key + '.webp')
    if checkpoint.exists():
        saved = json.loads(checkpoint.read_text())
        if saved.get('status') == 'ok' and target.is_file():
            return url, saved
    result = {'source_url': url, 'checked': '2026-12-26'}
    if urlsplit(url).hostname != 'si.geilicdn.com':
        result.update(status='failed', error='Unrecognized seller asset host')
        atomic(checkpoint, result)
        return url, result
    with tempfile.TemporaryDirectory(prefix='usfans-seller-') as temp:
        original = Path(temp) / 'source'
        request = subprocess.run(
            ['curl', '-sSL', '--max-time', '25', '--max-filesize', '25000000',
             '-w', '%{http_code}', url, '-o', str(original)],
            capture_output=True, text=True)
        result['http_status'] = request.stdout.strip()
        if request.returncode or result['http_status'] != '200':
            result.update(status='failed', error=request.stderr[-300:] or 'Source HTTP failure')
        elif not original.exists():
            result.update(status='failed', error='No image body')
        else:
            body = original.read_bytes()
            valid = (body.startswith(b'\xff\xd8') or body.startswith(b'\x89PNG') or
                     body.startswith((b'GIF87a', b'GIF89a')) or
                     (body[:4] == b'RIFF' and body[8:12] == b'WEBP'))
            if not valid:
                result.update(status='failed', error='Response is not a supported image')
            else:
                result['original_sha256'] = hashlib.sha256(body).hexdigest()
                result['original_bytes'] = len(body)
                conversion = subprocess.run(
                    ['magick', '-limit', 'memory', '128MiB', '-limit', 'map', '256MiB',
                     str(original) + '[0]', '-auto-orient', '-resize', '1400x1400>',
                     '-strip', '-quality', '88', str(target)], capture_output=True)
                if conversion.returncode or not target.exists():
                    result.update(status='failed', error='Image encoding failed')
                    target.unlink(missing_ok=True)
                else:
                    size = subprocess.run(['magick', 'identify', '-format', '%w %h', str(target)],
                                          capture_output=True, text=True)
                    if size.returncode:
                        result.update(status='failed', error='Encoded image is invalid')
                        target.unlink(missing_ok=True)
                    else:
                        result.update(status='ok', local_path='/assets/seller/' + target.name,
                                      width=int(size.stdout.split()[0]), height=int(size.stdout.split()[1]),
                                      bytes=target.stat().st_size,
                                      transform='Fit inside 1400x1400 without cropping; WebP quality 88')
        atomic(checkpoint, result)
        return url, result


def main():
    galleries = json.loads((DIST / 'galleries.json').read_text())
    # Canonical saved pages retain the original seller URLs for the same item IDs.
    originals = {}
    for checkpoint in (ROOT / 'gallery-state').glob('*.json'):
        data = json.loads(checkpoint.read_text())
        if data.get('source') and (data.get('carousel') or data.get('styles')):
            originals[checkpoint.stem] = data
    galleries.update(originals)
    urls = sorted({url for data in galleries.values() for kind in ('carousel', 'styles')
                   for url in data.get(kind, []) if url.startswith('http')})
    results = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        jobs = {pool.submit(cache_one, url): url for url in urls}
        for index, future in enumerate(concurrent.futures.as_completed(jobs), 1):
            url, result = future.result()
            results[url] = result
            if index % 50 == 0:
                print(json.dumps({'completed': index, 'total': len(urls),
                                  'ok': sum(r.get('status') == 'ok' for r in results.values())}), flush=True)
    # Only successful files replace remote references, never substitute another item.
    for data in galleries.values():
        for kind in ('carousel', 'styles'):
            data[kind] = [results.get(url, {}).get('local_path', url) for url in data.get(kind, [])]
    atomic(DIST / 'galleries.json', galleries)
    atomic(ROOT / 'seller-cache-provenance.json', results)
    report = {'checked': '2026-12-26', 'unique_sources': len(urls),
              'cached': sum(r.get('status') == 'ok' for r in results.values()),
              'failed': {url: value for url, value in results.items() if value.get('status') != 'ok'},
              'encoded_bytes': sum(r.get('bytes', 0) for r in results.values())}
    atomic(ROOT / 'seller-cache-report.json', report)
    print(json.dumps({key: value for key, value in report.items() if key != 'failed'}), flush=True)


if __name__ == '__main__':
    main()
