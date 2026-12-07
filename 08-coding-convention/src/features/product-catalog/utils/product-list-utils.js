import { LOW_STOCK_THRESHOLD, SORT_KEYS } from '../constants.js';

const COMPARATOR_BY_SORT_KEY = {
  [SORT_KEYS.priceAsc]: (a, b) => a.price - b.price,
  [SORT_KEYS.priceDesc]: (a, b) => b.price - a.price,
  [SORT_KEYS.ratingDesc]: (a, b) => b.rating - a.rating,
};

export function filterProductsByTitle(products, searchQuery) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  if (!normalizedQuery) return products;
  return products.filter((product) => product.title.toLowerCase().includes(normalizedQuery));
}

/** Luôn trả mảng mới — không sort tại chỗ trên state của React. */
export function sortProducts(products, sortKey) {
  const comparator = COMPARATOR_BY_SORT_KEY[sortKey];
  return comparator ? [...products].sort(comparator) : [...products];
}

export function getTotalPages(itemCount, pageSize) {
  return Math.max(1, Math.ceil(itemCount / pageSize));
}

/** Trang ngoài khoảng hợp lệ được kẹp về [1, totalPages]. */
export function paginate(items, page, pageSize) {
  const totalPages = getTotalPages(items.length, pageSize);
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (safePage - 1) * pageSize;

  return {
    pageItems: items.slice(startIndex, startIndex + pageSize),
    currentPage: safePage,
    totalPages,
    startIndex,
  };
}

export function isLowStock(stock) {
  return stock < LOW_STOCK_THRESHOLD;
}
