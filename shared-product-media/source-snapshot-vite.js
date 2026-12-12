// Load the snapshots as text so the app bundler need not compile thousands of JSON objects.
import historicalData from '../cssbuyvip.com/dist/catalog.json?raw';
import supplementalData from './source-supplement.json?raw';
import recentData from '../hipobuysheetnotes.com/worker/catalog-snapshot.json?raw';
import coverData from './covers.json?raw';
import {createCatalogSnapshot} from './source-snapshot.js';

export const {catalogSnapshotPage,catalogSnapshotProduct} = createCatalogSnapshot(
  JSON.parse(historicalData),
  JSON.parse(supplementalData),
  JSON.parse(recentData),
  JSON.parse(coverData),
);
