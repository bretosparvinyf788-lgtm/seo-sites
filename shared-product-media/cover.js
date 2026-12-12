/** @param {Record<string,{sourcePath:string,image:string}>} covers @param {string} id @param {string} source */
export default function verifiedMainCover(covers, id, source) {
  if (!Object.hasOwn(covers, id) || !source) return source;
  try {
    const url = new URL(source);
    const entry = covers[id];
    if (url.protocol === 'https:' &&
        ['kakobuymake.com', 'www.kakobuymake.com'].includes(url.hostname) &&
        url.pathname === entry.sourcePath) return entry.image;
  } catch {}
  return source;
}
