const SELLER_PHOTO_CACHE = 'weidian-original-photos-v1';
const SELLER_PAGE_LIMIT = 2_000_000;
const SELLER_ITEM_ID = /^[1-9]\d{4,14}$/;

function decodeSellerPayload(value) {
  const entities = {amp:'&', quot:'"', apos:"'", lt:'<', gt:'>'};
  return value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[\da-f]+);/gi, entity => {
    const name = entity.slice(1, -1).toLowerCase();
    if (Object.hasOwn(entities, name)) return entities[name];
    const code = name.startsWith('#x') ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

function sellerOriginal(value, style = false) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value.startsWith('//') ? 'https:'+value : value);
    if (url.protocol !== 'https:' || !/^(?:[a-z0-9-]+\.)*geilicdn\.com$/.test(url.hostname)) return '';
    if (url.username || url.password || url.port) return '';
    if (style) {
      const dimensions = url.pathname.match(/[_-](\d{2,5})[_x](\d{2,5})\.[a-z]+$/i);
      if (dimensions && (Math.min(Number(dimensions[1]), Number(dimensions[2])) < 480 ||
        Math.max(Number(dimensions[1]), Number(dimensions[2])) < 640)) return '';
    }
    return url.href;
  } catch {
    return '';
  }
}

export function parseWeidianPhotos(html, itemId) {
  const tag = html.match(/<script\b[^>]*\bid=["']__rocker-render-inject__["'][^>]*>/i)?.[0];
  const payload = tag?.match(/\bdata-obj=(["'])(.*?)\1/is)?.[2];
  if (!payload) throw new Error('Seller gallery missing');
  const model = JSON.parse(decodeSellerPayload(payload))?.result?.default_model;
  if (String(model?.item_info?.item_id) !== itemId) throw new Error('Seller item mismatch');

  const sku = model.sku_properties;
  const groups = Array.isArray(sku?.attr_list) ? sku.attr_list : [];
  const variants = groups.flatMap(group =>
    Array.isArray(group?.attr_values) ? group.attr_values.map(value => value?.img) : []
  );
  const options = Object.values(sku?.sku || {}).map(value => value?.img);
  const unique = (values, style) => [...new Set(values.map(value => sellerOriginal(value, style)).filter(Boolean))];
  const images = unique(Array.isArray(model.item_info.imgs) ? model.item_info.imgs : [], false).slice(0, 60);
  const styles = unique([...variants, ...options], true);
  if (!images.length && !styles.length) throw new Error('Seller photos unavailable');
  return {itemId, images, styles};
}

export async function getWeidianPhotos(itemId, saved, {staticExport = false} = {}) {
  if (!SELLER_ITEM_ID.test(itemId || '')) return null;
  if (staticExport || saved?.styles?.length) return saved ? {itemId, ...saved} : null;

  const source = new URL('https://weidian.com/item.html');
  source.searchParams.set('itemID', itemId);
  const key = new Request(source.href + '&photoData=' + SELLER_PHOTO_CACHE);
  let cache;
  try {
    cache = globalThis.caches?.default;
    const cached = await cache?.match(key);
    if (cached) {
      const media = await cached.json();
      if (media.itemId === itemId) return media;
    }
  } catch {}

  try {
    const response = await fetch(source, {
      headers: {'Accept':'text/html', 'User-Agent':'Mozilla/5.0'},
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok || Number(response.headers.get('content-length')) > SELLER_PAGE_LIMIT) {
      throw new Error('Seller photos unavailable');
    }
    const html = await response.text();
    if (html.length > SELLER_PAGE_LIMIT) throw new Error('Seller response too large');
    const media = parseWeidianPhotos(html, itemId);
    if (!media.images.length && saved?.images.length) media.images = saved.images;
    if (cache) {
      await cache.put(key, new Response(JSON.stringify(media), {
        headers: {'Content-Type':'application/json', 'Cache-Control':'public, max-age=21600'},
      })).catch(() => {});
    }
    return media;
  } catch {
    return saved ? {itemId, ...saved} : null;
  }
}
