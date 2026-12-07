import { formatCurrency } from '@/lib/format-currency.js';

import { isLowStock } from '../utils/product-list-utils.js';

export function ProductTableRow({ product, rowNumber }) {
  const lowStock = isLowStock(product.stock);

  return (
    <tr className={lowStock ? 'product-table__row--low-stock' : undefined}>
      <td>{rowNumber}</td>
      <td>{product.title}</td>
      <td>{product.category}</td>
      <td className="product-table__number">{formatCurrency(product.price)}</td>
      <td className="product-table__number">{product.rating}</td>
      <td className="product-table__number">
        {product.stock}
        {lowStock && <span className="badge badge--warning">sắp hết</span>}
      </td>
    </tr>
  );
}
