import api from "./axiosInstance";

export const supportApi = {
  tickets: () => api.get("/SupportTicket/my-tickets"),

  ticket: (id: number) => api.get(`/SupportTicket/${id}`),

  createTicket: (data: any) => api.post("/SupportTicket", data),

  updateTicket: (id: number, data: any) =>
    api.put(`/SupportTicket/${id}`, data),

  updateStatus: (id: number, status: string) =>
    api.put(`/SupportTicket/${id}`, { status }),

  messages: (ticketId: number) => api.get(`/SupportMessage/ticket/${ticketId}`),

  send: (ticketId: number, message: string) =>
    api.post("/SupportMessage", {
      ticketId,
      message,
    }),
};
