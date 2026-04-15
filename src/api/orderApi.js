import api from "./axios";

export const orderApi = {
  placeOrder: async () => {
    const response = await api.post("/orders/");
    return response.data;
  },

  getHistory: async (keyword = "") => {
    const params = keyword ? { keyword } : {};
    const response = await api.get("/orders/history", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  getRestaurantOrders: async (restaurantId) => {
    const response = await api.get(`/orders/restaurant/${restaurantId}`);
    return response.data;
  },

  updateStatus: async (orderId, status) => {
    const response = await api.put(`/orders/${orderId}/status`, { status });
    return response.data;
  },
};
