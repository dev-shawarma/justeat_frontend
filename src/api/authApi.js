import api from "./axios";

export const authApi = {
  login: async (email, password) => {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    const response = await api.post("/auth/login", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response.data;
  },

  resetPassword: async (email, newPassword) => {
    const response = await api.post("/auth/reset-password", {
      email,
      new_password: newPassword,
    });
    return response.data;
  },
};
