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
let sortBy = "maPh";
let sortDir = "asc";
let searchFullName = "";
let searchStudentMssv = "";
let searchStudentName = "";

async function init() {
    const template = document.getElementById("phuhuynh-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phuhuynh-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Phụ huynh");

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
        const form = document.getElementById("phForm");
        if (form) {
            form.onsubmit = savePhuHuynh;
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
            searchFullName = document.getElementById("searchFullName")?.value || "";
            searchStudentMssv = document.getElementById("searchStudentMssv")?.value || "";
            searchStudentName = document.getElementById("searchStudentName")?.value || "";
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

async function loadData() {
    try {
        showLoading();

        const params = {
            page: currentPage,
            size: pageSize,
            sortBy: sortBy,
            sortDir: sortDir
        };

        if (searchFullName) params.searchFullName = searchFullName;
        if (searchStudentMssv) params.studentMssv = searchStudentMssv;
        if (searchStudentName) params.studentName = searchStudentName;

        const response = await api.getWithParams("/phu-huynh/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("phuhuynh-list-body");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;

        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;
        }

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 5 : 4;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có phụ huynh nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(ph => {
            const actionButtons = `
                <button onclick="window.viewDetail(${ph.maPh})" class="btn-view">👁️ Chi tiết</button>
                ${isUserAdmin ? `
                    <button onclick="window.editPhuHuynh(${ph.maPh})" class="btn-edit">✏️ Sửa</button>
                    <button onclick="window.deletePhuHuynh(${ph.maPh})" class="btn-delete">🗑️ Xóa</button>
                ` : ''}
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>${escapeHtml(ph.maPh)}</b></td>
                    <td style="padding:12px">${escapeHtml(ph.fullName)}</td>
                    <td style="padding:12px">${ph.soCon || 0}</td>
                    <td style="padding:12px">${escapeHtml(ph.danhSachCon || '---')}</td>
                    <td style="padding:12px; text-align:center">${actionButtons}</td>
                </td>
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
    document.getElementById("modalTitle").innerText = "Thêm phụ huynh mới";
    document.getElementById("phForm").reset();
    document.getElementById("phModal").style.display = "flex";
}

window.editPhuHuynh = async (id) => {
    if (!isUserAdmin) return;
    try {
        const ph = await api.get(`/phu-huynh/${id}`);
        isEditMode = true;
        editId = id;
        document.getElementById("modalTitle").innerText = "Cập nhật phụ huynh #" + ph.maPh;
        document.getElementById("fullName").value = ph.fullName || "";
        document.getElementById("diaChi").value = ph.diaChi || "";
        document.getElementById("ngheNghiep").value = ph.ngheNghiep || "";
        document.getElementById("studentMssvs").value = (ph.students || []).map(s => s.mssv).join(", ");
        document.getElementById("soDienThoais").value = (ph.soDienThoais || []).join(", ");
        document.getElementById("phModal").style.display = "flex";
    } catch (err) {
        showError(err.message);
    }
};

window.viewDetail = async (id) => {
    try {
        showLoading();
        const ph = await api.get(`/phu-huynh/${id}`);

        const detailContent = document.getElementById("detailContent");
        if (detailContent) {
            let conHtml = '';
            if (ph.students && ph.students.length > 0) {
                conHtml = `
                    <div style="margin-top: 15px;">
                        <h4>📋 Danh sách con</h4>
                        <table style="width:100%; border-collapse:collapse;">
                            <thead><tr><th style="text-align:left">MSSV</th><th style="text-align:left">Họ tên</th><th style="text-align:left">Lớp</th><th style="text-align:left">Phòng</th></tr></thead>
                            <tbody>
                                ${ph.students.map(s => `
                                    <tr><td>${escapeHtml(s.mssv)}</td><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.className)}</td><td>${escapeHtml(s.tenPhong || '---')}</td></tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            }

            detailContent.innerHTML = `
                <div class="detail-info">
                    <p><strong>Mã phụ huynh:</strong> ${ph.maPh}</p>
                    <p><strong>Họ tên:</strong> ${escapeHtml(ph.fullName)}</p>
                    <p><strong>Địa chỉ:</strong> ${escapeHtml(ph.diaChi || '---')}</p>
                    <p><strong>Nghề nghiệp:</strong> ${escapeHtml(ph.ngheNghiep || '---')}</p>
                    <p><strong>Số điện thoại:</strong> ${(ph.soDienThoais || []).join(", ") || '---'}</p>
                    <p><strong>Số con:</strong> ${ph.students?.length || 0}</p>
                </div>
                ${conHtml}
            `;
        }

        document.getElementById("detailModalTitle").innerText = `Chi tiết phụ huynh #${ph.maPh}`;
        document.getElementById("detailModal").style.display = "flex";
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

async function savePhuHuynh(e) {
    e.preventDefault();
    if (!isUserAdmin) return;

    const formData = {
        fullName: document.getElementById("fullName").value,
        diaChi: document.getElementById("diaChi").value,
        ngheNghiep: document.getElementById("ngheNghiep").value,
        studentMssvs: document.getElementById("studentMssvs").value.split(",").map(s => s.trim()).filter(s => s),
        soDienThoais: document.getElementById("soDienThoais").value.split(",").map(s => s.trim()).filter(s => s)
    };

    try {
        showLoading();
        if (isEditMode && editId) {
            await api.put(`/phu-huynh/${editId}`, formData);
            showSuccess("Cập nhật phụ huynh thành công!");
        } else {
            await api.post("/phu-huynh", formData);
            showSuccess("Thêm phụ huynh thành công!");
        }
        window.closeModal();
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

window.deletePhuHuynh = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa phụ huynh này? Sẽ không thể khôi phục!")) return;
    try {
        showLoading();
        await api.delete(`/phu-huynh/${id}`);
        showSuccess("Đã xóa phụ huynh!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.closeModal = function() {
    const modal = document.getElementById("phModal");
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