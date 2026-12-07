export const PAGE_SIZE = 10;

// Dưới ngưỡng này coi là "sắp hết hàng" → tô nổi bật
export const LOW_STOCK_THRESHOLD = 10;

export const PRODUCTS_ENDPOINT = '/products?limit=100&select=title,price,rating,stock,category';

// Thay cho magic string "1" | "2" | "3" của bản cũ
export const SORT_KEYS = {
  priceAsc: 'price-asc',
  priceDesc: 'price-desc',
  ratingDesc: 'rating-desc',
};

export const SORT_OPTIONS = [
  { value: SORT_KEYS.priceAsc, label: 'Giá tăng dần' },
  { value: SORT_KEYS.priceDesc, label: 'Giá giảm dần' },
  { value: SORT_KEYS.ratingDesc, label: 'Đánh giá cao nhất' },
];
