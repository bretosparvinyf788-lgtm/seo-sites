"""Delete only non-current deployments of the explicitly authorized Pages project."""
import concurrent.futures
import json
import os
import re
import time
import urllib.error
import urllib.request

ACCOUNT = 'c37c7c3c0846d354bef5e1af0f292753'
PROJECT = 'litbuyvip-net'
DOMAIN = 'litbuyvip.net'
KEEP = '4a4f5c62-c48b-4b2b-b58d-b279628971e8'
TOKEN = os.environ.get('CLOUDFLARE_API_TOKEN', '')
BASE = f'https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/pages/projects/{PROJECT}'


def api(method, suffix=''):
    if method not in ('GET', 'DELETE'):
        raise RuntimeError('Unsupported operation')
    if method == 'DELETE':
        match = re.fullmatch(r'/deployments/([0-9a-f-]{36})\?force=true', suffix)
        if not match or match[1] == KEEP:
            raise RuntimeError('Protected deployment or invalid deletion endpoint')
    for attempt in range(7):
        request = urllib.request.Request(BASE + suffix, method=method, headers={
            'Authorization': 'Bearer ' + TOKEN,
            'Content-Type': 'application/json',
        })
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                data = json.load(response)
            if not data.get('success'):
                raise RuntimeError('Cloudflare returned an unsuccessful operation')
            return data
        except urllib.error.HTTPError as error:
            if error.code == 404 and method == 'DELETE':
                return {'success': True, 'already_absent': True}
            if error.code in (429, 500, 502, 503, 504) and attempt < 6:
                try:
                    retry = int(error.headers.get('Retry-After', '0'))
                except ValueError:
                    retry = 0
                time.sleep(min(60, max(retry, 2 ** (attempt + 1))))
                continue
            raise RuntimeError(f'Cloudflare {method} failed with HTTP {error.code}') from None
    raise RuntimeError('Cloudflare retry limit exceeded')


def check_current():
    project = api('GET')['result']
    if project.get('name') != PROJECT or DOMAIN not in project.get('domains', []):
        raise RuntimeError('Project/domain guard failed; no further deletions permitted')
    current = project.get('canonical_deployment') or {}
    if current.get('id') != KEEP or current.get('environment') != 'production':
        raise RuntimeError('Current production deployment changed; cleanup stopped')
    if (current.get('latest_stage') or {}).get('status') != 'success':
        raise RuntimeError('Protected production deployment is not successful')
    return project


def remove(deployment):
    deployment_id = deployment.get('id', '')
    if not re.fullmatch(r'[0-9a-f-]{36}', deployment_id) or deployment_id == KEEP:
        raise RuntimeError('Protected or invalid deployment selected')
    result = api('DELETE', f'/deployments/{deployment_id}?force=true')
    return deployment_id, bool(result.get('already_absent'))


def main():
    if not TOKEN or os.environ.get('CLOUDFLARE_ACCOUNT_ID') != ACCOUNT:
        raise RuntimeError('Configured Cloudflare credentials do not match the authorized account')
    deleted = []
    already_absent = []
    for batch in range(1, 101):
        check_current()
        listing = api('GET', '/deployments?page=1&per_page=100')
        rows = listing.get('result')
        if not isinstance(rows, list):
            raise RuntimeError('Unexpected deployment list')
        targets = [row for row in rows if row.get('id') != KEEP]
        if not targets:
            if len(rows) != 1 or rows[0].get('id') != KEEP:
                raise RuntimeError('Final deployment list does not contain exactly the protected version')
            check_current()
            report = {'project': PROJECT, 'kept_deployment': KEEP,
                      'deleted': len(deleted), 'already_absent': len(already_absent), 'remaining': 1}
            print(json.dumps(report), flush=True)
            return report
        if batch == 1:
            print(json.dumps({'project': PROJECT, 'protected': KEEP,
                              'initial_records': listing.get('result_info', {}).get('total_count'),
                              'selected_first_batch': len(targets)}), flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            for deployment_id, absent in pool.map(remove, targets):
                (already_absent if absent else deleted).append(deployment_id)
        check_current()
        print(json.dumps({'batch': batch, 'deleted_so_far': len(deleted),
                          'protected_production_unchanged': True}), flush=True)
    raise RuntimeError('Bounded cleanup limit reached; protected deployment retained')


if __name__ == '__main__':
    main()
