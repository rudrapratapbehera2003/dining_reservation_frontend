import api from "./axiosInstance";

export const ordersApi = {
  create: (data) => api.post("/api/orders", data),
  getByReservation: (reservationId) =>
    api.get(`/api/orders/reservation/${reservationId}`),
  updateStatus: (orderId, status) =>
    api.patch(`/api/orders/${orderId}/status`, { status }),
};
