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
            searchTenToa = document.getElementById("searchTenToa")?.value || "";
            searchNguoiQuanLy = document.getElementById("searchNguoiQuanLy")?.value || "";
            currentPage = 0;
            loadData();
        };
    }

    // Sắp xếp khi click cột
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
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có tòa nhà nào</td></tr>`;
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
                    <td style="padding:12px">${escapeHtml(tn.soTang)}</td>
                    <td style="padding:12px">${escapeHtml(tn.nguoiQuanLy || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(tn.soPhong || 0)}</td>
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
        
        const detailContent = document.getElementById("detailContent");
        if (detailContent) {
            let roomsHtml = '';
            if (tn.rooms && tn.rooms.length > 0) {
                roomsHtml = `
                    <div style="margin-top: 15px;">
                        <h4>📋 Danh sách phòng trong tòa</h4>
                        <table style="width:100%; border-collapse:collapse;">
                            <thead>
                                <tr>
                                    <th style="text-align:left; padding:5px;">Mã phòng</th>
                                    <th style="text-align:left; padding:5px;">Tên phòng</th>
                                    <th style="text-align:left; padding:5px;">Số người</th>
                                    <th style="text-align:left; padding:5px;">Giá</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tn.rooms.map(r => `
                                    <tr>
                                        <td style="padding:5px;">${escapeHtml(r.maPhong)}</td>
                                        <td style="padding:5px;">${escapeHtml(r.tenPhong)}</td>
                                        <td style="padding:5px;">${r.soLuongSinhVienHienTai || 0}/${r.sucChua}</td>
                                        <td style="padding:5px;">${(r.giaPhong || 0).toLocaleString()} VNĐ</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            }
            
            detailContent.innerHTML = `
                <div class="detail-info">
                    <p><strong>Mã tòa nhà:</strong> ${tn.maToa}</p>
                    <p><strong>Tên tòa nhà:</strong> ${escapeHtml(tn.tenToa)}</p>
                    <p><strong>Số tầng:</strong> ${tn.soTang}</p>
                    <p><strong>Ngày bắt đầu:</strong> ${tn.ngayBD || 'N/A'}</p>
                    <p><strong>Quản lý:</strong> ${escapeHtml(tn.quanLy?.fullName || 'N/A')}</p>
                    <p><strong>Số phòng:</strong> ${tn.rooms?.length || 0}</p>
                </div>
                ${roomsHtml}
            `;
        }
        
        document.getElementById("detailModalTitle").innerText = `Chi tiết tòa nhà #${tn.maToa}`;
        document.getElementById("detailModal").style.display = "flex";
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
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