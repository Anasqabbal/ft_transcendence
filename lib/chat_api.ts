import axios from "axios";

export const chat_api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_URL}/chat-api`,
  withCredentials: true,
});

const PUBLIC_ROUTES = ["/user-m", "/"];

chat_api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !PUBLIC_ROUTES.some(r => window.location.pathname === r || window.location.pathname.startsWith(r + "/"))
    ) {
      window.location.href = "/user-m";
    }
    return Promise.reject(error);
  }
);