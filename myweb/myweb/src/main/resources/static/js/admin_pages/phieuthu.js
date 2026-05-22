import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, getUsername } from "../layout.js";

const isUserAdmin = isAdmin();
const currentUsername = getUsername();

// Biến phân trang
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maPhieu";
let sortDir = "asc";

// Biến lọc
let searchMaPhieu = "";
let searchStudentName = "";
let searchStudentMssv = "";
let searchMaHoaDon = "";
let filterTrangThai = "";
let searchNgayDong = "";

async function init() {
    // ⭐ SỬA LẠI: Tìm đúng template id
    const template = document.getElementById("phieuthu-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phieuthu-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Phiếu thu");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
    } else {
        console.error("Lỗi: Không tìm thấy #app-content trong layout!");
    }
}

function initEvents() {
    // Hiển thị role badge
    const roleBadge = document.getElementById("userRoleBadge");
    if (roleBadge) {
        roleBadge.innerText = isUserAdmin ? "👑 ADMIN" : "👤 USER";
    }

    // Phân trang
    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => {
            if (currentPage > 0) {
                currentPage--;
                loadData();
            }
        };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => {
            if (currentPage < totalPages - 1) {
                currentPage++;
                loadData();
            }
        };
    }

    // Sự kiện tìm kiếm
    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            searchMaPhieu = document.getElementById("searchMaPhieu")?.value || "";
            searchStudentName = document.getElementById("searchStudentName")?.value || "";
            searchStudentMssv = document.getElementById("searchStudentMssv")?.value || "";
            searchMaHoaDon = document.getElementById("searchMaHoaDon")?.value || "";
            searchNgayDong = document.getElementById("searchNgayDong")?.value || "";
            filterTrangThai = document.getElementById("filterTrangThai")?.value || "";
            currentPage = 0;
            loadData();
        };
    }

    // Sắp xếp khi click vào tiêu đề cột
    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) {
                sortDir = sortDir === "asc" ? "desc" : "asc";
            } else {
                sortBy = field;
                sortDir = "asc";
            }
            currentPage = 0;
            loadData();
        };
    });
}

async function loadData() {
    try {
        showLoading();

        const params = {
            page: currentPage,
            size: pageSize,
            sortBy: sortBy,
            sortDir: sortDir
        };
        
        if (searchMaPhieu) params.maPhieu = parseInt(searchMaPhieu);
        if (searchStudentName) params.studentName = searchStudentName;
        if (searchStudentMssv) params.studentMssv = searchStudentMssv;
        if (searchMaHoaDon) params.maHoaDon = parseInt(searchMaHoaDon);
        if (filterTrangThai) params.trangThaiPhieuThu = filterTrangThai;
        if (searchNgayDong) params.ngayDong = searchNgayDong;
        const response = await api.getWithParams("/phieu-thu/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("phieuthu-list-body");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;

        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;
        }

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px">Không có phiếu thu nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(pt => {
            const getStatusClass = (status) => {
                if (status === 'PAID') return 'status-paid';
                if (status === 'OVERDUE') return 'status-overdue';
                return 'status-pending';
            };
            const getStatusText = (status) => {
                if (status === 'PAID') return 'Đã thanh toán';
                if (status === 'OVERDUE') return 'Quá hạn';
                return 'Chờ thanh toán';
            };
            
            const canPay = !isUserAdmin && pt.trangThaiPhieuThu === 'PENDING' && pt.studentMssv === currentUsername;
            const actionButtons = `
                <button onclick="window.viewDetail(${pt.maPhieu})" class="btn-view">👁️ Chi tiết</button>
                ${canPay ? `<button onclick="window.payPhieuThu(${pt.maPhieu})" class="btn-pay">💳 Thanh toán</button>` : ''}
                ${isUserAdmin ? `<button onclick="window.deletePhieuThu(${pt.maPhieu})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>` : ''}
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>#${escapeHtml(pt.maPhieu)}</b></td>
                    <td style="padding:12px">${escapeHtml(pt.studentMssv || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(pt.studentName || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(pt.maHoaDon || 'N/A')}</td>
                    <td style="padding:12px">${(pt.soTienPhaiDong || 0).toLocaleString()} VNĐ</td>
                    <td style="padding:12px"><span class="${getStatusClass(pt.trangThaiPhieuThu)}">${getStatusText(pt.trangThaiPhieuThu)}</span></td>
                    <td style="padding:12px">${pt.ngayDong || 'Chưa đóng'}</td>
                    <td style="padding:12px; text-align:center">${actionButtons}</td>
                </tr>
            `;
        }).join("");
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

window.viewDetail = async (id) => {
    try {
        showLoading();
        const pt = await api.get(`/phieu-thu/${id}`);
        
        const getStatusClass = (status) => {
            if (status === 'PAID') return 'status-paid';
            if (status === 'OVERDUE') return 'status-overdue';
            return 'status-pending';
        };
        const getStatusText = (status) => {
            if (status === 'PAID') return 'Đã thanh toán';
            if (status === 'OVERDUE') return 'Quá hạn';
            return 'Chờ thanh toán';
        };
        
        const canPay = !isUserAdmin && pt.trangThaiPhieuThu === 'PENDING';
        
        const detailContent = document.getElementById("detailContent");
        if (detailContent) {
            detailContent.innerHTML = `
                <div class="detail-info">
                    <p><strong>Mã phiếu thu:</strong> #${pt.maPhieu}</p>
                    <p><strong>MSSV:</strong> ${escapeHtml(pt.student?.mssv || 'N/A')}</p>
                    <p><strong>Sinh viên:</strong> ${escapeHtml(pt.student?.name || 'N/A')}</p>
                    <p><strong>Lớp:</strong> ${escapeHtml(pt.student?.className || 'N/A')}</p>
                    <p><strong>Mã hóa đơn:</strong> #${pt.hoaDon?.maHoaDon || 'N/A'}</p>
                    <p><strong>Phòng:</strong> ${escapeHtml(pt.hoaDon?.room?.tenPhong || 'N/A')}</p>
                    <p><strong>Số tiền phải đóng:</strong> <b style="color:#e67e22">${(pt.soTienPhaiDong || 0).toLocaleString()} VNĐ</b></p>
                    <p><strong>Trạng thái:</strong> <span class="${getStatusClass(pt.trangThaiPhieuThu)}">${getStatusText(pt.trangThaiPhieuThu)}</span></p>
                    <p><strong>Ngày đóng:</strong> ${pt.ngayDong || 'Chưa đóng'}</p>
                </div>
                ${canPay ? `
                    <div class="detail-actions">
                        <button onclick="window.payPhieuThu(${pt.maPhieu})" class="btn-pay" style="background:#28a745; color:white; padding:10px; border:none; border-radius:4px; width:100%">💳 Thanh toán ngay</button>
                    </div>
                ` : ''}
            `;
        }
        
        document.getElementById("detailModalTitle").innerText = `Chi tiết phiếu thu #${pt.maPhieu}`;
        document.getElementById("detailModal").style.display = "flex";
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

window.payPhieuThu = async (id) => {
    if (!confirm("Xác nhận thanh toán phiếu thu này?")) return;
    try {
        showLoading();
        await api.post(`/phieu-thu/${id}/pay`, {});
        showSuccess("Thanh toán thành công!");
        await loadData();
        window.closeDetailModal();
    } catch (err) {
        showError("Lỗi thanh toán: " + err.message);
    } finally {
        hideLoading();
    }
};

window.deletePhieuThu = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa phiếu thu này?")) return;
    try {
        showLoading();
        await api.delete(`/phieu-thu/${id}`);
        showSuccess("Đã xóa!");
        loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.closeDetailModal = function() {
    const modal = document.getElementById("detailModal");
    if (modal) modal.style.display = "none";
};

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

init();