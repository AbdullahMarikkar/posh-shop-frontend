import apiClient from "./client";

export interface LoginRequest {
  email: string;
  username: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  username: string;
  email: string;
  password: string;
  mobile: string;
  country: string;
  address: string;
}

export interface LoginResponse {
  message: string;
  Authenticated: string;
}

// Tokens never reach this code: the server keeps them in HttpOnly cookies,
// which the browser sends with every request.
export const AuthService = {
  /**
   * POST /user/login
   * The server sets the session cookies.
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post("/user/login", credentials);
    return response.data;
  },

  /**
   * POST /user/create
   * Creates a new user account.
   */
  signup: async (userData: SignupRequest): Promise<void> => {
    await apiClient.post("/user/create", userData);
  },

  /**
   * POST /user/logout
   * Ends the session and clears the cookies. Page scripts cannot clear
   * HttpOnly cookies themselves.
   */
  logout: async (): Promise<void> => {
    await apiClient.post("/user/logout");
  },
};
