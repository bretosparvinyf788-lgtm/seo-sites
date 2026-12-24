import importlib.util
import os
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('cleanup', Path(__file__).with_name('cleanup_litbuyvip_net.py'))
cleanup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cleanup)

class CleanupGuards(unittest.TestCase):
    def run_case(self, current=None, domain=None):
        keep = {'id': cleanup.KEEP, 'environment': 'production', 'latest_stage': {'status': 'success'}}
        rows = [keep, {'id': '11111111-1111-4111-8111-111111111111'}, {'id': '22222222-2222-4222-8222-222222222222'}]
        deleted = []
        def fake_api(method, suffix=''):
            if method == 'GET' and not suffix:
                return {'success': True, 'result': {'name': cleanup.PROJECT,
                        'domains': [domain or cleanup.DOMAIN], 'canonical_deployment': current or keep}}
            if method == 'GET':
                return {'success': True, 'result': list(rows), 'result_info': {'total_count': len(rows)}}
            ident = suffix.split('/')[2].split('?')[0]
            self.assertNotEqual(ident, cleanup.KEEP)
            deleted.append(ident)
            rows[:] = [r for r in rows if r['id'] != ident]
            return {'success': True}
        with patch.object(cleanup, 'TOKEN', 'test-placeholder'), patch.object(cleanup, 'api', fake_api), patch.dict(os.environ, {'CLOUDFLARE_ACCOUNT_ID': cleanup.ACCOUNT}):
            result = cleanup.main()
        return result, deleted
    def test_only_old_records_are_deleted(self):
        report, deleted = self.run_case()
        self.assertEqual(report['remaining'], 1)
        self.assertEqual(len(deleted), 2)
    def test_changed_production_stops_before_deletion(self):
        with self.assertRaisesRegex(RuntimeError, 'production deployment changed'):
            self.run_case(current={'id': '33333333-3333-4333-8333-333333333333', 'environment': 'production'})
    def test_wrong_domain_stops_before_deletion(self):
        with self.assertRaisesRegex(RuntimeError, 'Project/domain guard'):
            self.run_case(domain='another-site.example')
    def test_protected_delete_endpoint_is_rejected_locally(self):
        with self.assertRaisesRegex(RuntimeError, 'Protected deployment'):
            cleanup.api('DELETE', f'/deployments/{cleanup.KEEP}?force=true')

if __name__ == '__main__':
    unittest.main()
