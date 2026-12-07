import { useMemo, useState } from 'react';

import { Pagination } from '@/components/ui/pagination.jsx';
import { SearchInput } from '@/components/ui/search-input.jsx';
import { SelectField } from '@/components/ui/select-field.jsx';
import { StatusMessage } from '@/components/ui/status-message.jsx';

import { PAGE_SIZE, SORT_KEYS, SORT_OPTIONS } from '../constants.js';
import { useProducts } from '../hooks/use-products.js';
import { filterProductsByTitle, paginate, sortProducts } from '../utils/product-list-utils.js';
import { ProductTable } from './product-table.jsx';

/** Container: giữ state UI (tìm kiếm, sort, trang) và ghép các mảnh trình bày. */
export function ProductCatalog({ title }) {
  const { products, isLoading, errorMessage } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState(SORT_KEYS.priceAsc);
  const [requestedPage, setRequestedPage] = useState(1);

  const visibleProducts = useMemo(
    () => sortProducts(filterProductsByTitle(products, searchQuery), sortKey),
    [products, searchQuery, sortKey],
  );
  const { pageItems, currentPage, totalPages, startIndex } = paginate(
    visibleProducts,
    requestedPage,
    PAGE_SIZE,
  );

  // Đổi tiêu chí lọc/sort → về trang 1 (bản cũ quên reset khi đổi sort)
  const handleSearchChange = (nextQuery) => {
    setSearchQuery(nextQuery);
    setRequestedPage(1);
  };
  const handleSortChange = (nextSortKey) => {
    setSortKey(nextSortKey);
    setRequestedPage(1);
  };

  const renderContent = () => {
    if (isLoading) return <StatusMessage>Đang tải sản phẩm…</StatusMessage>;
    if (errorMessage) return <StatusMessage tone="error">{errorMessage}</StatusMessage>;
    if (pageItems.length === 0) {
      return <StatusMessage>Không có sản phẩm khớp “{searchQuery}”.</StatusMessage>;
    }
    return <ProductTable products={pageItems} startIndex={startIndex} />;
  };

  return (
    <section className="product-catalog">
      <h2>{title}</h2>
      <div className="product-catalog__toolbar">
        <SearchInput
          label="Tìm theo tên"
          value={searchQuery}
          placeholder="VD: lipstick"
          onChange={handleSearchChange}
        />
        <SelectField
          label="Sắp xếp"
          value={sortKey}
          options={SORT_OPTIONS}
          onChange={handleSortChange}
        />
      </div>
      {renderContent()}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setRequestedPage}
      />
    </section>
  );
}
