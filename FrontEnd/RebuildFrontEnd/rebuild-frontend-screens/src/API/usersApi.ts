import api from "./axiosInstance";
import type { Role } from "../types";

export const usersApi = {
  all: () => api.get("/User"),

  one: (id: number) => api.get(`/User/${id}`),

  update: (id: number, data: any) => api.put(`/User/${id}`, data),

  ban: (targetUserId: number, reason = "Banned by admin") =>
    api.patch("/User/ban", {
      targetUserId,
      reason,
    }),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post("/User/change-password", data),

  role: (targetUserId: number, newRole: Role) =>
    api.patch("/User/update-role", {
      targetUserId,
      newRole,
    }),
};
