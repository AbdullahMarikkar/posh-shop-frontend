import { create } from "zustand";
import type { Cart, CartItem, Product } from "../types";
import { CartService } from "../api/cart.service";
import { getErrorMessage } from "../api/client";

// The cart lives on the server (posh-shop-backend /api/v1/cart), so it is the
// same on every device and checkout uses exactly what the buyer saw. This
// store only mirrors the last cart the server returned.

// Older versions kept the cart in localStorage under this key.
localStorage.removeItem("cart-storage");

interface CartState {
  cartId: string | null;
  items: CartItem[];
  total: number;
  isLoading: boolean;
  error: string | null;

  fetchCart: () => Promise<void>;
  // Each change returns true when the server accepted it. On failure the
  // message is in `error`.
  addItem: (product: Product, quantity?: number) => Promise<boolean>;
  removeItem: (productId: string) => Promise<boolean>;
  updateQuantity: (productId: string, quantity: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  clearError: () => void;
  // Forget the cart locally, on logout.
  reset: () => void;
  getCartTotal: () => number;
}

const empty = { cartId: null, items: [], total: 0, isLoading: false, error: null };

export const useCartStore = create<CartState>()((set, get) => {
  const apply = (cart: Cart) =>
    set({ cartId: cart.id, items: cart.items, total: cart.total, isLoading: false, error: null });

  const run = async (call: () => Promise<Cart>): Promise<boolean> => {
    set({ isLoading: true });
    try {
      apply(await call());
      return true;
    } catch (err) {
      set({ isLoading: false, error: getErrorMessage(err, "Could not update your cart") });
      return false;
    }
  };

  return {
    ...empty,

    fetchCart: async () => {
      await run(() => CartService.getCart());
    },
    addItem: (product, quantity = 1) => run(() => CartService.addItem(product.id, quantity)),
    removeItem: (productId) => run(() => CartService.removeItem(productId)),
    updateQuantity: (productId, quantity) =>
      run(() => CartService.setQuantity(productId, Math.max(1, quantity))),
    clearCart: () => run(() => CartService.clear()),
    clearError: () => set({ error: null }),
    reset: () => set(empty),
    // Items that are no longer available are not charged; the server leaves
    // them out of its total too.
    getCartTotal: () => get().total,
  };
});
