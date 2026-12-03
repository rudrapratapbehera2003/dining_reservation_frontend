import api from "./axiosInstance";

export const reservationsApi = {
  create: (data) => api.post("/api/reservations", data),
  getByUser: (userId) => api.get(`/api/reservations/user/${userId}`),
  updateStatus: (resId, status) =>
    api.patch(`/api/reservations/${resId}/status`, { status }),
  getAllAdmin: () => api.get("/api/reservations/admin/all"),
};
