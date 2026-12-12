import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function sourceSnapshotCode() {
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const files = {
    historicalProducts: '../cssbuyvip.com/dist/catalog.json',
    supplementalProducts: './source-supplement.json',
    recentSnapshot: '../hipobuysheetnotes.com/worker/catalog-snapshot.json',
    verifiedCovers: './covers.json',
  };
  const argumentsText = Object.values(files).map(path => `JSON.parse(${JSON.stringify(read(path))})`).join(', ');
  return read('./source-snapshot.js').replace(/^export /gm, '') +
    '\nconst {catalogSnapshotPage, catalogSnapshotProduct} = createCatalogSnapshot(' + argumentsText + ');\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(process.argv[2], sourceSnapshotCode() + 'export {catalogSnapshotPage, catalogSnapshotProduct};\n');
}
