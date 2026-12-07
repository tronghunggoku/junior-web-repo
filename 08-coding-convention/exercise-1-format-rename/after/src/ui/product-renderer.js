import { formatCategoryLabel, formatCurrency } from '../utils/formatters.js';

/** Gắn 1 handler click cho mọi phần tử khớp selector trong container. */
function bindClick(container, selector, handleClick) {
  container.querySelectorAll(selector).forEach((element) => {
    element.addEventListener('click', () => handleClick(element.dataset));
  });
}

export function renderCategoryTabs(container, { categories, activeCategory, onSelectCategory }) {
  if (!container) return;

  container.innerHTML = categories
    .map(
      (category) => `
    <button class="tab-btn ${category === activeCategory ? 'active' : ''}" data-category="${category}">
      ${formatCategoryLabel(category)}
    </button>`,
    )
    .join('');

  bindClick(container, '.tab-btn', (dataset) => onSelectCategory(dataset.category));
}

export function renderProductCards(container, { products, onAddToCart }) {
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Không tìm thấy sản phẩm nào phù hợp.</p>
      </div>`;
    return;
  }

  container.innerHTML = products
    .map(
      (product) => `
    <div class="product-card" data-id="${product.id}">
      <div class="card-badge">${product.category.toUpperCase()}</div>
      <h3 class="card-title">${product.name}</h3>
      <div class="card-meta">
        <span class="rating">Rating: ${product.rating}</span>
        <span class="stock">Còn ${product.stock} cái</span>
      </div>
      <div class="card-footer">
        <span class="price">${formatCurrency(product.price)}</span>
        <button class="btn-add-cart" data-id="${product.id}">+ Thêm giỏ</button>
      </div>
    </div>`,
    )
    .join('');

  bindClick(container, '.btn-add-cart', (dataset) => {
    const selectedProduct = products.find((product) => product.id === Number(dataset.id));
    if (selectedProduct) onAddToCart(selectedProduct);
  });
}

function renderCartItem(item) {
  return `
    <div class="cart-item" data-id="${item.id}">
      <div class="item-info">
        <span class="item-name">${item.name}</span>
        <span class="item-price">${formatCurrency(item.price)}</span>
      </div>
      <div class="item-actions">
        <button class="btn-qty" data-action="decrease" data-id="${item.id}">-</button>
        <span class="qty-display">${item.quantity}</span>
        <button class="btn-qty" data-action="increase" data-id="${item.id}">+</button>
        <button class="btn-remove" data-id="${item.id}">Xóa</button>
      </div>
    </div>`;
}

function renderCartTotals({ totalItems, subtotal }) {
  return `
    <div class="totals-summary">
      <div class="summary-line">
        <span>Tổng số lượng:</span>
        <strong>${totalItems} món</strong>
      </div>
      <div class="summary-line highlight">
        <span>Tổng thành tiền:</span>
        <strong>${formatCurrency(subtotal)}</strong>
      </div>
    </div>`;
}

/**
 * 6 tham số rời được gom thành 2 object (nơi render + dữ liệu/handler)
 * → gọi hàm không phải nhớ thứ tự tham số.
 */
export function renderCartView(
  { itemsContainer, totalsContainer },
  { items, totals, onUpdateQuantity, onRemoveItem },
) {
  if (!itemsContainer || !totalsContainer) return;

  if (items.length === 0) {
    itemsContainer.innerHTML = `
      <div class="empty-cart">
        <p>Giỏ hàng đang trống</p>
      </div>`;
    totalsContainer.innerHTML = renderCartTotals({ totalItems: 0, subtotal: 0 });
    return;
  }

  itemsContainer.innerHTML = items.map(renderCartItem).join('');
  totalsContainer.innerHTML = renderCartTotals(totals);

  bindClick(itemsContainer, '.btn-qty', (dataset) => {
    const delta = dataset.action === 'increase' ? 1 : -1;
    onUpdateQuantity(Number(dataset.id), delta);
  });
  bindClick(itemsContainer, '.btn-remove', (dataset) => onRemoveItem(Number(dataset.id)));
}
