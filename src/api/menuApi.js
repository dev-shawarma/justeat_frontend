import api from "./axios";

export const menuApi = {
  getAll: async (params = {}) => {
    const response = await api.get("/menu-items/", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/menu-items/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/menu-items/", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/menu-items/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/menu-items/${id}`);
    return response.data;
  },
};
