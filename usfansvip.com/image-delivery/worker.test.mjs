import assert from 'node:assert/strict';
import worker, {allowedSource} from './worker.mjs';

assert.equal(allowedSource('http://si.geilicdn.com/test.jpg'), null);
assert.equal(allowedSource('https://example.com/test.jpg'), null);
assert.equal(allowedSource('https://si.geilicdn.com/not-image.json'), null);
assert.equal(allowedSource('https://user:password@si.geilicdn.com/image.jpg'), null);
const url = 'https://si.geilicdn.com/verified.jpg';
const request = () => new Request('https://images.example/image?url=' + encodeURIComponent(url));
const realFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => new Response(new Uint8Array([255, 216, 255, 217]), {headers: {'Content-Type': 'image/jpeg'}});
  let response = await worker.fetch(request());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'image/jpeg');
  assert.match(response.headers.get('Cache-Control'), /public/);
  assert.equal((await response.arrayBuffer()).byteLength, 4);
  globalThis.fetch = async () => new Response('not found', {status: 404});
  assert.equal((await worker.fetch(request())).status, 404);
  globalThis.fetch = async () => new Response('<html>unavailable</html>', {headers: {'Content-Type': 'text/html'}});
  assert.equal((await worker.fetch(request())).status, 502);
  globalThis.fetch = async () => new Response(null, {status: 302, headers: {Location: 'https://example.com/image.jpg'}});
  assert.equal((await worker.fetch(request())).status, 502);
  assert.equal((await worker.fetch(new Request('https://images.example/image?url=' + encodeURIComponent(url), {method: 'POST'}))).status, 405);
} finally { globalThis.fetch = realFetch; }
console.log('Image-delivery validation passed.');
