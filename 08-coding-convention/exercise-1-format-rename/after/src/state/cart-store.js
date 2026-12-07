import { calculateCartTotals } from '../utils/array-helpers.js';

/**
 * Store giỏ hàng tối giản theo mô hình observer:
 * mọi thay đổi gọi `notifySubscribers` để UI tự render lại.
 */
function createCartStore() {
  let cartItems = [];
  const subscribers = new Set();

  const notifySubscribers = () => {
    const totals = calculateCartTotals(cartItems);
    subscribers.forEach((subscriber) => subscriber([...cartItems], totals));
  };

  const findItem = (productId) => cartItems.find((item) => item.id === productId);

  const removeItem = (productId) => {
    cartItems = cartItems.filter((item) => item.id !== productId);
    notifySubscribers();
  };

  return {
    getItems: () => [...cartItems],

    addItem(product) {
      const existingItem = findItem(product.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cartItems.push({ ...product, quantity: 1 });
      }
      notifySubscribers();
    },

    updateQuantity(productId, delta) {
      const item = findItem(productId);
      if (!item) return;

      item.quantity += delta;
      // Giảm về 0 nghĩa là người dùng muốn bỏ món này
      if (item.quantity <= 0) {
        removeItem(productId);
      } else {
        notifySubscribers();
      }
    },

    removeItem,

    clear() {
      cartItems = [];
      notifySubscribers();
    },

    /** Gọi ngay 1 lần với state hiện tại; trả về hàm huỷ đăng ký. */
    subscribe(subscriber) {
      subscribers.add(subscriber);
      subscriber([...cartItems], calculateCartTotals(cartItems));
      return () => subscribers.delete(subscriber);
    },
  };
}

export const cartStore = createCartStore();
