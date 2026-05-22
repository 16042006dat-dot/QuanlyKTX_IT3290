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
let sortBy = "maNv";
let sortDir = "asc";
let searchTen = "";
let filterChucVu = "";
let searchMaNv = "";

async function init() {
    const template = document.getElementById("nhanvien-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #nhanvien-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Nhân viên");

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
        const form = document.getElementById("nvForm");
        if (form) {
            form.onsubmit = saveNhanVien;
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
            searchMaNv = document.getElementById("searchMaNv")?.value || "";
            searchTen = document.getElementById("searchTen")?.value || "";
            filterChucVu = document.getElementById("filterChucVu")?.value || "";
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
        const select = document.getElementById("maNguoiPhuTrach");
        if (select) {
            select.innerHTML = '<option value="">-- Người phụ trách (không bắt buộc) --</option>' +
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

        if (searchTen) params.searchTen = searchTen;
        if (searchMaNv) params.searchMaNv = searchMaNv;
        if (filterChucVu) params.chucVu = filterChucVu;

        const response = await api.getWithParams("/nhan-vien/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("nhanvien-list-body");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;

        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;
        }

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 6 : 5;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có nhân viên nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(nv => {
            const actionButtons = `
                <button onclick="window.viewDetail(${nv.maNv})" class="btn-view">👁️ Chi tiết</button>
                ${isUserAdmin ? `
                    <button onclick="window.editNhanVien(${nv.maNv})" class="btn-edit">✏️ Sửa</button>
                    <button onclick="window.deleteNhanVien(${nv.maNv})" class="btn-delete">🗑️ Xóa</button>
                ` : ''}
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>${escapeHtml(nv.maNv)}</b></td>
                    <td style="padding:12px">${escapeHtml(nv.fullName)}</td>
                    <td style="padding:12px">${escapeHtml(nv.chucVu)}</td>
                    <td style="padding:12px">${escapeHtml(nv.nguoiPhuTrachName || '---')}</td>
                    <td style="padding:12px">${nv.soNhanVienCapDuoi || 0}</td>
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
    document.getElementById("modalTitle").innerText = "Thêm nhân viên mới";
    document.getElementById("nvForm").reset();
    document.getElementById("maNv").disabled = false;
    document.getElementById("maNv").value = "";
    document.getElementById("nvModal").style.display = "flex";
}

window.editNhanVien = async (id) => {
    if (!isUserAdmin) return;
    try {
        const nv = await api.get(`/nhan-vien/${id}`);
        isEditMode = true;
        editId = id;
        document.getElementById("modalTitle").innerText = "Cập nhật nhân viên #" + nv.maNv;
        document.getElementById("maNv").value = nv.maNv;
        document.getElementById("maNv").disabled = true;
        document.getElementById("fullName").value = nv.fullName || "";
        document.getElementById("chucVu").value = nv.chucVu || "";
        document.getElementById("maNguoiPhuTrach").value = nv.nguoiPhuTrach?.maNv || "";
        document.getElementById("soDienThoais").value = (nv.soDienThoais || []).join(", ");
        document.getElementById("nvModal").style.display = "flex";
    } catch (err) {
        showError(err.message);
    }
};

window.viewDetail = async (id) => {
    try {
        showLoading();
        const nv = await api.get(`/nhan-vien/${id}`);

        const detailContent = document.getElementById("detailContent");
        if (detailContent) {
            let capDuoiHtml = '';
            if (nv.nhanVienCapDuoi && nv.nhanVienCapDuoi.length > 0) {
                capDuoiHtml = `
                    <div style="margin-top: 15px;">
                        <h4>📋 Nhân viên cấp dưới</h4>
                        <table style="width:100%; border-collapse:collapse;">
                            <thead>
                                <tr><th style="text-align:left">Mã NV</th><th style="text-align:left">Họ tên</th><th style="text-align:left">Chức vụ</th></tr>
                            </thead>
                            <tbody>
                                ${nv.nhanVienCapDuoi.map(c => `
                                    <tr><td>${c.maNv}</td><td>${escapeHtml(c.fullName)}</td><td>${escapeHtml(c.chucVu)}</td></tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            }

            detailContent.innerHTML = `
                <div class="detail-info">
                    <p><strong>Mã nhân viên:</strong> ${nv.maNv}</p>
                    <p><strong>Họ tên:</strong> ${escapeHtml(nv.fullName)}</p>
                    <p><strong>Chức vụ:</strong> ${escapeHtml(nv.chucVu)}</p>
                    <p><strong>Người phụ trách:</strong> ${escapeHtml(nv.nguoiPhuTrach?.fullName || '---')}</p>
                    <p><strong>Số điện thoại:</strong> ${(nv.soDienThoais || []).join(", ") || '---'}</p>
                    <p><strong>Số nhân viên cấp dưới:</strong> ${nv.nhanVienCapDuoi?.length || 0}</p>
                </div>
                ${capDuoiHtml}
            `;
        }

        document.getElementById("detailModalTitle").innerText = `Chi tiết nhân viên #${nv.maNv}`;
        document.getElementById("detailModal").style.display = "flex";
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

async function saveNhanVien(e) {
    e.preventDefault();
    if (!isUserAdmin) return;

    const formData = {
        maNv: document.getElementById("maNv").value ? Number(document.getElementById("maNv").value) : null,
        fullName: document.getElementById("fullName").value,
        chucVu: document.getElementById("chucVu").value,
        maNguoiPhuTrach: document.getElementById("maNguoiPhuTrach").value ? Number(document.getElementById("maNguoiPhuTrach").value) : null,
        soDienThoais: document.getElementById("soDienThoais").value.split(",").map(s => s.trim()).filter(s => s)
    };

    if (!formData.maNv) {
        showError("Vui lòng nhập mã nhân viên");
        return;
    }
    if (!formData.fullName) {
        showError("Vui lòng nhập họ tên");
        return;
    }
    if (!formData.chucVu) {
        showError("Vui lòng chọn chức vụ");
        return;
    }

    try {
        showLoading();
        if (isEditMode && editId) {
            delete formData.maNv;
            await api.put(`/nhan-vien/${editId}`, formData);
            showSuccess("Cập nhật nhân viên thành công!");
        } else {
            await api.post("/nhan-vien", formData);
            showSuccess("Thêm nhân viên thành công!");
        }
        window.closeModal();
        await loadData();
    } catch (err) {
        let errorMsg = err.message;
        if (errorMsg.includes("NHAN_VIEN_EXISTS") || errorMsg.includes("Duplicate entry")) {
            errorMsg = "Mã nhân viên đã tồn tại!";
        }
        showError("Lỗi: " + errorMsg);
    } finally {
        hideLoading();
    }
}

window.deleteNhanVien = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa nhân viên này? Sẽ không thể khôi phục!")) return;
    try {
        showLoading();
        await api.delete(`/nhan-vien/${id}`);
        showSuccess("Đã xóa nhân viên!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.closeModal = function() {
    const modal = document.getElementById("nvModal");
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