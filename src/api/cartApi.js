import api from "./axios";

export const cartApi = {
  getCart: async () => {
    const response = await api.get("/cart/");
    return response.data;
  },

  addItem: async (menuItemId, quantity = 1) => {
    const response = await api.post("/cart/items", {
      menu_item_id: menuItemId,
      quantity,
    });
    return response.data;
  },

  updateItemQuantity: async (menuItemId, quantity) => {
    const response = await api.patch(`/cart/items/${menuItemId}`, { quantity });
    return response.data;
  },

  removeItem: async (menuItemId) => {
    const response = await api.delete(`/cart/items/${menuItemId}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete("/cart/");
    return response.data;
  },
};
