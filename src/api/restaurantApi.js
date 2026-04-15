import api from "./axios";

export const restaurantApi = {
  getAll: async (params = {}) => {
    const response = await api.get("/restaurants/", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/restaurants/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/restaurants/", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/restaurants/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/restaurants/${id}`);
    return response.data;
  },
};
