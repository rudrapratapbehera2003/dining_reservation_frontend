import api from "./axiosInstance";

export const reportsApi = {
  downloadMonthlyExcel: (year, month) =>
    api.get("/api/reports/monthly/excel", {
      params: { year, month },
      responseType: "blob",
    }),
  emailMonthlyReport: (data) => api.post("/api/reports/monthly/email", data),
};
