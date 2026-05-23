import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maHoaDon";
let sortDir = "asc";

// Biến lọc
let searchMaHoaDon = "";
let searchMaPhong = "";
let filterTrangThai = "";
let filterTuNgay = "";
let filterDenNgay = "";

let currentHoaDon = null;

async function init() {
    const template = document.getElementById("hoadon-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #hoadon-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Hóa đơn");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
        await loadRoomOptions();
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openAddPanel;
        }
    }

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = performSearch;
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) {
        btnClearFilter.onclick = clearFilter;
    }

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };
    }

    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadData();
        };
    });
    
    const btnClosePanel = document.getElementById("btnClosePanel");
    if (btnClosePanel) btnClosePanel.onclick = closeAllPanels;
    
    const btnCancelPanel = document.getElementById("btnCancelPanel");
    if (btnCancelPanel) btnCancelPanel.onclick = closeAllPanels;
    
    const form = document.getElementById("hoadonForm");
    if (form) form.onsubmit = saveHoaDon;
    
    const btnCloseDetailPanel = document.getElementById("btnCloseDetailPanel");
    if (btnCloseDetailPanel) btnCloseDetailPanel.onclick = closeAllPanels;
}

function closeAllPanels() {
    document.getElementById("hoadonPanel").style.display = "none";
    document.getElementById("detailPanel").style.display = "none";
    currentHoaDon = null;
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm hóa đơn"); return; }
    closeAllPanels();
    currentHoaDon = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm hóa đơn mới";
    document.getElementById("hoadonForm").reset();
    document.getElementById("hoadonPanel").style.display = "block";
    loadRoomOptions();
    document.getElementById("hoadonPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function openEditPanel(hoadon) {
    if (!isUserAdmin) { showError("Bạn không có quyền sửa hóa đơn"); return; }
    
    if (hoadon.trangThaiHoaDon === 'PAID') {
        showError("Hóa đơn đã được thanh toán, không thể sửa!");
        return;
    }
    
    closeAllPanels();
    currentHoaDon = hoadon;
    document.getElementById("panelTitle").innerText = `✏️ Sửa hóa đơn #${hoadon.maHoaDon}`;
    document.getElementById("selectRoom").value = hoadon.maPhong || "";
    document.getElementById("ngayLap").value = hoadon.ngayLap;
    document.getElementById("soNuoc").value = hoadon.soNuoc;
    document.getElementById("soDien").value = hoadon.soDien;
    document.getElementById("trangThaiHoaDon").value = hoadon.trangThaiHoaDon;
    document.getElementById("hoadonPanel").style.display = "block";
    loadRoomOptions(hoadon.maPhong);
    document.getElementById("hoadonPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function viewDetail(id) {
    try {
        showLoading();
        const hd = await api.get(`/hoa-don/${id}`);
        
        closeAllPanels();
        
        const detailTitle = document.getElementById("detailPanelTitle");
        detailTitle.innerText = `📋 Chi tiết hóa đơn #${hd.maHoaDon}`;
        
        // Sử dụng template
        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);
        
        // Điền dữ liệu hóa đơn
        clone.querySelector('.detail-mahoadon').textContent = hd.maHoaDon;
        clone.querySelector('.detail-tenphong').textContent = escapeHtml(hd.room?.tenPhong || 'N/A');
        clone.querySelector('.detail-maphong').textContent = hd.room?.maPhong || 'N/A';
        clone.querySelector('.detail-ngaylap').textContent = hd.ngayLap || 'N/A';
        clone.querySelector('.detail-sonuoc').textContent = hd.soNuoc || 0;
        clone.querySelector('.detail-sodien').textContent = hd.soDien || 0;
        const tongTien = ((hd.soNuoc || 0) * 15000 + (hd.soDien || 0) * 3000).toLocaleString();
        clone.querySelector('.detail-tongtien').textContent = tongTien;
        
        const getStatusText = (status) => {
            if (status === 'PAID') return 'Đã thanh toán';
            if (status === 'CANCELLED') return 'Đã hủy';
            return 'Chờ thanh toán';
        };
        const getStatusClass = (status) => {
            if (status === 'PAID') return 'status-paid';
            if (status === 'CANCELLED') return 'status-cancelled';
            return 'status-pending';
        };
        clone.querySelector('.detail-trangthai').innerHTML = `<span class="${getStatusClass(hd.trangThaiHoaDon)}">${getStatusText(hd.trangThaiHoaDon)}</span>`;
        
        // Thêm danh sách phiếu thu
        const phieuListContent = clone.querySelector('.phieu-list-content');
        const phieuRowTemplate = document.getElementById("phieu-row-template");
        
        if (hd.phieuThus && hd.phieuThus.length > 0) {
            const table = document.createElement('table');
            table.style.width = '100%';
            table.style.borderCollapse = 'collapse';
            table.innerHTML = `
                <thead>
                    <tr>
                        <th style="padding:8px; text-align:left">Mã phiếu</th>
                        <th style="padding:8px; text-align:left">MSSV</th>
                        <th style="padding:8px; text-align:left">Sinh viên</th>
                        <th style="padding:8px; text-align:left">Số tiền</th>
                        <th style="padding:8px; text-align:left">Trạng thái</th>
                        <th style="padding:8px; text-align:left">Ngày đóng</th>
                    </tr>
                </thead>
                <tbody id="phieu-tbody"></tbody>
            `;
            const tbody = table.querySelector('#phieu-tbody');
            
            hd.phieuThus.forEach(p => {
                const row = phieuRowTemplate.content.cloneNode(true);
                row.querySelector('.phieu-maphieu').textContent = `#${p.maPhieu}`;
                row.querySelector('.phieu-mssv').textContent = escapeHtml(p.studentMssv || 'N/A');
                row.querySelector('.phieu-tensv').textContent = escapeHtml(p.studentName || 'N/A');
                row.querySelector('.phieu-sotien').textContent = (p.soTienPhaiDong || 0).toLocaleString() + ' VNĐ';
                const statusClass = p.trangThaiPhieuThu === 'PAID' ? 'status-paid' : 'status-pending';
                const statusText = p.trangThaiPhieuThu === 'PAID' ? 'Đã đóng' : 'Chưa đóng';
                row.querySelector('.phieu-trangthai').innerHTML = `<span class="${statusClass}">${statusText}</span>`;
                row.querySelector('.phieu-ngaydong').textContent = p.ngayDong || 'Chưa đóng';
                tbody.appendChild(row);
            });
            phieuListContent.innerHTML = '';
            phieuListContent.appendChild(table);
        } else {
            phieuListContent.innerHTML = '<p>Chưa có phiếu thu nào</p>';
        }
        
        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);
        
        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("detailPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadRoomOptions(selectedRoomId = null) {
    if (!isUserAdmin) return;
    try {
        const roomsResponse = await api.getWithParams("/rooms/search", { page: 0, size: 100 });
        const rooms = roomsResponse.content || [];
        const roomSelect = document.getElementById("selectRoom");
        
        let roomOptions = (rooms || []).map(r => {
            const soLuong = r.soLuongSinhVienHienTai || 0;
            const sucChua = r.sucChua || 0;
            return `<option value="${r.maPhong}">${escapeHtml(r.tenPhong)} (ID: ${r.maPhong}) - ${soLuong}/${sucChua} người</option>`;
        }).join('');
        
        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + roomOptions;
        
        if (selectedRoomId) roomSelect.value = selectedRoomId;
    } catch (err) {
        console.error("Lỗi load rooms:", err);
    }
}

async function saveHoaDon(e) {
    e.preventDefault();
    if (!isUserAdmin) return;
    
    const formData = {
        maPhong: Number(document.getElementById("selectRoom").value),
        ngayLap: document.getElementById("ngayLap").value,
        soNuoc: Number(document.getElementById("soNuoc").value),
        soDien: Number(document.getElementById("soDien").value),
        trangThaiHoaDon: document.getElementById("trangThaiHoaDon").value
    };
    
    if (!formData.maPhong) {
        showError("Vui lòng chọn phòng");
        return;
    }
    
    try {
        showLoading();
        if (currentHoaDon) {
            await api.put(`/hoa-don/${currentHoaDon.maHoaDon}`, formData);
            showSuccess("Cập nhật hóa đơn thành công!");
        } else {
            await api.post("/hoa-don", formData);
            showSuccess("Thêm hóa đơn thành công!");
        }
        closeAllPanels();
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadData() {
    try {
        showLoading();
        searchMaHoaDon = document.getElementById("searchMaHoaDon")?.value || "";
        searchMaPhong = document.getElementById("searchMaPhong")?.value || "";
        filterTrangThai = document.getElementById("filterTrangThai")?.value || "";
        filterTuNgay = document.getElementById("filterTuNgay")?.value || "";
        filterDenNgay = document.getElementById("filterDenNgay")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchMaHoaDon) params.maHoaDon = parseInt(searchMaHoaDon);
        if (searchMaPhong) params.maPhong = parseInt(searchMaPhong);
        if (filterTrangThai) params.trangThaiHoaDon = filterTrangThai;
        if (filterTuNgay) params.tuNgay = filterTuNgay;
        if (filterDenNgay) params.denNgay = filterDenNgay;

        const response = await api.getWithParams("/hoa-don/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("hoadon-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("hoadon-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px">Không có hóa đơn nào<\/td><\/tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(hd => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".hd-mahoadon").textContent = hd.maHoaDon;
            row.querySelector(".hd-maphong").textContent = hd.maPhong || 'N/A';
            row.querySelector(".hd-ngaylap").textContent = hd.ngayLap || '';
            row.querySelector(".hd-sonuoc").textContent = hd.soNuoc || 0;
            row.querySelector(".hd-sodien").textContent = hd.soDien || 0;
            const tongTien = ((hd.soNuoc || 0) * 15000 + (hd.soDien || 0) * 3000).toLocaleString();
            row.querySelector(".hd-tongtien").textContent = tongTien + ' VNĐ';
            
            const getStatusText = (status) => {
                if (status === 'PAID') return 'Đã thanh toán';
                if (status === 'CANCELLED') return 'Đã hủy';
                return 'Chờ thanh toán';
            };
            const getStatusClass = (status) => {
                if (status === 'PAID') return 'status-paid';
                if (status === 'CANCELLED') return 'status-cancelled';
                return 'status-pending';
            };
            row.querySelector(".hd-trangthai").innerHTML = `<span class="${getStatusClass(hd.trangThaiHoaDon)}">${getStatusText(hd.trangThaiHoaDon)}</span>`;
            
            const btnView = row.querySelector(".btn-view-hd");
            const btnEdit = row.querySelector(".btn-edit-hd");
            const btnDelete = row.querySelector(".btn-delete-hd");
            
            btnView.onclick = () => viewDetail(hd.maHoaDon);
            if (isUserAdmin) {
                btnEdit.style.display = "inline-block";
                btnDelete.style.display = "inline-block";
                btnEdit.onclick = () => openEditPanel(hd);
                btnDelete.onclick = () => deleteHoaDon(hd.maHoaDon);
            }
            tbody.appendChild(row);
        });
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

async function performSearch() { currentPage = 0; await loadData(); }

function clearFilter() {
    document.getElementById("searchMaHoaDon").value = "";
    document.getElementById("searchMaPhong").value = "";
    document.getElementById("filterTrangThai").value = "";
    document.getElementById("filterTuNgay").value = "";
    document.getElementById("filterDenNgay").value = "";
    currentPage = 0;
    loadData();
}

async function deleteHoaDon(id) {
    if (!confirm(`Xóa hóa đơn #${id}? Sẽ xóa tất cả phiếu thu liên quan!`)) return;
    try {
        showLoading();
        await api.delete(`/hoa-don/${id}`);
        showSuccess("Đã xóa hóa đơn!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();