import api from "./axiosInstance";

export const donationsApi = {
  cases: () => api.get("/DonationCase"),

  donate: (data: {
    donationCaseId: number;
    amount: number;
    donorName: string;
  }) => api.post("/Donation", data),
};
