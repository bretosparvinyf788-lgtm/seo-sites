import type { Lang } from './i18n';

export const SITE = 'https://kakobuyworks.com';
export const SITE_LASTMOD = '2026-09-28';

export const xml = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

export function localizedUrl(lang: Lang, route: string) {
  return `${SITE}/${lang}/${route}`;
}

export function sitemapUrlEntry(lang: Lang, route: string, lastmod?: string) {
  // BaseLayout already emits the complete reciprocal hreflang set. Keep every
  // localized URL here without repeating those same links for every entry.
  return `<url><loc>${xml(localizedUrl(lang, route))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
}
