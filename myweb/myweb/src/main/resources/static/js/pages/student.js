import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, getUsername } from "../layout.js";

const isUserAdmin = isAdmin();
const currentUsername = getUsername();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "mssv";
let sortDir = "asc";

let searchName = "";
let searchMssv = "";
let maPhong = "";
let trangThai = "";

let currentStudent = null;
let currentMode = "view"; // view, edit, changepwd

async function init() {
    const template = document.getElementById("student-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #student-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Sinh viên");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadStudents();
        
        // Thêm panel chi tiết sau bảng
        const detailPanel = document.createElement('div');
        detailPanel.id = 'detailPanel';
        detailPanel.className = 'detail-panel';
        detailPanel.style.display = 'none';
        container.appendChild(detailPanel);
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = () => alert("Chức năng thêm sinh viên");
        }
    }

    const searchBtn = document.getElementById("btnSearch");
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
        btnPrevPage.onclick = () => {
            if (currentPage > 0) {
                currentPage--;
                loadStudents();
            }
        };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => {
            if (currentPage < totalPages - 1) {
                currentPage++;
                loadStudents();
            }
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
            loadStudents();
        };
    });
}

async function loadStudents() {
    try {
        showLoading();

        searchName = document.getElementById("searchName")?.value || "";
        searchMssv = document.getElementById("searchMssv")?.value || "";
        maPhong = document.getElementById("filterRoom")?.value || "";
        trangThai = document.getElementById("filterStatus")?.value || "";

        const params = {
            page: currentPage,
            size: pageSize,
            sortBy: sortBy,
            sortDir: sortDir
        };

        if (searchName) params.searchName = searchName;
        if (searchMssv) params.searchMssv = searchMssv;
        if (maPhong) params.maPhong = parseInt(maPhong);
        if (trangThai) params.trangThai = trangThai;

        const result = await api.getWithParams("/students", params);
        totalPages = result.totalPages || 0;

        const tbody = document.getElementById("student-list-body");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;
        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${result.content?.length || 0} bản ghi)`;
        }

        if (!result.content || result.content.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px">Không có dữ liệu<\/td><\/tr>`;
            return;
        }

        tbody.innerHTML = result.content.map(student => {
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>${escapeHtml(student.mssv)}<\/b><\/td>
                    <td style="padding:12px">${escapeHtml(student.name || '')}<\/td>
                    <td style="padding:12px">${escapeHtml(student.className || 'N/A')}<\/td>
                    <td style="padding:12px">${student.maPhong ? escapeHtml(student.maPhong) : 'Chưa xếp'}<\/td>
                    <td class="action-buttons">
                        <button onclick="window.viewStudentDetail('${student.mssv}')" class="btn-view">👁️ Chi tiết<\/button>
                        ${isUserAdmin ? `<button onclick="window.deleteStudent('${student.mssv}')" class="btn-delete">🗑️ Xóa<\/button>` : ''}
                    <\/td>
                 <\/tr>
            `;
        }).join("");
        
        // Ẩn panel chi tiết khi tải lại danh sách
        const detailPanel = document.getElementById('detailPanel');
        if (detailPanel) detailPanel.style.display = 'none';
        currentStudent = null;
        
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally {
        hideLoading();
    }
}

async function performSearch() {
    currentPage = 0;
    await loadStudents();
}

function clearFilter() {
    const ids = ["searchName", "searchMssv", "filterRoom", "filterStatus"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    currentPage = 0;
    loadStudents();
}

// ========== HIỂN THỊ CHI TIẾT TRONG PANEL ==========
window.viewStudentDetail = async (mssv) => {
    try {
        showLoading();
        currentStudent = await api.get(`/students/${mssv}`);
        
        const detailPanel = document.getElementById('detailPanel');
        if (!detailPanel) return;
        
        const canEdit = isUserAdmin || (mssv === currentUsername);
        
        // Chế độ xem
        currentMode = "view";
        renderViewMode();
        
        detailPanel.style.display = 'block';
        
        // Cuộc đến panel chi tiết
        detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

function renderViewMode() {
    const detailPanel = document.getElementById('detailPanel');
    if (!detailPanel || !currentStudent) return;
    
    const canEdit = isUserAdmin || (currentStudent.mssv === currentUsername);
    
    detailPanel.innerHTML = `
        <div class="detail-header">
            <h3>📋 Chi tiết sinh viên</h3>
            <div class="detail-actions">
                ${canEdit ? `<button id="btnShowEditForm" class="btn-edit-info">✏️ Sửa thông tin</button>` : ''}
                ${canEdit ? `<button id="btnShowChangePwdForm" class="btn-change-pwd">🔑 Đổi mật khẩu</button>` : ''}
                <button id="btnCloseDetail" class="btn-close-detail">✖️ Đóng</button>
            </div>
        </div>
        <div class="detail-info">
            <p><strong>Mã số sinh viên:</strong> ${escapeHtml(currentStudent.mssv)}</p>
            <p><strong>Họ tên:</strong> ${escapeHtml(currentStudent.name)}</p>
            <p><strong>Lớp:</strong> ${escapeHtml(currentStudent.className)}</p>
            <p><strong>Ngày sinh:</strong> ${currentStudent.userDate || 'N/A'}</p>
            <p><strong>Giới tính:</strong> ${escapeHtml(currentStudent.userGender || 'N/A')}</p>
            <p><strong>Địa chỉ:</strong> ${escapeHtml(currentStudent.userAddress || 'N/A')}</p>
            <p><strong>Số điện thoại:</strong> ${escapeHtml(currentStudent.sdt || 'N/A')}</p>
            <p><strong>Email:</strong> ${escapeHtml(currentStudent.email || 'N/A')}</p>
            <p><strong>Phòng:</strong> ${currentStudent.maPhong ? escapeHtml(currentStudent.maPhong) : 'Chưa xếp'}</p>
        </div>
    `;
    
    // Gắn sự kiện
    const btnShowEditForm = document.getElementById('btnShowEditForm');
    if (btnShowEditForm) btnShowEditForm.onclick = () => renderEditMode();
    
    const btnShowChangePwdForm = document.getElementById('btnShowChangePwdForm');
    if (btnShowChangePwdForm) btnShowChangePwdForm.onclick = () => renderChangePwdMode();
    
    const btnCloseDetail = document.getElementById('btnCloseDetail');
    if (btnCloseDetail) btnCloseDetail.onclick = () => {
        document.getElementById('detailPanel').style.display = 'none';
        currentStudent = null;
    };
}

function renderEditMode() {
    const detailPanel = document.getElementById('detailPanel');
    if (!detailPanel || !currentStudent) return;
    
    currentMode = "edit";
    
    detailPanel.innerHTML = `
        <div class="detail-header">
            <h3>✏️ Sửa thông tin sinh viên</h3>
            <button id="btnBackToView" class="btn-close-detail">← Quay lại</button>
        </div>
        <form id="editInfoForm" class="edit-form">
            <div class="form-group">
                <label>Mã số sinh viên</label>
                <input type="text" id="editMssv" value="${escapeHtml(currentStudent.mssv)}" disabled style="background:#f0f0f0">
            </div>
            <div class="form-group">
                <label>Họ tên *</label>
                <input type="text" id="editName" value="${escapeHtml(currentStudent.name || '')}" required>
            </div>
            <div class="form-group">
                <label>Lớp *</label>
                <input type="text" id="editClassName" value="${escapeHtml(currentStudent.className || '')}" required>
            </div>
            <div class="form-group">
                <label>Ngày sinh</label>
                <input type="date" id="editUserDate" value="${currentStudent.userDate || ''}">
            </div>
            <div class="form-group">
                <label>Giới tính</label>
                <select id="editUserGender">
                    <option value="">-- Chọn --</option>
                    <option value="Nam" ${currentStudent.userGender === 'Nam' ? 'selected' : ''}>Nam</option>
                    <option value="Nữ" ${currentStudent.userGender === 'Nữ' ? 'selected' : ''}>Nữ</option>
                </select>
            </div>
            <div class="form-group">
                <label>Địa chỉ</label>
                <textarea id="editUserAddress" rows="2">${escapeHtml(currentStudent.userAddress || '')}</textarea>
            </div>
            <div class="form-group">
                <label>Số điện thoại</label>
                <input type="tel" id="editSdt" value="${escapeHtml(currentStudent.sdt || '')}" placeholder="0123456789">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="editEmail" value="${escapeHtml(currentStudent.email || '')}" placeholder="user@gmail.com">
            </div>
            <div class="form-actions">
                <button type="button" id="btnCancelEdit" class="btn-cancel">Hủy</button>
                <button type="submit" class="btn-save">Lưu thay đổi</button>
            </div>
        </form>
    `;
    
    const form = document.getElementById('editInfoForm');
    if (form) form.onsubmit = saveEditInfo;
    
    const btnBackToView = document.getElementById('btnBackToView');
    if (btnBackToView) btnBackToView.onclick = () => renderViewMode();
    
    const btnCancelEdit = document.getElementById('btnCancelEdit');
    if (btnCancelEdit) btnCancelEdit.onclick = () => renderViewMode();
}

function renderChangePwdMode() {
    const detailPanel = document.getElementById('detailPanel');
    if (!detailPanel || !currentStudent) return;
    
    currentMode = "changepwd";
    
    detailPanel.innerHTML = `
        <div class="detail-header">
            <h3>🔑 Đổi mật khẩu</h3>
            <button id="btnBackToView" class="btn-close-detail">← Quay lại</button>
        </div>
        <form id="changePwdForm" class="change-pwd-form">
            <div class="form-group">
                <label>Mật khẩu hiện tại</label>
                <input type="password" id="currentPassword" placeholder="Nhập mật khẩu hiện tại" required>
            </div>
            <div class="form-group">
                <label>Mật khẩu mới</label>
                <input type="password" id="newPassword" placeholder="Nhập mật khẩu mới" required>
                <small>Mật khẩu phải có ít nhất 6 ký tự</small>
            </div>
            <div class="form-group">
                <label>Xác nhận mật khẩu mới</label>
                <input type="password" id="confirmNewPassword" placeholder="Nhập lại mật khẩu mới" required>
            </div>
            <div class="form-actions">
                <button type="button" id="btnCancelChangePwd" class="btn-cancel">Hủy</button>
                <button type="submit" class="btn-save">Cập nhật mật khẩu</button>
            </div>
        </form>
    `;
    
    const form = document.getElementById('changePwdForm');
    if (form) form.onsubmit = handleChangePassword;
    
    const btnBackToView = document.getElementById('btnBackToView');
    if (btnBackToView) btnBackToView.onclick = () => renderViewMode();
    
    const btnCancelChangePwd = document.getElementById('btnCancelChangePwd');
    if (btnCancelChangePwd) btnCancelChangePwd.onclick = () => renderViewMode();
}

// Lưu thông tin sửa
async function saveEditInfo(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('editName').value,
        className: document.getElementById('editClassName').value,
        userDate: document.getElementById('editUserDate').value || null,
        userGender: document.getElementById('editUserGender').value || null,
        userAddress: document.getElementById('editUserAddress').value || null,
        sdt: document.getElementById('editSdt').value || null,
        email: document.getElementById('editEmail').value || null
    };
    
    if (!formData.name || !formData.className) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    
    try {
        showLoading();
        await api.put(`/students/${currentStudent.mssv}`, formData);
        showSuccess("Cập nhật thông tin thành công!");
        
        // Reload lại chi tiết
        await window.viewStudentDetail(currentStudent.mssv);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

// Đổi mật khẩu
async function handleChangePassword(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword')?.value;
    const newPassword = document.getElementById('newPassword')?.value;
    const confirmPassword = document.getElementById('confirmNewPassword')?.value;
    
    if (!currentPassword) {
        showError("Vui lòng nhập mật khẩu hiện tại");
        return;
    }
    
    if (!newPassword) {
        showError("Vui lòng nhập mật khẩu mới");
        return;
    }
    
    if (newPassword.length < 6) {
        showError("Mật khẩu mới phải có ít nhất 6 ký tự");
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showError("Mật khẩu xác nhận không khớp");
        return;
    }
    
    try {
        showLoading();
        
        if (isUserAdmin && currentStudent.mssv !== currentUsername) {
            await api.put(`/students/${currentStudent.mssv}/reset-password`, { password: newPassword });
            showSuccess(`Đã reset mật khẩu cho sinh viên ${currentStudent.mssv} thành công!`);
        } else {
            await api.put("/students/change-password", {
                oldPassword: currentPassword,
                newPassword: newPassword
            });
            showSuccess("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
            setTimeout(() => {
                localStorage.clear();
                window.location.href = "/login.html";
            }, 1500);
            return;
        }
        
        renderViewMode();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

window.deleteStudent = async (mssv) => {
    if (!confirm(`Bạn có chắc muốn xóa sinh viên ${mssv}?`)) return;
    try {
        showLoading();
        await api.delete(`/students/${mssv}`);
        showSuccess("Xóa sinh viên thành công!");
        await loadStudents();
        
        // Đóng panel chi tiết nếu đang mở
        const detailPanel = document.getElementById('detailPanel');
        if (detailPanel) detailPanel.style.display = 'none';
        currentStudent = null;
    } catch (err) {
        showError("Lỗi khi xóa: " + err.message);
    } finally {
        hideLoading();
    }
};

function escapeHtml(text) {
    if (!text) return '';
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

init();