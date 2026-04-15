import api from "./axios";

export const preferenceApi = {
  getAll: async () => {
    const response = await api.get("/preferences/");
    return response.data;
  },

  add: async (data) => {
    const response = await api.post("/preferences/", data);
    return response.data;
  },

  getRecommendations: async () => {
    const response = await api.get("/preferences/recommendations");
    return response.data;
  },
};
