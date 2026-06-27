import api from "./axiosInstance";

export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post("/Auth/login", data),

  register: (data: any) => api.post("/Auth/register", data),

  refreshToken: (refreshToken: string) =>
    api.post("/Auth/refresh-token", {
      refreshToken,
    }),
};
