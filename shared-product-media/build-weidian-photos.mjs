import {readFileSync} from 'node:fs';

export function weidianPhotosCode() {
  return readFileSync(new URL('./weidian-photos.js', import.meta.url), 'utf8').replace(/^export /gm, '')+'\n';
}
