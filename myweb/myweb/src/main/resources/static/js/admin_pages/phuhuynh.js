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
            tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:20px">Không có phụ huynh nào</td></tr>`;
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
    document.getElementById("modalTitle").innerText = "Thêm phụ huynh mới";
    document.getElementById("phForm").reset();
    document.getElementById("maPh").disabled = false;
    document.getElementById("maPh").value = "";
    document.getElementById("phPanel").style.display = "block";
    document.getElementById("detailPanel").style.display = "none";
}

window.editPhuHuynh = async (id) => {
    if (!isUserAdmin) return;
    try {
        const ph = await api.get(`/phu-huynh/${id}`);
        isEditMode = true;
        editId = id;
        document.getElementById("modalTitle").innerText = "Cập nhật phụ huynh #" + ph.maPh;
        document.getElementById("maPh").value = ph.maPh;
        document.getElementById("maPh").disabled = true;
        document.getElementById("fullName").value = ph.fullName || "";
        document.getElementById("diaChi").value = ph.diaChi || "";
        document.getElementById("ngheNghiep").value = ph.ngheNghiep || "";
        document.getElementById("soDienThoais").value = (ph.soDienThoais || []).join(", ");
        document.getElementById("phPanel").style.display = "block";
        document.getElementById("detailPanel").style.display = "none";
    } catch (err) {
        showError(err.message);
    }
};

window.viewDetail = async (id) => {
    try {
        showLoading();
        const ph = await api.get(`/phu-huynh/${id}`);
        
        // Lấy danh sách sinh viên chưa có phụ huynh
        const availableStudents = await api.get("/students/availablePhuHuynh/list");
        
        const detailContent = document.getElementById("detailContent");
        const studentsContent = document.getElementById("studentsContent");
        
        if (!detailContent || !studentsContent) return;
        
        // Tab thông tin
        detailContent.innerHTML = `
            <div class="detail-info">
                <p><strong>Mã phụ huynh:</strong> ${ph.maPh}</p>
                <p><strong>Họ tên:</strong> ${escapeHtml(ph.fullName)}</p>
                <p><strong>Địa chỉ:</strong> ${escapeHtml(ph.diaChi || '---')}</p>
                <p><strong>Nghề nghiệp:</strong> ${escapeHtml(ph.ngheNghiep || '---')}</p>
                <p><strong>Số điện thoại:</strong> ${(ph.soDienThoais || []).join(", ") || '---'}</p>
            </div>
        `;
        
        // Tab quản lý con
        let studentsHtml = `
            <div style="margin-bottom: 15px; display: flex; gap: 10px; align-items: center;">
                <select id="selectStudentToAdd" style="flex:1; padding:8px; border:1px solid #ddd; border-radius:4px;">
                    <option value="">-- Chọn sinh viên để thêm làm con --</option>
                    ${availableStudents.map(s => `<option value="${s.mssv}">${escapeHtml(s.name)} (MSSV: ${s.mssv}) - ${escapeHtml(s.className)}</option>`).join('')}
                </select>
                <button onclick="window.addStudentToPhuHuynh(${ph.maPh})" class="btn-primary" style="padding:8px 15px;">➕ Thêm con</button>
            </div>
            <div style="max-height: 400px; overflow-y: auto;">
                <table style="width:100%; border-collapse:collapse;">
                    <thead><tr><th>MSSV</th><th>Họ tên</th><th>Lớp</th><th>Phòng</th><th style="text-align:center">Thao tác</th></tr></thead>
                    <tbody id="studentsInPhBody">
                        ${ph.students && ph.students.length ? ph.students.map(s => `
                            <tr>
                                <td>${s.mssv}</td>
                                <td>${escapeHtml(s.name)}</td>
                                <td>${escapeHtml(s.className)}</td>
                                <td>${escapeHtml(s.tenPhong || '---')}</td>
                                <td style="text-align:center"><button onclick="window.removeStudentFromPhuHuynh(${ph.maPh}, '${s.mssv}')" style="color:#e74c3c; background:none; border:none; cursor:pointer">❌ Gỡ</button></td>
                            </tr>
                        `).join('') : '<tr><td colspan="5" style="text-align:center">Chưa có con nào</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
        studentsContent.innerHTML = studentsHtml;
        
        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("phPanel").style.display = "none";
        
        // Tab switching
        const tabInfo = document.getElementById("tabInfo");
        const tabStudents = document.getElementById("tabStudents");
        
        if (tabInfo && tabStudents) {
            tabInfo.onclick = () => {
                tabInfo.classList.add("active");
                tabStudents.classList.remove("active");
                detailContent.style.display = "block";
                studentsContent.style.display = "none";
            };
            tabStudents.onclick = () => {
                tabStudents.classList.add("active");
                tabInfo.classList.remove("active");
                detailContent.style.display = "none";
                studentsContent.style.display = "block";
            };
        }
        
        detailContent.style.display = "block";
        studentsContent.style.display = "none";
        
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

window.addStudentToPhuHuynh = async (phId) => {
    const studentMssv = document.getElementById("selectStudentToAdd")?.value;
    if (!studentMssv) return showError("Chọn sinh viên để thêm");
    try {
        showLoading();
        await api.post(`/phu-huynh/${phId}/add-student/${studentMssv}`);
        showSuccess("Đã thêm con");
        window.closeDetailModal();
        await window.viewDetail(phId);
        await loadData();
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
};

window.removeStudentFromPhuHuynh = async (phId, mssv) => {
    if (!confirm("Gỡ sinh viên này khỏi phụ huynh?")) return;
    try {
        showLoading();
        await api.delete(`/phu-huynh/${phId}/remove-student/${mssv}`);
        showSuccess("Đã gỡ con");
        window.closeDetailModal();
        await window.viewDetail(phId);
        await loadData();
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
};

async function savePhuHuynh(e) {
    e.preventDefault();
    if (!isUserAdmin) return;

    const formData = {
        maPh: document.getElementById("maPh").value ? Number(document.getElementById("maPh").value) : null,
        fullName: document.getElementById("fullName").value,
        diaChi: document.getElementById("diaChi").value,
        ngheNghiep: document.getElementById("ngheNghiep").value,
        soDienThoais: document.getElementById("soDienThoais").value.split(",").map(s => s.trim()).filter(s => s)
    };

    if (!formData.maPh) {
        showError("Vui lòng nhập mã phụ huynh");
        return;
    }
    if (!formData.fullName) {
        showError("Vui lòng nhập họ tên");
        return;
    }

    try {
        showLoading();
        if (isEditMode && editId) {
            delete formData.maPh;
            await api.put(`/phu-huynh/${editId}`, formData);
            showSuccess("Cập nhật phụ huynh thành công!");
        } else {
            await api.post("/phu-huynh", formData);
            showSuccess("Thêm phụ huynh thành công!");
        }
        window.closeModal();
        await loadData();
    } catch (err) {
        let errorMsg = err.message;
        if (errorMsg.includes("exists") || errorMsg.includes("Duplicate")) {
            errorMsg = "Mã phụ huynh đã tồn tại!";
        }
        showError("Lỗi: " + errorMsg);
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
    const panel = document.getElementById("phPanel");
    if (panel) panel.style.display = "none";
};

window.closeDetailModal = function() {
    const panel = document.getElementById("detailPanel");
    if (panel) panel.style.display = "none";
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