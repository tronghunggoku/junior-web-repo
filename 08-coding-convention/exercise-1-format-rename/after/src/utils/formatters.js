import { ALL_CATEGORIES } from '../constants.js';

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatCurrency(amount) {
  return currencyFormatter.format(amount);
}

export function formatCategoryLabel(category) {
  if (category === ALL_CATEGORIES) return 'Tất cả sản phẩm';
  return category.charAt(0).toUpperCase() + category.slice(1);
}
