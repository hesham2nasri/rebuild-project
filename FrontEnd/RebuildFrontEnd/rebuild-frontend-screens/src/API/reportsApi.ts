import api from "./axiosInstance";

export const lookupApi = {
  cities: () => api.get("/City"),
  categories: () => api.get("/Category"),
};

export const reportsApi = {
  all: () => api.get("/Report/all"),

  one: (id: number | string) => api.get(`/Report/${id}`),

  mine: () => api.get("/Report/my-reports"),

  create: (data: any) => api.post("/Report", data),

  update: (id: number, data: any) => api.put(`/Report/${id}`, data),

  remove: (id: number) => api.delete(`/Report/${id}`),

  byCity: (cityId: number) => api.get(`/Report/by-city/${cityId}`),

  updateStatus: (id: number, status: string) =>
    api.patch(`/Report/${id}/status`, { status }),

  like: (reportId: number) => api.post(`/ReportLikes/${reportId}/like`),

  unlike: (reportId: number) => api.delete(`/ReportLikes/${reportId}/like`),

  likesCount: (reportId: number) => api.get(`/ReportLikes/${reportId}/count`),

  likedUsers: (reportId: number) => api.get(`/ReportLikes/${reportId}/users`),

  comments: (reportId: number) => api.get(`/Comment/report/${reportId}`),

  addComment: (reportId: number, commentText: string) =>
    api.post("/Comment", {
      reportId,
      commentText,
    }),

  images: () => api.get("/ReportImage"),

  imageById: (id: number) => api.get(`/ReportImage/${id}`),

  deleteImage: (id: number) => api.delete(`/ReportImage/${id}`),
};
