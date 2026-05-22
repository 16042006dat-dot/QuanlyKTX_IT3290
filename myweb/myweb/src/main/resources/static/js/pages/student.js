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
let searchIdRoom = "";
let searchClass = "";

let currentStudent = null;
let currentMode = "view";

async function init() {
    const template = document.getElementById("student-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #student-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    
    // Đổi title theo role
    const title = isUserAdmin ? "Quản lý Sinh viên" : "Thông tin của tôi";
    renderLayout(title);

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        
        if (isUserAdmin) {
            // ADMIN: hiển thị bảng danh sách
            await loadStudents();
        } else {
            // USER: ẩn các thành phần không cần thiết và hiển thị panel thông tin
            hideUserElements();
            await showMyInfo();
        }
    }
}

// ⭐ ẨN CÁC THÀNH PHẦN CHỈ DÀNH CHO ADMIN
function hideUserElements() {
    // Ẩn filter section
    const filterSection = document.querySelector(".filter-section");
    if (filterSection) filterSection.style.display = "none";
    
    // Ẩn bảng
    const tableContainer = document.querySelector(".table-container");
    if (tableContainer) tableContainer.style.display = "none";
    
    // Ẩn phân trang
    const pagination = document.querySelector(".pagination");
    if (pagination) pagination.style.display = "none";
    
    // Ẩn nút thêm sinh viên
    const btnAdd = document.getElementById("btnOpenAdd");
    if (btnAdd) btnAdd.style.display = "none";
}

// ⭐ HIỂN THỊ THÔNG TIN CỦA SINH VIÊN HIỆN TẠI (USER)
async function showMyInfo() {
    try {
        showLoading();
        
        // Lấy thông tin sinh viên theo username
        const student = await api.get(`/students/${currentUsername}`);
        currentStudent = student;
        
        // Tạo panel chi tiết
        const detailPanel = document.getElementById('detailPanel');
        if (!detailPanel) return;
        
        // Hiển thị panel chi tiết (chế độ xem)
        renderViewModeForUser();
        detailPanel.style.display = 'block';
        
        // Ẩn panel thêm nếu có
        const addPanel = document.getElementById('addPanel');
        if (addPanel) addPanel.style.display = 'none';
        
    } catch (err) {
        showError("Lỗi tải thông tin: " + err.message);
    } finally {
        hideLoading();
    }
}

// ⭐ RENDER VIEW MODE CHO USER (không có nút đóng)
function renderViewModeForUser() {
    const detailPanel = document.getElementById('detailPanel');
    const template = document.getElementById('detailViewTemplate');
    const clone = template.content.cloneNode(true);
    
    detailPanel.innerHTML = '';
    detailPanel.appendChild(clone);
    
    // Điền dữ liệu
    detailPanel.querySelector('.view-mssv').textContent = escapeHtml(currentStudent.mssv);
    detailPanel.querySelector('.view-name').textContent = escapeHtml(currentStudent.name);
    detailPanel.querySelector('.view-class').textContent = escapeHtml(currentStudent.className);
    detailPanel.querySelector('.view-birth').textContent = currentStudent.userDate || 'N/A';
    detailPanel.querySelector('.view-gender').textContent = escapeHtml(currentStudent.userGender || 'N/A');
    detailPanel.querySelector('.view-address').textContent = escapeHtml(currentStudent.userAddress || 'N/A');
    detailPanel.querySelector('.view-phone').textContent = escapeHtml(currentStudent.sdt || 'N/A');
    detailPanel.querySelector('.view-email').textContent = escapeHtml(currentStudent.email || 'N/A');
    detailPanel.querySelector('.view-room').textContent = currentStudent.maPhong ? escapeHtml(currentStudent.maPhong) : 'Chưa xếp';
    
    // USER luôn có thể sửa và đổi mật khẩu
    const btnEdit = detailPanel.querySelector('.btn-show-edit');
    const btnChangePwd = detailPanel.querySelector('.btn-show-changepwd');
    const btnClose = detailPanel.querySelector('.btn-close-detail');
    
    if (btnEdit) btnEdit.style.display = 'inline-block';
    if (btnChangePwd) btnChangePwd.style.display = 'inline-block';
    if (btnClose) btnClose.style.display = 'none'; // Ẩn nút đóng cho user
    
    detailPanel.querySelector('.btn-show-edit').onclick = () => renderEditModeForUser();
    detailPanel.querySelector('.btn-show-changepwd').onclick = () => renderChangePwdModeForUser();
}

// ⭐ RENDER EDIT MODE CHO USER
function renderEditModeForUser() {
    const detailPanel = document.getElementById('detailPanel');
    const template = document.getElementById('detailEditTemplate');
    const clone = template.content.cloneNode(true);
    
    detailPanel.innerHTML = '';
    detailPanel.appendChild(clone);
    
    // Điền dữ liệu
    detailPanel.querySelector('.edit-mssv').value = currentStudent.mssv;
    detailPanel.querySelector('.edit-name').value = currentStudent.name || '';
    detailPanel.querySelector('.edit-class').value = currentStudent.className || '';
    detailPanel.querySelector('.edit-birth').value = currentStudent.userDate || '';
    detailPanel.querySelector('.edit-gender').value = currentStudent.userGender || '';
    detailPanel.querySelector('.edit-address').value = currentStudent.userAddress || '';
    detailPanel.querySelector('.edit-phone').value = currentStudent.sdt || '';
    detailPanel.querySelector('.edit-email').value = currentStudent.email || '';
    
    const form = detailPanel.querySelector('#editInfoForm');
    form.onsubmit = saveEditInfoForUser;
    
    detailPanel.querySelector('.btn-back-to-view').onclick = () => renderViewModeForUser();
    detailPanel.querySelector('.btn-cancel-edit').onclick = () => renderViewModeForUser();
}

// ⭐ RENDER CHANGE PASSWORD MODE CHO USER
function renderChangePwdModeForUser() {
    const detailPanel = document.getElementById('detailPanel');
    const template = document.getElementById('detailChangePwdTemplate');
    const clone = template.content.cloneNode(true);
    
    detailPanel.innerHTML = '';
    detailPanel.appendChild(clone);
    
    const form = detailPanel.querySelector('#changePwdForm');
    form.onsubmit = handleChangePasswordForUser;
    
    detailPanel.querySelector('.btn-back-to-view').onclick = () => renderViewModeForUser();
    detailPanel.querySelector('.btn-cancel-change-pwd').onclick = () => renderViewModeForUser();
}

// ⭐ SAVE EDIT INFO CHO USER
async function saveEditInfoForUser(e) {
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
        await showMyInfo();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

// ⭐ CHANGE PASSWORD CHO USER
async function handleChangePasswordForUser(e) {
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
        await api.put("/students/change-password", { 
            oldPassword: currentPassword, 
            newPassword: newPassword 
        });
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

function initEvents() {
    const btnAdd = document.getElementById("btnOpenAdd");
    if (btnAdd && isUserAdmin) {
        btnAdd.style.display = "block";
        btnAdd.onclick = openAddPanel;
    }

    const searchBtn = document.getElementById("btnSearch");
    if (searchBtn && isUserAdmin) {
        searchBtn.onclick = performSearch;
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter && isUserAdmin) {
        btnClearFilter.onclick = clearFilter;
    }

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage && isUserAdmin) {
        btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadStudents(); } };
    }
    if (btnNextPage && isUserAdmin) {
        btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadStudents(); } };
    }

    if (isUserAdmin) {
        document.querySelectorAll(".sortable").forEach(th => {
            th.onclick = () => {
                const field = th.getAttribute("data-sort");
                if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
                else { sortBy = field; sortDir = "asc"; }
                currentPage = 0;
                loadStudents();
            };
        });
    }
    
    const btnCloseAddPanel = document.getElementById("btnCloseAddPanel");
    if (btnCloseAddPanel) btnCloseAddPanel.onclick = closeAddPanel;
    
    const btnCancelAdd = document.getElementById("btnCancelAdd");
    if (btnCancelAdd) btnCancelAdd.onclick = closeAddPanel;
    
    const addForm = document.getElementById("addStudentForm");
    if (addForm) addForm.onsubmit = saveNewStudent;
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm sinh viên"); return; }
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
        if (searchIdRoom) params.maPhong = parseInt(searchIdRoom);
        if (searchClass) params.className = searchClass;

        const result = await api.getWithParams("/students", params);
        totalPages = result.totalPages || 0;

        const tbody = document.getElementById("student-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("student-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${result.content?.length || 0} bản ghi)`;

        if (!result.content || result.content.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px">Không có dữ liệu<\/td><\/tr>`;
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
            if (isUserAdmin) {
                const btnDelete = row.querySelector(".btn-delete");
                btnDelete.style.display = "inline-block";
                btnDelete.onclick = () => window.deleteStudent(student.mssv);
            }
            tbody.appendChild(row);
        });
        
        const detailPanel = document.getElementById('detailPanel');
        if (detailPanel && detailPanel.style.display !== 'none') {
            detailPanel.style.display = 'none';
            currentStudent = null;
        }
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally { hideLoading();
    }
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
    } finally { hideLoading();
    }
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
    
    const canEdit = isUserAdmin || (currentStudent.mssv === currentUsername);
    const btnEdit = detailPanel.querySelector('.btn-show-edit');
    const btnChangePwd = detailPanel.querySelector('.btn-show-changepwd');
    
    if (btnEdit) btnEdit.style.display = canEdit ? 'inline-block' : 'none';
    if (btnChangePwd) btnChangePwd.style.display = canEdit ? 'inline-block' : 'none';
    
    detailPanel.querySelector('.btn-show-edit').onclick = () => renderEditMode();
    detailPanel.querySelector('.btn-show-changepwd').onclick = () => renderChangePwdMode();
    detailPanel.querySelector('.btn-close-detail').onclick = () => {
        document.getElementById('detailPanel').style.display = 'none';
        currentStudent = null;
    };
}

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
        if (isUserAdmin && currentStudent.mssv !== currentUsername) {
            await api.put(`/students/${currentStudent.mssv}/reset-password`, { password: newPassword });
            showSuccess(`Đã reset mật khẩu cho sinh viên ${currentStudent.mssv} thành công!`);
        } else {
            await api.put("/students/change-password", { oldPassword: currentPassword, newPassword });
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