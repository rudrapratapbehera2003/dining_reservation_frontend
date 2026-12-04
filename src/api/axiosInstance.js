import axios from "axios";

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, ""),
  withCredentials: true, // Important: send session cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// Optional: response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // You can add global 401 handling here later
    return Promise.reject(error);
  },
);

export default api;
