import api from "./axiosInstance";

export const authApi = {
  sendRegistrationCode: (data) => api.post("/api/auth/register/send-code", data),
  verifyRegistrationCode: (data) => api.post("/api/auth/register/verify-code", data),
  register: (data) => api.post("/api/auth/register", data),
  login: (data) => api.post("/api/auth/login", data),
  me: () => api.get("/api/auth/me"),
  logout: () => api.post("/api/auth/logout"),
};
