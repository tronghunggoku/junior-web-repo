import { ALL_CATEGORIES } from '../constants.js';

export const SORT_OPTIONS = {
  priceAsc: 'price-asc',
  priceDesc: 'price-desc',
  ratingDesc: 'rating-desc',
};

const SORT_COMPARATORS = {
  [SORT_OPTIONS.priceAsc]: (a, b) => a.price - b.price,
  [SORT_OPTIONS.priceDesc]: (a, b) => b.price - a.price,
  [SORT_OPTIONS.ratingDesc]: (a, b) => b.rating - a.rating,
};

export function filterProducts(products, category = ALL_CATEGORIES, searchQuery = '') {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    const isInCategory = category === ALL_CATEGORIES || product.category === category;
    return isInCategory && product.name.toLowerCase().includes(normalizedQuery);
  });
}

/** Trả về mảng mới, không làm thay đổi mảng gốc. Khoá sort lạ → giữ nguyên thứ tự. */
export function sortProducts(products, sortBy = SORT_OPTIONS.priceAsc) {
  const comparator = SORT_COMPARATORS[sortBy];
  return comparator ? [...products].sort(comparator) : [...products];
}

export function calculateCartTotals(cartItems) {
  return cartItems.reduce(
    (totals, item) => ({
      subtotal: totals.subtotal + item.price * item.quantity,
      totalItems: totals.totalItems + item.quantity,
    }),
    { subtotal: 0, totalItems: 0 },
  );
}
