export function createCatalogSnapshot(historicalProducts, supplementalProducts, recentSnapshot, verifiedCovers) {
  const snapshotById = new Map();

  // CSSBuy's capture preserves the original main-site ID even for merged storefront listings.
  // The Hipobuy.app capture adds listings published between the CSSBuy and December 11 snapshots.
  for (const row of [...historicalProducts, ...supplementalProducts]) {
    for (const [index, id] of row.sourceAids.entries()) {
      snapshotById.set(id, {
        id,
        title: row.name,
        image: row.image,
        price: row.price,
        category: (row.sourceCategories[index] ?? row.cat) + 2,
        itemId: row.id,
        references: row.qc.filter(src => src !== row.image && src !== row.catalogCover),
      });
    }
  }

  for (const item of recentSnapshot.products) {
    const detail = recentSnapshot.details[item.id];
    const itemId = detail?.buy.match(/\/weidian\/(\d+)\?/)?.[1];
    if (!itemId) continue;
    snapshotById.set(item.id, {
      id: item.id,
      title: item.title,
      image: verifiedCovers[item.id]?.image || item.image,
      price: Number(item.price.replace(/[^\d.]/g, '')),
      category: item.categoryId,
      itemId,
      references: detail.qcStatus === 'source-gallery' ? detail.qcPhotos : [],
    });
  }

  for (const [id,image] of Object.entries({"1889": "https://si.geilicdn.com/pcitem901900035971-43150000019424b1a71e0a23038e_1200_1200.jpg", "1072": "https://si.geilicdn.com/open1830593309-1234478995-6b40000001979fb53d270a23b491_1200_1200.jpg", "1005": "https://si.geilicdn.com/open1864165481-1234478995-5a3600000195c5b67e660aa0834c_1200_1200.jpg"})) {
    const product=snapshotById.get(id); if(product)product.image=image;
  }
  const snapshotProducts = [...snapshotById.values()].sort((a, b) => Number(b.id) - Number(a.id));
  const SNAPSHOT_PAGE_SIZE = 50;

  function catalogSnapshotProduct(id) {
    return snapshotById.get(id);
  }

  function catalogSnapshotPage({category = 0, page = 1, sort = '', query = ''} = {}) {
    const keyword = query.trim().toLowerCase();
    const matching = snapshotProducts.filter(item =>
      (category <= 1 || item.category === category) &&
      (!keyword || item.title.toLowerCase().includes(keyword) || item.id === keyword || item.itemId === keyword)
    );
    if (['price-low', 'price_asc', 'price-asc'].includes(sort)) {
      matching.sort((a, b) => a.price - b.price);
    } else if (['price-high', 'price_desc', 'price-desc'].includes(sort)) {
      matching.sort((a, b) => b.price - a.price);
    } else if (sort === 'name') {
      matching.sort((a, b) => a.title.localeCompare(b.title, 'en'));
    }
    const start = (page - 1) * SNAPSHOT_PAGE_SIZE;
    return {
      products: matching.slice(start, start + SNAPSHOT_PAGE_SIZE),
      totalItems: matching.length,
      totalPages: Math.ceil(matching.length / SNAPSHOT_PAGE_SIZE),
      partial: true,
    };
  }

  return {catalogSnapshotPage, catalogSnapshotProduct};
}
