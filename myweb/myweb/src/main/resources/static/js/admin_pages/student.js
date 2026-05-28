import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, getUsername } from "../layout.js";

const isUserAdmin = isAdmin();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "mssv";
let sortDir = "asc";

let searchName = "";
let searchMssv = "";
let searchIdRoom = "";
let searchClass = "";

let currentStudent = null;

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
    }
}

function initEvents() {
    const btnAdd = document.getElementById("btnOpenAdd");
    if (btnAdd) btnAdd.onclick = openAddPanel;

    const searchBtn = document.getElementById("btnSearch");
    if (searchBtn) searchBtn.onclick = performSearch;

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) btnClearFilter.onclick = clearFilter;

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadStudents(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadStudents(); } };

    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadStudents();
        };
    });
    
    const btnCloseAddPanel = document.getElementById("btnCloseAddPanel");
    if (btnCloseAddPanel) btnCloseAddPanel.onclick = closeAddPanel;
    
    const btnCancelAdd = document.getElementById("btnCancelAdd");
    if (btnCancelAdd) btnCancelAdd.onclick = closeAddPanel;
    
    const addForm = document.getElementById("addStudentForm");
    if (addForm) addForm.onsubmit = saveNewStudent;
}

function openAddPanel() {
    document.getElementById("detailPanel").style.display = "none";
    currentStudent = null;
    document.getElementById("addStudentForm").reset();
    document.getElementById("addPanel").style.display = "block";
    document.getElementById("addPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeAddPanel() {
    document.getElementById("addPanel").style.display = "none";
}

async function saveNewStudent(e) {
    e.preventDefault();
    const studentData = {
        mssv: document.getElementById("addMssv").value,
        name: document.getElementById("addName").value,
        className: document.getElementById("addClassName").value,
        userDate: document.getElementById("addUserDate").value || null,
        userGender: document.getElementById("addUserGender").value || null,
        userAddress: document.getElementById("addUserAddress").value || null,
        sdt: document.getElementById("addSdt").value || null,
        email: document.getElementById("addEmail").value || null,
        password: document.getElementById("addPassword").value || null,
    };
    if (!studentData.mssv || !studentData.name || !studentData.className) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    try {
        showLoading();
        await api.post("/students", studentData);
        showSuccess("Thêm sinh viên thành công!");
        closeAddPanel();
        await loadStudents();
        await window.viewStudentDetail(studentData.mssv);
    } catch (err) {
        let errorMsg = err.message;
        if (errorMsg.includes("STUDENT_ID_EXISTS")) errorMsg = "Mã số sinh viên đã tồn tại!";
        else if (errorMsg.includes("Email")) errorMsg = "Email đã được sử dụng!";
        else if (errorMsg.includes("Số điện thoại")) errorMsg = "Số điện thoại đã được sử dụng!";
        showError("Lỗi: " + errorMsg);
    } finally { hideLoading(); }
}

async function loadStudents() {
    try {
        showLoading();
        searchName = document.getElementById("searchName")?.value || "";
        searchMssv = document.getElementById("searchMssv")?.value || "";
        searchIdRoom = document.getElementById("searchIdRoom")?.value || "";
        searchClass = document.getElementById("searchClass")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchName) params.searchName = searchName;
        if (searchMssv) params.searchMssv = searchMssv;
        if (searchIdRoom) params.searchIdRoom = parseInt(searchIdRoom);
        if (searchClass) params.searchClass = searchClass;

        const result = await api.getWithParams("/students", params);
        totalPages = result.totalPages || 0;

        const tbody = document.getElementById("student-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("student-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${result.content?.length || 0} bản ghi)`;

        if (!result.content || result.content.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px">Không có dữ liệu</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        result.content.forEach(student => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".student-mssv").textContent = escapeHtml(student.mssv);
            row.querySelector(".student-name").textContent = escapeHtml(student.name || '');
            row.querySelector(".student-class").textContent = escapeHtml(student.className || 'N/A');
            row.querySelector(".student-room").textContent = student.maPhong ? escapeHtml(student.maPhong) : 'Chưa xếp';
            const btnView = row.querySelector(".btn-view");
            btnView.onclick = () => window.viewStudentDetail(student.mssv);
            const btnDelete = row.querySelector(".btn-delete");
            btnDelete.style.display = "inline-block";
            btnDelete.onclick = () => window.deleteStudent(student.mssv);
            tbody.appendChild(row);
        });
        
        const detailPanel = document.getElementById('detailPanel');
        if (detailPanel && detailPanel.style.display !== 'none') {
            detailPanel.style.display = 'none';
            currentStudent = null;
        }
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally { hideLoading(); }
}

async function performSearch() { currentPage = 0; await loadStudents(); }

function clearFilter() {
    ["searchName", "searchMssv", "searchIdRoom", "searchClass"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    currentPage = 0; loadStudents();
}

window.viewStudentDetail = async (mssv) => {
    try {
        showLoading();
        currentStudent = await api.get(`/students/${mssv}`);
        document.getElementById('addPanel').style.display = 'none';
        const detailPanel = document.getElementById('detailPanel');
        if (!detailPanel) return;
        renderViewMode();
        detailPanel.style.display = 'block';
        detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally { hideLoading(); }
};

function renderViewMode() {
    const detailPanel = document.getElementById('detailPanel');
    const template = document.getElementById('detailViewTemplate');
    const clone = template.content.cloneNode(true);
    
    detailPanel.innerHTML = '';
    detailPanel.appendChild(clone);
    
    detailPanel.querySelector('.view-mssv').textContent = escapeHtml(currentStudent.mssv);
    detailPanel.querySelector('.view-name').textContent = escapeHtml(currentStudent.name);
    detailPanel.querySelector('.view-class').textContent = escapeHtml(currentStudent.className);
    detailPanel.querySelector('.view-birth').textContent = currentStudent.userDate || 'N/A';
    detailPanel.querySelector('.view-gender').textContent = escapeHtml(currentStudent.userGender || 'N/A');
    detailPanel.querySelector('.view-address').textContent = escapeHtml(currentStudent.userAddress || 'N/A');
    detailPanel.querySelector('.view-phone').textContent = escapeHtml(currentStudent.sdt || 'N/A');
    detailPanel.querySelector('.view-email').textContent = escapeHtml(currentStudent.email || 'N/A');
    detailPanel.querySelector('.view-room').textContent = currentStudent.maPhong ? escapeHtml(currentStudent.maPhong) : 'Chưa xếp';
    
    detailPanel.querySelector('.btn-show-edit').onclick = () => renderEditMode();
    detailPanel.querySelector('.btn-show-changepwd').onclick = () => renderChangePwdMode();
    detailPanel.querySelector('.btn-close-detail').onclick = () => {
        document.getElementById('detailPanel').style.display = 'none';
        currentStudent = null;
    };
    // Load parents for this student and setup add/remove controls
    loadParentsForStudent(currentStudent.mssv);
}

async function loadParentsForStudent(mssv) {
    try {
        showLoading();
        const res = await api.getWithParams('/phu-huynh/search', { studentMssv: mssv, page: 0, size: 100 });
        const parents = res.content || [];
        const parentsList = document.getElementById('parentsList');
        const addControls = document.getElementById('addParentControls');
        const select = document.getElementById('selectParentToAdd');

        if (!parentsList) return;

        if (parents.length === 0) {
            parentsList.innerHTML = '<p>Chưa có phụ huynh liên kết</p>'; 
        } else {
            parentsList.innerHTML = `<ul style="padding-left:16px;">
                    ${parents.map(p => `<li style="margin-bottom:6px">${escapeHtml(p.fullName)} (Mã: ${p.maPh}) ${isUserAdmin ? `<button onclick="window.removeParentFromStudent(${p.maPh}, '${mssv}')" style="margin-left:8px; color:#e74c3c; background:none; border:none; cursor:pointer">❌ Gỡ</button>` : ''}</li>`).join('')}
            </ul>`;
        }

        // Populate select with all parents to allow adding
        if (isUserAdmin && select && addControls) {
            const all = await api.getWithParams('/phu-huynh', { page: 0, size: 200 });
            const allParents = all.content || [];
            // filter out already linked
            const linkedIds = new Set(parents.map(p => p.maPh));
            select.innerHTML = `<option value="">-- Chọn phụ huynh để thêm --</option>` + allParents.filter(p => !linkedIds.has(p.maPh)).map(p => `<option value="${p.maPh}">${escapeHtml(p.fullName)} (Mã ${p.maPh})</option>`).join('');
            addControls.style.display = allParents.length ? 'flex' : 'none';
            const btn = document.getElementById('btnAddParent');
            if (btn) btn.onclick = () => addParentToStudent(mssv);
        }
    } catch (err) {
        showError('Lỗi tải phụ huynh: ' + err.message);
    } finally {
        hideLoading();
    }
}

window.addParentToStudent = async function(mssv) {
    return addParentToStudent(mssv);
};

async function addParentToStudent(mssv) {
    const select = document.getElementById('selectParentToAdd');
    const parentId = select?.value;
    if (!parentId) return showError('Chọn phụ huynh để thêm');
    try {
        showLoading();
        await api.post(`/phu-huynh/${parentId}/add-student/${mssv}`);
        showSuccess('Đã thêm phụ huynh cho sinh viên');
        await loadParentsForStudent(mssv);
    } catch (err) {
        showError('Lỗi khi thêm phụ huynh: ' + err.message);
    } finally { hideLoading(); }
}

window.removeParentFromStudent = async function(parentId, mssv) {
    if (!confirm('Gỡ phụ huynh này khỏi sinh viên?')) return;
    try {
        showLoading();
        await api.delete(`/phu-huynh/${parentId}/remove-student/${mssv}`);
        showSuccess('Đã gỡ phụ huynh');
        await loadParentsForStudent(mssv);
    } catch (err) {
        showError('Lỗi khi gỡ phụ huynh: ' + err.message);
    } finally { hideLoading(); }
};

function renderEditMode() {
    const detailPanel = document.getElementById('detailPanel');
    const template = document.getElementById('detailEditTemplate');
    const clone = template.content.cloneNode(true);
    
    detailPanel.innerHTML = '';
    detailPanel.appendChild(clone);
    
    detailPanel.querySelector('.edit-mssv').value = currentStudent.mssv;
    detailPanel.querySelector('.edit-name').value = currentStudent.name || '';
    detailPanel.querySelector('.edit-class').value = currentStudent.className || '';
    detailPanel.querySelector('.edit-birth').value = currentStudent.userDate || '';
    detailPanel.querySelector('.edit-gender').value = currentStudent.userGender || '';
    detailPanel.querySelector('.edit-address').value = currentStudent.userAddress || '';
    detailPanel.querySelector('.edit-phone').value = currentStudent.sdt || '';
    detailPanel.querySelector('.edit-email').value = currentStudent.email || '';
    
    const form = detailPanel.querySelector('#editInfoForm');
    form.onsubmit = saveEditInfo;
    
    detailPanel.querySelector('.btn-back-to-view').onclick = () => renderViewMode();
    detailPanel.querySelector('.btn-cancel-edit').onclick = () => renderViewMode();
}

function renderChangePwdMode() {
    const detailPanel = document.getElementById('detailPanel');
    const template = document.getElementById('detailChangePwdTemplate');
    const clone = template.content.cloneNode(true);
    
    detailPanel.innerHTML = '';
    detailPanel.appendChild(clone);
    
    const form = detailPanel.querySelector('#changePwdForm');
    form.onsubmit = handleChangePassword;
    
    detailPanel.querySelector('.btn-back-to-view').onclick = () => renderViewMode();
    detailPanel.querySelector('.btn-cancel-change-pwd').onclick = () => renderViewMode();
}

async function saveEditInfo(e) {
    e.preventDefault();
    const form = e.target;
    const formData = {
        name: form.querySelector('.edit-name').value,
        className: form.querySelector('.edit-class').value,
        userDate: form.querySelector('.edit-birth').value || null,
        userGender: form.querySelector('.edit-gender').value || null,
        userAddress: form.querySelector('.edit-address').value || null,
        sdt: form.querySelector('.edit-phone').value || null,
        email: form.querySelector('.edit-email').value || null
    };
    
    if (!formData.name || !formData.className) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    try {
        showLoading();
        await api.put(`/students/${currentStudent.mssv}`, formData);
        showSuccess("Cập nhật thông tin thành công!");
        await window.viewStudentDetail(currentStudent.mssv);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function handleChangePassword(e) {
    e.preventDefault();
    const form = e.target;
    const currentPassword = form.querySelector('.current-password').value;
    const newPassword = form.querySelector('.new-password').value;
    const confirmPassword = form.querySelector('.confirm-password').value;
    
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
        await api.put("/students/change-password", { oldPassword: currentPassword, newPassword });
        showSuccess("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
        setTimeout(() => {
            localStorage.clear();
            window.location.href = "/login.html";
        }, 1500);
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
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();