import axios from "axios";

export const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_URL}/api`,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;

  const token = document.cookie.split("; ").find(row => row.startsWith("token="))?.split("=")[1];

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown | null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve()));
  failedQueue = [];
};

const NO_REFRESH_ROUTES = ["/refresh", "/login", "/register"];

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    const shouldSkip = NO_REFRESH_ROUTES.some((route) =>
      originalRequest.url?.includes(route)
    );
    if (shouldSkip) {
      return Promise.reject(error);
    }

    if (typeof window !== "undefined" && window.location.pathname.includes("/user-m")) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => api(originalRequest));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      await api.post("/refresh");
      processQueue(null);
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);
      const PUBLIC_ROUTES = ["/user-m", "/"];
      if (typeof window !== "undefined" && !PUBLIC_ROUTES.some(r => window.location.pathname === r || window.location.pathname.startsWith(r + "/"))) {
        window.location.href = "/user-m";
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
