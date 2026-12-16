import apiClient from "./client";
import type { User, ShippingDetail } from "../types";

export const UserService = {
  /**
   * GET /user?email=...
   * user-service returns the user by email.
   */
  getUserByEmail: async (email: string): Promise<User> => {
    const response = await apiClient.get("/user", { params: { email } });
    return response.data;
  },

  /**
   * GET /user/me
   * The logged-in user, identified by the session cookie. With
   * skipAuthRedirect, an ended session rejects instead of going to /login.
   */
  getCurrentUser: async (options?: { skipAuthRedirect?: boolean }): Promise<User> => {
    const response = await apiClient.get("/user/me", options);
    return response.data;
  },

  // The server takes the user from the session, so no user id is sent.
  getShippingDetails: async (): Promise<ShippingDetail[]> => {
    const response = await apiClient.get("/user/shipping-details");
    return response.data || [];
  },

  addShippingDetail: async (detail: ShippingDetail): Promise<unknown> => {
    const response = await apiClient.post("/user/shipping-details", detail);
    return response.data;
  },
};
