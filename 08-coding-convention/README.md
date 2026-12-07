# DEV-FE-014 · Coding Convention

> Prettier lo **format**, ESLint lo **bắt lỗi + ép quy ước**, cấu trúc thư mục theo **feature**, import theo thứ tự **thư viện → nội bộ (`@/`) → tương đối**.

Stack: Vite 8 · React 19 · ESLint 9 (flat config) · Prettier 3 · Vitest.

```bash
npm install
npm run dev           # http://localhost:5173 – trang chính (bài 2) + link sang bài 1
npm run lint          # ESLint cho code "after", --max-warnings 0
npm run lint:before   # ESLint chạy trên code "before" để thấy số cảnh báo ban đầu
npm run format:check  # Prettier kiểm tra format
npm test              # Vitest (11 test cho hàm lọc/sort/phân trang)
npm run check         # format:check + lint + test + build
```

---

## 1. Bộ công cụ convention

| File                                       | Vai trò                                                                                                     |
| :----------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| `.prettierrc.json`                         | `singleQuote`, `semi`, `trailingComma: all`, `printWidth: 100`, `endOfLine: lf`                             |
| `eslint.config.js`                         | Rule bắt lỗi + quy ước (bảng dưới). `eslint-config-prettier` đặt **cuối** để tắt rule format trùng Prettier |
| `.editorconfig`                            | Thống nhất UTF-8, LF, indent 2 space cho mọi editor                                                         |
| `.vscode/settings.json`                    | **Format on save** (Prettier) + **ESLint fix all on save** (tự sắp import)                                  |
| `.vscode/extensions.json`                  | Gợi ý cài Prettier, ESLint, EditorConfig                                                                    |
| `vite.config.js` + `jsconfig.json`         | Alias `@/` → `src/` (hết `../../../`), editor vẫn nhảy được tới định nghĩa                                  |
| `.prettierignore` / `ignores` trong ESLint | Bỏ qua thư mục `before/` – giữ nguyên làm bằng chứng so sánh                                                |

### Rule ESLint chính

| Nhóm          | Rule                                                                             | Mục đích                                                   |
| :------------ | :------------------------------------------------------------------------------- | :--------------------------------------------------------- |
| Thứ tự import | `simple-import-sort/imports` (có `--fix`)                                        | `node:` → thư viện (react đầu) → `@/` → `../` → `./` → CSS |
| Tên file      | `check-file/filename-naming-convention`, `folder-naming-convention`              | File & thư mục trong `src/` phải **kebab-case**            |
| Tên biến      | `camelcase`, `id-length` (min 2, trừ `_`, `a`, `b` cho comparator)               | Cấm `e`, `x`, `d`, `p`… khó đọc                            |
| Clean code    | `eqeqeq`, `prefer-const`, `no-nested-ternary`, `max-params: 4`, `no-unused-vars` | So sánh chặt, không lồng ternary, hàm > 4 tham số → object |
| Debug         | `no-console` (cho phép `warn`/`error`)                                           | Không để `console.log` lọt lên production                  |
| React         | `react-hooks/*`, `react/no-array-index-key`                                      | Đúng luật hook, `key` ổn định                              |

### Thứ tự import (ví dụ thật – `product-catalog.jsx`)

```js
import { useMemo, useState } from 'react'; // 1. thư viện

import { Pagination } from '@/components/ui/pagination.jsx'; // 2. nội bộ qua alias
import { SearchInput } from '@/components/ui/search-input.jsx';

import { PAGE_SIZE, SORT_KEYS, SORT_OPTIONS } from '../constants.js'; // 3. tương đối: ../ trước ./
import { useProducts } from '../hooks/use-products.js';
import { ProductTable } from './product-table.jsx';
```

Không cần nhớ: lưu file → ESLint `--fix` tự sắp, Prettier tự format.

### Quy ước đặt tên

| Đối tượng            | Quy ước                    | Ví dụ                                                |
| :------------------- | :------------------------- | :--------------------------------------------------- |
| File / thư mục       | kebab-case                 | `product-list-utils.js`, `product-catalog/`          |
| Component            | PascalCase (named export)  | `ProductCatalog`, `StatusMessage`                    |
| Hook                 | `use` + camelCase          | `useProducts`                                        |
| Biến / hàm           | camelCase, động từ cho hàm | `visibleProducts`, `filterProductsByTitle`           |
| Boolean              | `is` / `has` / `should`    | `isLoading`, `isLowStock`                            |
| Event handler / prop | `handle*` / `on*`          | `handleSortChange` truyền vào `onChange`             |
| Hằng số module       | UPPER_SNAKE_CASE           | `PAGE_SIZE`, `LOW_STOCK_THRESHOLD`                   |
| HTML id / CSS class  | kebab-case / BEM           | `clear-cart-button`, `product-table__row--low-stock` |

### Cấu trúc thư mục (nhóm theo feature)

```
src/
├── app.jsx, main.jsx
├── components/ui/          # UI tái sử dụng, không biết gì về nghiệp vụ
│   ├── button.jsx  pagination.jsx  search-input.jsx  select-field.jsx  status-message.jsx
├── features/product-catalog/
│   ├── components/         # product-catalog (container), product-table, product-table-row
│   ├── hooks/use-products.js
│   ├── utils/product-list-utils.js (+ .test.js nằm cạnh)
│   ├── constants.js
│   └── index.js            # public API của feature – bên ngoài chỉ import từ đây
├── lib/                    # api-client.js, format-currency.js – helper dùng toàn app
├── styles/global.css
└── before/                 # code bài 2 trước refactor (không lint)
```

---

## 2. Bài 1 – Format & đặt tên lại file cũ

Nguồn: app ES Modules ở `04-JavaScript Core/02-async-eventloop-modules/modular-refactor/after` (copy sang [`exercise-1-format-rename/before`](./exercise-1-format-rename/before), bản gốc ở 04 giữ nguyên). Kết quả ở [`exercise-1-format-rename/after`](./exercise-1-format-rename/after).

| Chỉ số                   | Before                               | After |
| :----------------------- | :----------------------------------- | :---- |
| Cảnh báo ESLint          | **14**                               | **0** |
| File sai format Prettier | 4/6                                  | 0     |
| Tên file sai kebab-case  | 4 (`productApi.js`, `cartStore.js`…) | 0     |
| Import sai thứ tự        | 2 file                               | 0     |

Thay đổi chính:

- **Đổi tên file**: `productApi.js → product-api.js`, `cartStore.js → cart-store.js`, `productRenderer.js → product-renderer.js`, `arrayHelpers.js → array-helpers.js`; id HTML `searchInput → search-input`, `btnClearCart → clear-cart-button`…
- **Import**: sắp theo alphabet đường dẫn, tên import trong `{}` cũng được sắp (`fetchCategories, fetchProducts`).
- **Tên biến**: `e → event`, `p/i/prod/cat → product/item/category`, `listeners → subscribers`, `notify → notifySubscribers`, `calculateTotals → calculateCartTotals`, `formatCategory → formatCategoryLabel`, DOM ref bỏ hậu tố `El` lặp lại (`btnClearCartEl → clearCartButton`).
- **Magic value → hằng số**: `'all' → ALL_CATEGORIES` (`constants.js`), `300 → MOCK_LATENCY_MS`, chuỗi sort → `SORT_OPTIONS`; `switch` sort → bảng `SORT_COMPARATORS`.
- **`max-params`**: `renderCartView` 6 tham số rời → 2 object `{ itemsContainer, totalsContainer }, { items, totals, onUpdateQuantity, onRemoveItem }`.
- **Gom state rời** (4 biến `let`) vào 1 object `pageState`; handler tách thành hàm có tên `handleSelectCategory`, `handleSearchInput`, `handleSortChange`.
- Bỏ `console.log`, thay `innerHTML` chứa `error.message` bằng `textContent` (không chèn chuỗi lỗi như HTML), inline style → class `.error-message`.
- **Bug lộ ra khi đặt tên/đọc lại**: bản cũ re-render tab với `onSelectCategory = null` → click tab **lần thứ 2** ném `TypeError: onSelectCategory is not a function` (đã tái hiện trên trình duyệt). Bản after luôn truyền lại `handleSelectCategory`.

---

## 3. Bài 2 – Refactor component theo convention

Component gốc [`src/before/ProductTable.jsx`](./src/before/ProductTable.jsx) **được viết cho bài tập này** theo kiểu "legacy" thường gặp (1 file làm tất cả). Bản refactor: [`src/features/product-catalog`](./src/features/product-catalog). Trên trang chính có nút chuyển Before/After để so sánh trực tiếp (cùng API `dummyjson.com/products`).

| Chỉ số                             | Before                             | After                                                        |
| :--------------------------------- | :--------------------------------- | :----------------------------------------------------------- |
| ESLint                             | **8 lỗi + 21 cảnh báo**            | **0**                                                        |
| Số file                            | 1 component 57 dòng làm mọi việc   | 3 component feature + 5 UI + hook + utils                    |
| Test                               | 0                                  | 11 (Vitest, hàm thuần)                                       |
| Request khi mount (StrictMode dev) | 2 response xử lý + 2 `console.log` | request lần mount thử bị `abort` → chỉ 1 response được xử lý |

### Naming

`d, l, err, q, s, p` → `products, isLoading, errorMessage, searchQuery, sortKey, requestedPage`; `x, i` → `product, index`; magic `"1" | "2" | "3"` → `SORT_KEYS.priceAsc…`; `10` lặp 4 lần → `PAGE_SIZE`, `LOW_STOCK_THRESHOLD`; class `pt`, `pt-pg` → BEM `product-catalog__toolbar`, `pagination__status`.

### Clean code

- `==`/`!=` → `===`; `indexOf(...) != -1` → `includes`; `let` → `const`.
- Ternary lồng 3 tầng trong JSX → hàm `renderContent()` với early return.
- `key={i}` → `key={product.id}`; inline style → class `product-table__row--low-stock` + badge.
- Fetch kiểm tra `response.ok` (bản cũ coi 404/500 là thành công), `AbortController` huỷ khi unmount.
- Đổi sort cũng reset về trang 1; trang được kẹp trong `[1, totalPages]`; danh sách rỗng ẩn phân trang thay vì hiện `1/0`.
- Xoá code chết đã comment, xoá `import React` thừa (JSX runtime mới).

### Tách reusable

| Lớp                   | File                                                                            | Tái sử dụng vì                                             |
| :-------------------- | :------------------------------------------------------------------------------ | :--------------------------------------------------------- |
| UI chung              | `components/ui/*` – Button, SearchInput, SelectField, Pagination, StatusMessage | Không phụ thuộc "sản phẩm"; có label/`useId`, ARIA         |
| Hạ tầng               | `lib/api-client.js` (`fetchJson`), `lib/format-currency.js`                     | Mọi feature gọi API / hiển thị tiền                        |
| Logic thuần           | `features/product-catalog/utils/product-list-utils.js`                          | Test được không cần React/DOM                              |
| Data                  | `hooks/use-products.js`                                                         | Tách fetch khỏi UI, đổi sang TanStack Query chỉ sửa 1 file |
| Trình bày / container | `ProductTable`, `ProductTableRow` chỉ nhận props; `ProductCatalog` giữ state    | Dễ đọc, dễ thay layout                                     |

### Comment đúng chỗ

| ❌ Bỏ (nói lại code)                | ✅ Giữ / thêm (giải thích **tại sao**)                                                                       |
| :---------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| `// useEffect`, `// set data`       | `api-client.js`: fetch gốc **không** reject khi 404/500 → phải tự ném lỗi                                    |
| `// tính toán data`                 | `use-products.js`: vì sao cần `AbortController` (unmount, StrictMode)                                        |
| Code cũ bị comment (`// const old`) | `constants.js`: ý nghĩa ngưỡng `LOW_STOCK_THRESHOLD`; `product-catalog.jsx`: vì sao reset trang khi đổi sort |
|                                     | JSDoc ngắn cho hàm public có hành vi không hiển nhiên (`sortProducts` trả mảng mới, `paginate` kẹp trang)    |

Nguyên tắc: tên tốt thay cho comment "cái gì"; comment chỉ dành cho "tại sao", ràng buộc ẩn, hoặc cảnh báo.

---

## 4. Kiểm tra đã chạy

- `npm run format:check` ✅ · `npm run lint` ✅ 0 cảnh báo · `npm test` ✅ 11/11 · `npm run build` ✅ (3 trang: bài 2, bài 1 before/after).
- Trình duyệt: bài 2 after – sort theo đánh giá, sang trang 2, tìm "zzz" → thông báo rỗng, tìm "red" → tự về trang 1, hàng sắp hết có badge; before vẫn chạy (log 2 lần do StrictMode). Bài 1 – before ném `TypeError` ở lần click tab thứ 2, after không lỗi; thêm/giảm số lượng giỏ hàng, sort giá giảm dần đúng.
