const HOSTS = new Set([
  'si.geilicdn.com', 'usfanssheetdesk.com', 'www.usfanssheetdesk.com',
  'orientdigsheetguide.com', 'www.orientdigsheetguide.com',
  'hipobuy.app', 'www.hipobuy.app', 'hipobuysheetguide.com',
]);
const MAX_BYTES = 25_000_000;

export function allowedSource(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
        !HOSTS.has(url.hostname) || !/\.(jpe?g|png|webp|gif|avif)$/i.test(url.pathname)) return null;
    url.hash = '';
    return url;
  } catch { return null; }
}

function failure(status, message) {
  return new Response(message, {status, headers: {
    'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff',
  }});
}

export default {
  async fetch(request) {
    const route = new URL(request.url);
    if (route.pathname === '/health') return Response.json({status: 'ok', service: 'usfansvip-seller-images'});
    if (request.method !== 'GET' && request.method !== 'HEAD') return failure(405, 'Method not allowed');
    if (route.pathname !== '/image') return failure(404, 'Not found');
    let source = allowedSource(route.searchParams.get('url'));
    if (!source) return failure(400, 'Unsupported image source');
    try {
      let response;
      for (let redirects = 0; redirects < 3; redirects++) {
        response = await fetch(source.toString(), {
          method: request.method, redirect: 'manual', signal: AbortSignal.timeout(20000),
          headers: {'Accept': 'image/avif,image/webp,image/*;q=0.9'},
          cf: {cacheEverything: true, cacheTtlByStatus: {'200-299': 604800, '400-599': 0}},
        });
        if (![301, 302, 303, 307, 308].includes(response.status)) break;
        const next = response.headers.get('Location');
        source = next && allowedSource(new URL(next, source).toString());
        await response.body?.cancel();
        if (!source) return failure(502, 'Image source redirected outside allowed hosts');
      }
      if (!response?.ok) {
        console.warn(JSON.stringify({event: 'seller_image_failed', host: source.hostname, status: response?.status}));
        return failure(response?.status === 404 ? 404 : 502, 'Original seller image unavailable');
      }
      const type = (response.headers.get('Content-Type') || '').split(';')[0].trim();
      if (!/^image\/(jpeg|png|webp|gif|avif)$/i.test(type)) {
        await response.body?.cancel();
        return failure(502, 'Source did not return an image');
      }
      const length = Number(response.headers.get('Content-Length') || 0);
      if (length > MAX_BYTES) {
        await response.body?.cancel();
        return failure(413, 'Image exceeds size limit');
      }
      const headers = new Headers({
        'Content-Type': type, 'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400',
        'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin',
        'X-Content-Type-Options': 'nosniff', 'X-Image-Delivery': 'usfansvip',
      });
      if (response.headers.has('ETag')) headers.set('ETag', response.headers.get('ETag'));
      if (request.method === 'HEAD') {
        if (length) headers.set('Content-Length', String(length));
        return new Response(null, {headers});
      }
      let streamed = 0;
      const body = response.body?.pipeThrough(new TransformStream({
        transform(chunk, controller) {
          streamed += chunk.byteLength;
          if (streamed > MAX_BYTES) return controller.error(new Error('Image exceeds size limit'));
          controller.enqueue(chunk);
        },
      }));
      return new Response(body, {headers});
    } catch (error) {
      console.error(JSON.stringify({event: 'seller_image_error', host: source?.hostname, error: String(error)}));
      return failure(502, 'Original seller image request failed');
    }
  },
};
