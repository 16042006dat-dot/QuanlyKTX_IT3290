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

let currentPhieuThu = null;

async function init() {
    const template = document.getElementById("phieuthu-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phieuthu-template");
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
    }
}

function initEvents() {
    const roleBadge = document.getElementById("userRoleBadge");
    if (roleBadge) {
        roleBadge.innerText = isUserAdmin ? "👑 ADMIN" : "👤 USER";
    }

    // Phân trang
    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };
    }

    // Tìm kiếm
    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            currentPage = 0;
            loadData();
        };
    }

    // Xóa bộ lọc
    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) {
        btnClearFilter.onclick = clearFilter;
    }

    // Sắp xếp
    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadData();
        };
    });
    
    // Đóng panel
    const btnCloseDetailPanel = document.getElementById("btnCloseDetailPanel");
    if (btnCloseDetailPanel) btnCloseDetailPanel.onclick = closeDetailPanel;
}

function closeDetailPanel() {
    document.getElementById("detailPanel").style.display = "none";
    currentPhieuThu = null;
}

function clearFilter() {
    document.getElementById("searchMaPhieu").value = "";
    document.getElementById("searchStudentName").value = "";
    document.getElementById("searchStudentMssv").value = "";
    document.getElementById("searchMaHoaDon").value = "";
    document.getElementById("searchNgayDong").value = "";
    document.getElementById("filterTrangThai").value = "";
    currentPage = 0;
    loadData();
}

async function loadData() {
    try {
        showLoading();

        // ⭐ ĐỌC TRỰC TIẾP TỪ INPUT
        const maPhieu = document.getElementById("searchMaPhieu")?.value || "";
        const studentName = document.getElementById("searchStudentName")?.value || "";
        const studentMssv = document.getElementById("searchStudentMssv")?.value || "";
        const maHoaDon = document.getElementById("searchMaHoaDon")?.value || "";
        const ngayDong = document.getElementById("searchNgayDong")?.value || "";
        const trangThai = document.getElementById("filterTrangThai")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        
        if (maPhieu && maPhieu.trim() !== "") params.maPhieu = parseInt(maPhieu);
        if (studentName && studentName.trim() !== "") params.studentName = studentName;
        if (studentMssv && studentMssv.trim() !== "") params.studentMssv = studentMssv;
        if (maHoaDon && maHoaDon.trim() !== "") params.maHoaDon = parseInt(maHoaDon);
        if (trangThai && trangThai.trim() !== "") params.trangThaiPhieuThu = trangThai;
        if (ngayDong && ngayDong.trim() !== "") params.ngayDong = ngayDong;

        const response = await api.getWithParams("/phieu-thu/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("phieuthu-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("phieuthu-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px">Không có phiếu thu nào<\/td><\/tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(pt => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".pt-maphieu").textContent = pt.maPhieu;
            row.querySelector(".pt-mssv").textContent = escapeHtml(pt.studentMssv || 'N/A');
            row.querySelector(".pt-tensv").textContent = escapeHtml(pt.studentName || 'N/A');
            row.querySelector(".pt-mahoadon").textContent = pt.maHoaDon || 'N/A';
            row.querySelector(".pt-sotien").textContent = (pt.soTienPhaiDong || 0).toLocaleString() + ' VNĐ';
            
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
            row.querySelector(".pt-trangthai").innerHTML = `<span class="${getStatusClass(pt.trangThaiPhieuThu)}">${getStatusText(pt.trangThaiPhieuThu)}</span>`;
            row.querySelector(".pt-ngaydong").textContent = pt.ngayDong || 'Chưa đóng';
            
            const btnView = row.querySelector(".btn-view-pt");
            const btnPay = row.querySelector(".btn-pay-pt");
            const btnDelete = row.querySelector(".btn-delete-pt");
            
            btnView.onclick = () => viewDetail(pt.maPhieu);
            
            const canPay = !isUserAdmin && pt.trangThaiPhieuThu === 'PENDING' && pt.studentMssv === currentUsername;
            if (canPay) {
                btnPay.style.display = "inline-block";
                btnPay.onclick = () => payPhieuThu(pt.maPhieu);
            }
            if (isUserAdmin) {
                btnDelete.style.display = "inline-block";
                btnDelete.onclick = () => deletePhieuThu(pt.maPhieu);
            }
            tbody.appendChild(row);
        });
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
        currentPhieuThu = pt;
        
        const detailTitle = document.getElementById("detailPanelTitle");
        detailTitle.innerText = `📋 Chi tiết phiếu thu #${pt.maPhieu}`;
        
        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);
        
        clone.querySelector('.detail-maphieu').textContent = pt.maPhieu;
        clone.querySelector('.detail-mssv').textContent = escapeHtml(pt.student?.mssv || 'N/A');
        clone.querySelector('.detail-tensv').textContent = escapeHtml(pt.student?.name || 'N/A');
        clone.querySelector('.detail-lop').textContent = escapeHtml(pt.student?.className || 'N/A');
        clone.querySelector('.detail-mahoadon').textContent = pt.hoaDon?.maHoaDon || 'N/A';
        clone.querySelector('.detail-phong').textContent = escapeHtml(pt.hoaDon?.maPhong || 'N/A');
        clone.querySelector('.detail-sotien').textContent = (pt.soTienPhaiDong || 0).toLocaleString() + ' VNĐ';
        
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
        clone.querySelector('.detail-trangthai').innerHTML = `<span class="${getStatusClass(pt.trangThaiPhieuThu)}">${getStatusText(pt.trangThaiPhieuThu)}</span>`;
        clone.querySelector('.detail-ngaydong').textContent = pt.ngayDong || 'Chưa đóng';
        
        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);
        
        const canPay = !isUserAdmin && pt.trangThaiPhieuThu === 'PENDING';
        const detailActions = document.getElementById("detailActions");
        const btnPayInDetail = document.getElementById("btnPayInDetail");
        
        if (canPay) {
            detailActions.style.display = "block";
            btnPayInDetail.onclick = () => payPhieuThu(pt.maPhieu);
        } else {
            detailActions.style.display = "none";
        }
        
        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("detailPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        closeDetailPanel();
        await loadData();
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
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();