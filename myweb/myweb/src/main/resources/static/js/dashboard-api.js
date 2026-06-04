// js/dashboard-api.js
import { api } from "./common/api.js";

export const dashboardAPI = {
    // Lấy tất cả phòng
    getAllRooms: async () => {
        try {
            const response = await api.get("/rooms/search?page=0&size=1000");
            return response?.content || response || [];
        } catch (error) {
            console.error("Lỗi lấy danh sách phòng:", error);
            return [];
        }
    },
    
    // Lấy tổng số sinh viên
    getTotalStudents: async () => {
        try {
            const response = await api.get("/students/search?page=0&size=1");
            return response?.totalElements || 0;
        } catch (error) {
            console.error("Lỗi lấy tổng sinh viên:", error);
            return 0;
        }
    },
    
    // Lấy tất cả hợp đồng
    getAllContracts: async () => {
        try {
            const response = await api.get("/hop-dong/search?page=0&size=1000");
            return response?.content || response || [];
        } catch (error) {
            console.error("Lỗi lấy danh sách hợp đồng:", error);
            return [];
        }
    },
    
    // Lấy tất cả hóa đơn
    getAllBills: async () => {
        try {
            const response = await api.get("/hoa-don/search?page=0&size=1000");
            return response?.content || response || [];
        } catch (error) {
            console.error("Lỗi lấy danh sách hóa đơn:", error);
            return [];
        }
    },
    
    // Lấy tất cả chi phí (nếu có API)
    getAllChiPhi: async () => {
        try {
            const response = await api.get("/chi-phi/search?page=0&size=1000");
            return response?.content || response || [];
        } catch (error) {
            console.log("Không có API chi phí hoặc lỗi:", error);
            return [];
        }
    },
    
    // === Các hàm thống kê tổng hợp ===
    
    // Tính số phòng đang hoạt động (có sinh viên ở)
    getActiveRooms: (contracts) => {
        const activeRoomIds = new Set();
        for (const contract of contracts) {
            if (contract.trangThai === 'ACTIVE' || contract.trangThai === 'DANG_THUC_HIEN') {
                const roomId = contract.phongId || contract.phong?.id;
                if (roomId) activeRoomIds.add(roomId);
            }
        }
        return activeRoomIds.size;
    },
    
    // Đếm số hợp đồng đang hiệu lực
    getActiveContracts: (contracts) => {
        return contracts.filter(c => c.trangThai === 'ACTIVE' || c.trangThai === 'DANG_THUC_HIEN').length;
    },
    
    // Tính doanh thu từ hóa đơn đã thanh toán
    getTotalRevenue: (bills) => {
        const paidBills = bills.filter(b => b.trangThaiHoaDon === 'PAID' || b.trangThai === 'DA_THANH_TOAN');
        return paidBills.reduce((sum, bill) => sum + (bill.tongTien || 0), 0);
    },
    
    // Tính số hóa đơn chưa thanh toán
    getPendingBills: (bills) => {
        return bills.filter(b => b.trangThaiHoaDon === 'PENDING' || b.trangThai === 'CHUA_THANH_TOAN').length;
    },
    
    // Tính doanh thu theo tháng
    getMonthlyRevenue: (bills, months) => {
        const paidBills = bills.filter(b => b.trangThaiHoaDon === 'PAID' || b.trangThai === 'DA_THANH_TOAN');
        const monthlyRevenue = [];
        
        for (const m of months) {
            const revenue = paidBills.filter(bill => {
                const billDate = new Date(bill.ngayTao || bill.createdAt);
                return billDate.getMonth() + 1 === m.month && billDate.getFullYear() === m.year;
            }).reduce((sum, bill) => sum + (bill.tongTien || 0), 0);
            
            monthlyRevenue.push({
                month: m.month,
                year: m.year,
                revenue: revenue
            });
        }
        return monthlyRevenue;
    },
    
    // Tính chi phí theo tháng
    getMonthlyChiPhi: (chiPhiList, months) => {
        const monthlyChiPhi = [];
        
        for (const m of months) {
            const chiPhi = chiPhiList.filter(cp => {
                const cpDate = new Date(cp.ngayTao || cp.createdAt || cp.ngay);
                return cpDate.getMonth() + 1 === m.month && cpDate.getFullYear() === m.year;
            }).reduce((sum, cp) => sum + (cp.soTien || 0), 0);
            
            monthlyChiPhi.push({
                month: m.month,
                year: m.year,
                chiPhi: chiPhi
            });
        }
        return monthlyChiPhi;
    }
};