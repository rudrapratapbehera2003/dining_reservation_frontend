import api from './axiosInstance'

export const menuApi = {
  getItems: (category) =>
    api.get('/api/menu', { params: category ? { category } : {} }),
  createItem: (data) => api.post('/api/menu', data),
  updateItem: (id, data) => api.put(`/api/menu/${id}`, data),
  deleteItem: (id) => api.delete(`/api/menu/${id}`),
}
