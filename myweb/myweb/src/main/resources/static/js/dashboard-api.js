// js/dashboard-api.js
import { api } from "./common/api.js?v=2";

export const dashboardAPI = {
    getStats: async () => {
        try {
            return await api.get("/dashboard/stats");
        } catch (error) {
            console.error("Lỗi lấy thống kê dashboard:", error);
            return null;
        }
    },

    getMonthlyRevenue: async (months = 6) => {
        try {
            return await api.getWithParams("/dashboard/monthly-revenue", { months });
        } catch (error) {
            console.error("Lỗi lấy doanh thu theo tháng:", error);
            return [];
        }
    }
};
