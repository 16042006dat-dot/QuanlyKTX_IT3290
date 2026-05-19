import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let isEditMode = false;

// Biến phân trang
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maHoaDon";
let sortDir = "asc";

// Biến lọc
let searchTenPhong = "";
let searchMaPhong = "";
let filterTrangThai = "";
let filterTuNgay = "";
let filterDenNgay = "";

async function init() {
    const template = document.getElementById("hoadon-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #hoadon-template trong HTML!");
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
    } else {
        console.error("Lỗi: Không tìm thấy #app-content trong layout!");
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openModalAdd;
        }
        const form = document.getElementById("hdForm");
        if (form) {
            form.onsubmit = saveHoaDon;
        }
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
            searchTenPhong = document.getElementById("searchTenPhong")?.value || "";
            searchMaPhong = document.getElementById("searchMaPhong")?.value || "";
            filterTrangThai = document.getElementById("filterTrangThai")?.value || "";
            filterTuNgay = document.getElementById("filterTuNgay")?.value || "";
            filterDenNgay = document.getElementById("filterDenNgay")?.value || "";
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

        if (searchTenPhong) params.tenPhong = searchTenPhong;
        if (searchMaPhong) params.maPhong = parseInt(searchMaPhong);
        if (filterTrangThai) params.trangThaiHoaDon = filterTrangThai;
        if (filterTuNgay) params.tuNgay = filterTuNgay;
        if (filterDenNgay) params.denNgay = filterDenNgay;

        const response = await api.getWithParams("/hoa-don/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("hoadon-list-body");
        const thead = document.querySelector(".hd-table thead tr");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;

        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;
        }

        if (thead && !isUserAdmin) {
            const thaoTacTh = thead.querySelector('th:last-child');
            if (thaoTacTh) thaoTacTh.style.display = 'none';
        }

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 8 : 7;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có hóa đơn nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(hd => {
            const getStatusClass = (status) => {
                if (status === 'PAID') return 'status-paid';
                if (status === 'CANCELLED') return 'status-cancelled';
                return 'status-pending';
            };
            const getStatusText = (status) => {
                if (status === 'PAID') return 'Đã thanh toán';
                if (status === 'CANCELLED') return 'Đã hủy';
                return 'Chờ thanh toán';
            };
            
            const actionButtons = `
                <button onclick="window.viewDetail(${hd.maHoaDon})" class="btn-view">👁️ Chi tiết</button>
                ${isUserAdmin ? `
                    <button onclick="window.openEdit(${hd.maHoaDon})" style="color:#3498db; background:none; border:none; cursor:pointer; margin-right:5px">✏️ Sửa</button>
                    <button onclick="window.deleteHD(${hd.maHoaDon})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>
                ` : ''}
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>#${escapeHtml(hd.maHoaDon)}</b></td>
                    <td style="padding:12px">${escapeHtml(hd.tenPhong || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(hd.ngayLap || '')}</td>
                    <td style="padding:12px">${escapeHtml(hd.soNuoc || 0)}</td>
                    <td style="padding:12px">${escapeHtml(hd.soDien || 0)}</td>
                    <td style="padding:12px">${(hd.tongTien || 0).toLocaleString()} VNĐ</td>
                    <td style="padding:12px"><span class="${getStatusClass(hd.trangThaiHoaDon)}">${getStatusText(hd.trangThaiHoaDon)}</span></td>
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

async function loadRoomOptions(selectedRoomId = null) {
    if (!isUserAdmin) return;
    try {
        const rooms = await api.get("/rooms/available");
        const roomSelect = document.getElementById("selectRoom");
        
        let roomOptions = (rooms || []).map(r => `<option value="${r.maPhong}">${escapeHtml(r.tenPhong)} (ID: ${r.maPhong}) - ${(r.soLuongSinhVienHienTai || 0)}/${r.sucChua} người</option>`).join('');
        
        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + roomOptions;
        
        if (selectedRoomId) roomSelect.value = selectedRoomId;
    } catch (err) {
        console.error("Lỗi load rooms:", err);
    }
}

function openModalAdd() {
    if (!isUserAdmin) return showError("Bạn không có quyền!");
    isEditMode = false;
    document.getElementById("modalTitle").innerText = "Tạo hóa đơn mới";
    document.getElementById("hdForm").reset();
    document.getElementById("hdModal").style.display = "flex";
    loadRoomOptions();
}

window.openEdit = async (id) => {
    if (!isUserAdmin) return;
    try {
        const hd = await api.get(`/hoa-don/${id}`);
        isEditMode = true;
        document.getElementById("modalTitle").innerText = "Cập nhật hóa đơn #" + hd.maHoaDon;
        document.getElementById("selectRoom").value = hd.room?.maPhong || "";
        document.getElementById("ngayLap").value = hd.ngayLap;
        document.getElementById("soNuoc").value = hd.soNuoc;
        document.getElementById("soDien").value = hd.soDien;
        document.getElementById("trangThaiHoaDon").value = hd.trangThaiHoaDon;
        document.getElementById("hdModal").style.display = "flex";
        loadRoomOptions(hd.room?.maPhong);
    } catch (err) {
        showError(err.message);
    }
};

window.viewDetail = async (id) => {
    try {
        showLoading();
        const hd = await api.get(`/hoa-don/${id}`);
        
        const getStatusText = (status) => {
            if (status === 'PAID') return 'Đã thanh toán';
            if (status === 'CANCELLED') return 'Đã hủy';
            return 'Chờ thanh toán';
        };
        
        const detailContent = document.getElementById("detailContent");
        if (detailContent) {
            let phieuThuHtml = '';
            if (hd.phieuThus && hd.phieuThus.length > 0) {
                phieuThuHtml = `
                    <div class="phieu-list">
                        <h4>📋 Danh sách phiếu thu</h4>
                        <table class="phieu-table">
                            <thead>
                                <tr>
                                    <th>Mã phiếu</th>
                                    <th>MSSV</th>
                                    <th>Sinh viên</th>
                                    <th>Số tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày đóng</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${hd.phieuThus.map(p => `
                                    <tr>
                                        <td>#${p.maPhieu}</td>
                                        <td>${escapeHtml(p.studentMssv || '')}</td>
                                        <td>${escapeHtml(p.studentName || '')}</td>
                                        <td>${(p.soTienPhaiDong || 0).toLocaleString()} VNĐ</td>
                                        <td><span class="${p.trangThaiPhieuThu === 'PAID' ? 'status-paid' : 'status-pending'}">${p.trangThaiPhieuThu === 'PAID' ? 'Đã đóng' : 'Chưa đóng'}</span></td>
                                        <td>${p.ngayDong || 'Chưa đóng'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            } else {
                phieuThuHtml = '<p>Chưa có phiếu thu nào</p>';
            }
            
            detailContent.innerHTML = `
                <div class="detail-info">
                    <p><strong>Mã hóa đơn:</strong> #${hd.maHoaDon}</p>
                    <p><strong>Phòng:</strong> ${escapeHtml(hd.room?.tenPhong || 'N/A')}</p>
                    <p><strong>Ngày lập:</strong> ${hd.ngayLap || 'N/A'}</p>
                    <p><strong>Số nước:</strong> ${hd.soNuoc || 0} m³</p>
                    <p><strong>Số điện:</strong> ${hd.soDien || 0} kWh</p>
                    <p><strong>Trạng thái:</strong> <span class="${hd.trangThaiHoaDon === 'PAID' ? 'status-paid' : 'status-pending'}">${getStatusText(hd.trangThaiHoaDon)}</span></p>
                </div>
                ${phieuThuHtml}
            `;
        }
        
        document.getElementById("detailModalTitle").innerText = `Chi tiết hóa đơn #${hd.maHoaDon}`;
        document.getElementById("detailModal").style.display = "flex";
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

window.closeDetailModal = function() {
    const modal = document.getElementById("detailModal");
    if (modal) modal.style.display = "none";
};

window.closeModal = function() {
    const modal = document.getElementById("hdModal");
    if (modal) modal.style.display = "none";
};

async function saveHoaDon(e) {
    e.preventDefault();
    if (!isUserAdmin) return;
    
    const hdData = {
        maPhong: Number(document.getElementById("selectRoom").value),
        ngayLap: document.getElementById("ngayLap").value,
        soNuoc: Number(document.getElementById("soNuoc").value),
        soDien: Number(document.getElementById("soDien").value),
        trangThaiHoaDon: document.getElementById("trangThaiHoaDon").value
    };
    
    try {
        showLoading();
        if (isEditMode) {
            await api.put(`/hoa-don/${document.getElementById("selectRoom").getAttribute("data-id") || ''}`, hdData);
        } else {
            await api.post("/hoa-don", hdData);
        }
        showSuccess("Thành công!");
        window.closeModal();
        loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

window.deleteHD = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa hóa đơn này sẽ xóa tất cả phiếu thu liên quan. Bạn chắc chứ?")) return;
    try {
        showLoading();
        await api.delete(`/hoa-don/${id}`);
        showSuccess("Đã xóa!");
        loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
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