import api from "./axiosInstance";

export const tablesApi = {
  getAll: () => api.get("/api/tables"),
  getTables: () => api.get("/api/tables"),
  createTable: (data) => api.post("/api/tables", data),
  updateStatus: (id, status) =>
    api.patch(`/api/tables/${id}/status`, { status }),
};
