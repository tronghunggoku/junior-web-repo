import { describe, expect, it } from 'vitest';

import { SORT_KEYS } from '../constants.js';
import {
  filterProductsByTitle,
  getTotalPages,
  isLowStock,
  paginate,
  sortProducts,
} from './product-list-utils.js';

const products = [
  { id: 1, title: 'Red Lipstick', price: 20, rating: 4.1 },
  { id: 2, title: 'Blue Shirt', price: 5, rating: 4.9 },
  { id: 3, title: 'Red Shoes', price: 50, rating: 3.2 },
];

describe('filterProductsByTitle', () => {
  it('lọc không phân biệt hoa thường và bỏ khoảng trắng thừa', () => {
    expect(filterProductsByTitle(products, '  RED ').map((product) => product.id)).toEqual([1, 3]);
  });

  it('query rỗng trả nguyên danh sách', () => {
    expect(filterProductsByTitle(products, '   ')).toBe(products);
  });
});

describe('sortProducts', () => {
  it.each([
    [SORT_KEYS.priceAsc, [2, 1, 3]],
    [SORT_KEYS.priceDesc, [3, 1, 2]],
    [SORT_KEYS.ratingDesc, [2, 1, 3]],
  ])('sort theo %s', (sortKey, expectedIds) => {
    expect(sortProducts(products, sortKey).map((product) => product.id)).toEqual(expectedIds);
  });

  it('không làm thay đổi mảng gốc', () => {
    const original = [...products];
    sortProducts(products, SORT_KEYS.priceDesc);
    expect(products).toEqual(original);
  });

  it('khoá sort lạ giữ nguyên thứ tự', () => {
    expect(sortProducts(products, 'unknown').map((product) => product.id)).toEqual([1, 2, 3]);
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 23 }, (_, index) => index + 1);

  it('cắt đúng trang và tính startIndex', () => {
    const result = paginate(items, 3, 10);
    expect(result.pageItems).toEqual([21, 22, 23]);
    expect(result.startIndex).toBe(20);
    expect(result.totalPages).toBe(3);
  });

  it('kẹp trang vượt khoảng về trang hợp lệ', () => {
    expect(paginate(items, 99, 10).currentPage).toBe(3);
    expect(paginate(items, 0, 10).currentPage).toBe(1);
  });

  it('danh sách rỗng vẫn có 1 trang', () => {
    expect(paginate([], 1, 10)).toMatchObject({ pageItems: [], currentPage: 1, totalPages: 1 });
    expect(getTotalPages(0, 10)).toBe(1);
  });
});

describe('isLowStock', () => {
  it('dưới ngưỡng 10 là sắp hết', () => {
    expect(isLowStock(9)).toBe(true);
    expect(isLowStock(10)).toBe(false);
  });
});
