import apiClient from "./client";
import type { PaymentInstrument } from "../types";

export const PaymentService = {
  // The server takes the buyer from the session, so no user id is sent.
  createOrder: async (checkoutId: string, cartId: string, paymentMethod: string, splitCount: number): Promise<unknown> => {
    const params = new URLSearchParams();
    params.append('checkout_id', checkoutId);
    params.append('cart_id', cartId);
    params.append('payment_method', paymentMethod);
    params.append('split_count', splitCount.toString());

    const response = await apiClient.post("/order", params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
    return response.data;
  },

  // The server reads the amount from the checkout and the payer from the
  // session, so neither is sent.
  processPayment: async (
    checkoutId: string
  ): Promise<{ message: string; status: string; client_secret?: string; payment_id?: string }> => {
    const response = await apiClient.post("/api/v1/payment/process", {
      checkout_id: checkoutId,
      payment_method: "full",
      currency: "usd",
      payment_gateway: "airwallex",
      return_url: window.location.origin + "/checkout"
    });
    return response.data;
  },

  confirmPayment: async (checkoutId: string, paymentIntentId: string): Promise<unknown> => {
    const response = await apiClient.post(`/api/v1/payment/confirm?checkout_id=${checkoutId}&payment_intent_id=${paymentIntentId}`);
    return response.data;
  },

  getPaymentInstrument: async (): Promise<PaymentInstrument | null> => {
    const response = await apiClient.get("/api/v1/payment/instrument");
    return response.data;
  },

  addPaymentCard: async (gateway: string, returnUrl: string): Promise<{ payment_id: string; client_secret: string; status: string; message: string }> => {
    const url = `/api/v1/payment/card/add?gateway=${gateway}&return_url=${encodeURIComponent(returnUrl)}`;
    const response = await apiClient.post(url);
    return response.data;
  }
};
