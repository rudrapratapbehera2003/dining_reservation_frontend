import api from "./axiosInstance";

const getAll = (params = {}) => api.get("/api/menu", { params });

export const menuApi = {
  getAll,
  getItems: (category) => getAll(category ? { category } : {}),
  createItem: (data) => api.post("/api/menu", data),
  updateItem: (id, data) => api.put(`/api/menu/${id}`, data),
  deleteItem: (id) => api.delete(`/api/menu/${id}`),
};
