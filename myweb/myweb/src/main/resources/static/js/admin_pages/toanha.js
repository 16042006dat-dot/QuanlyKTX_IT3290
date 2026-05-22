import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let isEditMode = false;
let editId = null;

// Biến phân trang & tìm kiếm
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maToa";
let sortDir = "asc";
let searchTenToa = "";
let searchNguoiQuanLy = "";
let searchMaToa = "";

async function init() {
    const template = document.getElementById("toanha-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #toanha-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Tòa nhà");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
        await loadNhanVienOptions();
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
        const form = document.getElementById("tnForm");
        if (form) {
            form.onsubmit = saveToaNha;
        }
    }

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

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            searchTenToa = document.getElementById("searchTenToa")?.value || "";
            searchNguoiQuanLy = document.getElementById("searchNguoiQuanLy")?.value || "";
            searchMaToa = document.getElementById("searchMaToa")?.value || "";
            currentPage = 0;
            loadData();
        };
    }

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

async function loadNhanVienOptions() {
    try {
        const response = await api.getWithParams("/nhan-vien/search", { page: 0, size: 100 });
        const nhanViens = response.content || [];
        const select = document.getElementById("maNvQuanLy");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn quản lý --</option>' +
                nhanViens.map(nv => `<option value="${nv.maNv}">${escapeHtml(nv.fullName)} (${escapeHtml(nv.chucVu)})</option>`).join('');
        }
    } catch (err) {
        console.error("Lỗi load nhân viên:", err);
    }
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
        if(searchMaToa) params.maToa = searchMaToa;
        if (searchTenToa) params.searchTenToa = searchTenToa;
        if (searchNguoiQuanLy) params.nguoiQuanLy = searchNguoiQuanLy;

        const response = await api.getWithParams("/toa-nha/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("toanha-list-body");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;

        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;
        }

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 6 : 5;
            tbody.innerHTML = `<table><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có tòa nhà nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(tn => {
            const actionButtons = `
                <button onclick="window.viewDetail(${tn.maToa})" class="btn-view">👁️ Chi tiết</button>
                ${isUserAdmin ? `
                    <button onclick="window.editToaNha(${tn.maToa})" style="color:#f39c12; background:none; border:none; cursor:pointer; margin-right:5px">✏️ Sửa</button>
                    <button onclick="window.deleteToaNha(${tn.maToa})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>
                ` : ''}
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>${escapeHtml(tn.maToa)}</b></td>
                    <td style="padding:12px">${escapeHtml(tn.tenToa)}</td>
                    <td style="padding:12px">${escapeHtml(tn.soTang || 0)}</td>
                    <td style="padding:12px">${escapeHtml(tn.nguoiQuanLy || 'N/A')}</td>
                    <td style="padding:12px">${tn.soPhong !== undefined && tn.soPhong !== null ? tn.soPhong : 0}</td>
                    <td style="padding:12px; text-align:center">${actionButtons}</td>
                </tr>
            `;
        }).join("");
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally {
        hideLoading();
    }
}

function openModalAdd() {
    if (!isUserAdmin) return showError("Bạn không có quyền!");
    isEditMode = false;
    editId = null;
    document.getElementById("modalTitle").innerText = "Thêm tòa nhà mới";
    document.getElementById("tnForm").reset();
    document.getElementById("tnModal").style.display = "flex";
}

window.editToaNha = async (id) => {
    if (!isUserAdmin) return;
    try {
        const tn = await api.get(`/toa-nha/${id}`);
        isEditMode = true;
        editId = id;
        document.getElementById("modalTitle").innerText = "Cập nhật tòa nhà #" + tn.maToa;
        document.getElementById("tenToa").value = tn.tenToa;
        document.getElementById("soTang").value = tn.soTang;
        document.getElementById("ngayBD").value = tn.ngayBD;
        document.getElementById("maNvQuanLy").value = tn.quanLy?.maNv || "";
        document.getElementById("tnModal").style.display = "flex";
    } catch (err) {
        showError(err.message);
    }
};

window.viewDetail = async (id) => {
    try {
        showLoading();
        const tn = await api.get(`/toa-nha/${id}`);
        
        // Lấy danh sách phòng chưa có tòa để thêm
        let availableRooms = [];
        try {
            availableRooms = await api.get("/rooms/without-toanha");
        } catch (e) {
            console.log("Không thể tải danh sách phòng trống");
        }
        
        const detailContent = document.getElementById("detailContent");
        const roomsContent = document.getElementById("roomsContent");
        
        if (!detailContent || !roomsContent) {
            console.error("Không tìm thấy element detailContent hoặc roomsContent");
            return;
        }
        
        // Tab thông tin
        detailContent.innerHTML = `
            <div class="detail-info">
                <p><strong>Mã tòa nhà:</strong> ${tn.maToa}</p>
                <p><strong>Tên tòa nhà:</strong> ${escapeHtml(tn.tenToa)}</p>
                <p><strong>Số tầng:</strong> ${tn.soTang}</p>
                <p><strong>Ngày bắt đầu:</strong> ${tn.ngayBD || 'N/A'}</p>
                <p><strong>Quản lý:</strong> ${escapeHtml(tn.quanLy?.fullName || 'N/A')}</p>
            </div>
        `;
        
        // Tab quản lý phòng
        let roomsHtml = `
            <div style="margin-bottom: 15px; display: flex; gap: 10px; align-items: center;">
                <select id="selectRoomToAdd" style="flex:1; padding:8px; border:1px solid #ddd; border-radius:4px;">
                    <option value="">-- Chọn phòng để thêm --</option>
                    ${availableRooms.map(r => `<option value="${r.maPhong}">${escapeHtml(r.tenPhong)} (ID: ${r.maPhong}) - ${r.soLuongSinhVienHienTai || 0}/${r.sucChua} người</option>`).join('')}
                </select>
                <button onclick="window.addRoomToToaNha(${tn.maToa})" class="btn-primary" style="padding:8px 15px;">➕ Thêm phòng</button>
            </div>
            <div style="max-height: 400px; overflow-y: auto;">
                <table style="width:100%; border-collapse:collapse;">
                    <thead>
                        <tr><th style="text-align:left">Mã phòng</th><th style="text-align:left">Tên phòng</th><th style="text-align:left">Số người</th><th style="text-align:left">Giá</th><th style="text-align:center">Thao tác</th></tr>
                    </thead>
                    <tbody id="roomsInToaNhaBody">
                        ${tn.rooms && tn.rooms.length ? tn.rooms.map(r => `
                            <tr>
                                <td>${r.maPhong}</td>
                                <td>${escapeHtml(r.tenPhong)}</td>
                                <td>${r.soLuongSinhVienHienTai || 0}/${r.sucChua}</td>
                                <td>${(r.giaPhong || 0).toLocaleString()} VNĐ</td>
                                <td style="text-align:center"><button onclick="window.removeRoomFromToaNha(${tn.maToa}, ${r.maPhong})" style="color:#e74c3c; background:none; border:none; cursor:pointer">❌ Gỡ</button></td>
                            </tr>
                        `).join('') : '<tr><td colspan="5" style="text-align:center">Chưa có phòng nào</td></td>'}
                    </tbody>
                </table>
            </div>
        `;
        roomsContent.innerHTML = roomsHtml;
        
        // Hiển thị modal
        document.getElementById("detailModal").style.display = "flex";
        
        // Tab switching
        const tabInfo = document.getElementById("tabInfo");
        const tabRooms = document.getElementById("tabRooms");
        
        if (tabInfo && tabRooms) {
            tabInfo.onclick = () => {
                tabInfo.classList.add("active");
                tabRooms.classList.remove("active");
                detailContent.style.display = "block";
                roomsContent.style.display = "none";
            };
            tabRooms.onclick = () => {
                tabRooms.classList.add("active");
                tabInfo.classList.remove("active");
                detailContent.style.display = "none";
                roomsContent.style.display = "block";
            };
        }
        
        detailContent.style.display = "block";
        roomsContent.style.display = "none";
        
        // Style active tab
        if (!document.getElementById('tab-style')) {
            const style = document.createElement('style');
            style.id = 'tab-style';
            style.textContent = `.tab-btn.active { border-bottom: 2px solid #3498db; color: #3498db; }`;
            document.head.appendChild(style);
        }
        
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

window.addRoomToToaNha = async (toaNhaId) => {
    const roomId = document.getElementById("selectRoomToAdd")?.value;
    if (!roomId) return showError("Chọn phòng để thêm");
    try {
        showLoading();
        await api.post(`/toa-nha/${toaNhaId}/add-room/${roomId}`);
        showSuccess("Đã thêm phòng vào tòa nhà");
        window.closeDetailModal();
        await window.viewDetail(toaNhaId);
        await loadData();
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
};

window.removeRoomFromToaNha = async (toaNhaId, roomId) => {
    if (!confirm("Gỡ phòng này khỏi tòa nhà?")) return;
    try {
        showLoading();
        await api.delete(`/toa-nha/${toaNhaId}/remove-room/${roomId}`);
        showSuccess("Đã gỡ phòng");
        window.closeDetailModal();
        await window.viewDetail(toaNhaId);
        await loadData();
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
};

async function saveToaNha(e) {
    e.preventDefault();
    if (!isUserAdmin) return;
    
    const formData = {
        tenToa: document.getElementById("tenToa").value,
        soTang: Number(document.getElementById("soTang").value),
        ngayBD: document.getElementById("ngayBD").value,
        maNvQuanLy: Number(document.getElementById("maNvQuanLy").value)
    };
    
    try {
        showLoading();
        if (isEditMode && editId) {
            await api.put(`/toa-nha/${editId}`, formData);
            showSuccess("Cập nhật tòa nhà thành công!");
        } else {
            await api.post("/toa-nha", formData);
            showSuccess("Thêm tòa nhà thành công!");
        }
        window.closeModal();
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

window.deleteToaNha = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa tòa nhà này sẽ xóa tất cả phòng liên quan. Bạn chắc chứ?")) return;
    try {
        showLoading();
        await api.delete(`/toa-nha/${id}`);
        showSuccess("Đã xóa tòa nhà!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.closeModal = function() {
    const modal = document.getElementById("tnModal");
    if (modal) modal.style.display = "none";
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