import { ProductTableRow } from './product-table-row.jsx';

const COLUMNS = ['#', 'Tên', 'Danh mục', 'Giá', 'Đánh giá', 'Kho'];

/** Component trình bày thuần: chỉ nhận dữ liệu đã lọc/sort/phân trang qua props. */
export function ProductTable({ products, startIndex }) {
  return (
    <table className="product-table">
      <thead>
        <tr>
          {COLUMNS.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {products.map((product, index) => (
          <ProductTableRow key={product.id} product={product} rowNumber={startIndex + index + 1} />
        ))}
      </tbody>
    </table>
  );
}
