import { fetchCategories, fetchProducts } from './api/product-api.js';
import { ALL_CATEGORIES } from './constants.js';
import { cartStore } from './state/cart-store.js';
import { renderCartView, renderCategoryTabs, renderProductCards } from './ui/product-renderer.js';
import { filterProducts, SORT_OPTIONS, sortProducts } from './utils/array-helpers.js';

// ---- State của trang ----
const pageState = {
  allProducts: [],
  categories: [],
  activeCategory: ALL_CATEGORIES,
  searchQuery: '',
  sortBy: SORT_OPTIONS.priceAsc,
};

// ---- DOM refs (id kebab-case, biến camelCase + hậu tố theo loại phần tử) ----
const categoryTabsContainer = document.getElementById('category-tabs');
const productsGrid = document.getElementById('products-grid');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalsContainer = document.getElementById('cart-totals-container');
const searchInput = document.getElementById('search-input');
const sortSelect = document.getElementById('sort-select');
const clearCartButton = document.getElementById('clear-cart-button');
const loadingState = document.getElementById('loading-state');

function renderProducts() {
  const { allProducts, activeCategory, searchQuery, sortBy } = pageState;
  const visibleProducts = sortProducts(
    filterProducts(allProducts, activeCategory, searchQuery),
    sortBy,
  );

  renderProductCards(productsGrid, {
    products: visibleProducts,
    onAddToCart: (product) => cartStore.addItem(product),
  });
}

function renderTabs() {
  renderCategoryTabs(categoryTabsContainer, {
    categories: pageState.categories,
    activeCategory: pageState.activeCategory,
    onSelectCategory: handleSelectCategory,
  });
}

// Handler đặt tên `handle*`; luôn truyền lại khi re-render tab
// (bản cũ truyền `null` → click tab lần 2 bị TypeError)
function handleSelectCategory(category) {
  pageState.activeCategory = category;
  renderTabs();
  renderProducts();
}

function handleSearchInput(event) {
  pageState.searchQuery = event.target.value;
  renderProducts();
}

function handleSortChange(event) {
  pageState.sortBy = event.target.value;
  renderProducts();
}

function renderCart(items, totals) {
  renderCartView(
    { itemsContainer: cartItemsContainer, totalsContainer: cartTotalsContainer },
    {
      items,
      totals,
      onUpdateQuantity: (productId, delta) => cartStore.updateQuantity(productId, delta),
      onRemoveItem: (productId) => cartStore.removeItem(productId),
    },
  );
}

function showLoadError(error) {
  console.error('Lỗi khởi tạo ứng dụng:', error);
  // textContent thay cho innerHTML: message lỗi không bao giờ được chèn như HTML
  const errorMessage = document.createElement('p');
  errorMessage.className = 'error-message';
  errorMessage.textContent = `Không thể tải dữ liệu: ${error.message}`;
  loadingState.replaceChildren(errorMessage);
}

async function initApp() {
  loadingState.hidden = false;

  try {
    const [products, categories] = await Promise.all([fetchProducts(), fetchCategories()]);
    pageState.allProducts = products;
    pageState.categories = categories;
    loadingState.hidden = true;
  } catch (error) {
    showLoadError(error);
    return;
  }

  renderTabs();
  renderProducts();
  cartStore.subscribe(renderCart);

  searchInput.addEventListener('input', handleSearchInput);
  sortSelect.addEventListener('change', handleSortChange);
  clearCartButton.addEventListener('click', () => cartStore.clear());
}

document.addEventListener('DOMContentLoaded', initApp);
