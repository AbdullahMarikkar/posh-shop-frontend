import axios, { type AxiosError } from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Set on the retry after a refresh, so a request is retried only once. */
    _retry?: boolean;
    /** On a failed refresh, reject without sending the browser to /login. */
    skipAuthRedirect?: boolean;
  }
}

// The axios instance — all API calls go through here
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
  // The session is in HttpOnly cookies; this makes the browser send them.
  withCredentials: true,
});

// These calls create or end the session, so a 401 from them must not
// trigger another refresh.
const SESSION_URLS = ["/user/login", "/user/refresh", "/user/logout"];

// One refresh at a time: requests that fail while it runs wait for it.
let refreshing: Promise<void> | null = null;

const refreshSession = (): Promise<void> => {
  if (!refreshing) {
    refreshing = apiClient
      .post("/user/refresh")
      .then(() => undefined)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

// ─── Response interceptor: on 401, renew the session cookie and retry once ───
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;
    const isSessionCall = SESSION_URLS.some((u) =>
      originalRequest?.url?.startsWith(u),
    );

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isSessionCall
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      await refreshSession();
      return apiClient(originalRequest);
    } catch {
      // The session has ended. Dynamic import avoids a circular dependency.
      const { useAuthStore } = await import("../store/useAuthStore");
      useAuthStore.getState().logout();
      if (
        !originalRequest.skipAuthRedirect &&
        window.location.pathname !== "/login"
      ) {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  },
);

/** The server's error message, or a fallback for network errors. */
export const getErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    const message = (err.response?.data as { message?: string } | undefined)
      ?.message;
    if (message) return message;
  }
  return err instanceof Error ? err.message : fallback;
};

export default apiClient;
