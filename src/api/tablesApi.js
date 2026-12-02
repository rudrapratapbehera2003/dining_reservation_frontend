import api from './axiosInstance'

export const tablesApi = {
  getTables: () => api.get('/api/tables'),
  createTable: (data) => api.post('/api/tables', data),
  updateStatus: (id, data) => api.patch(`/api/tables/${id}/status`, data),
}
