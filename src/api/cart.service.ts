import apiClient from "./client";
import type { Cart } from "../types";

// posh-shop-backend: the logged-in user's own cart, found from the session.
// Every call returns the whole cart as it now is, with current prices.

interface ServerCartItem {
  product_id: string;
  seller_id: string;
  quantity: number;
  name: string;
  sku: string;
  image: string;
  price: number;
  line_total: number;
  available: boolean;
}

interface ServerCart {
  id: string;
  items: ServerCartItem[];
  item_count: number;
  total: number;
}

const toCart = (c: ServerCart): Cart => ({
  id: c.id,
  items: c.items.map((i) => ({
    product: {
      id: i.product_id,
      name: i.name,
      description: "",
      sku: i.sku,
      price: i.price,
      imageUrl: i.image,
    },
    quantity: i.quantity,
    available: i.available,
  })),
  itemCount: c.item_count,
  total: c.total,
});

const itemPath = (productId: string) =>
  `/api/v1/cart/items/${encodeURIComponent(productId)}`;

export const CartService = {
  getCart: async (): Promise<Cart> =>
    toCart((await apiClient.get<ServerCart>("/api/v1/cart")).data),

  addItem: async (productId: string, quantity = 1): Promise<Cart> =>
    toCart(
      (await apiClient.post<ServerCart>("/api/v1/cart/items", { product_id: productId, quantity })).data,
    ),

  // A quantity of 0 removes the product.
  setQuantity: async (productId: string, quantity: number): Promise<Cart> =>
    toCart((await apiClient.patch<ServerCart>(itemPath(productId), { quantity })).data),

  removeItem: async (productId: string): Promise<Cart> =>
    toCart((await apiClient.delete<ServerCart>(itemPath(productId))).data),

  clear: async (): Promise<Cart> =>
    toCart((await apiClient.delete<ServerCart>("/api/v1/cart")).data),
};
