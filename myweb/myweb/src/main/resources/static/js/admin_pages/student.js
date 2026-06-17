import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, isQuanLy } from "../layout.js";
import { setupAddressSelect } from "../common/vn-address.js";

const isUserAdmin = isAdmin();
const isUserQuanLy = isQuanLy();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "studentId";
let sortDir = "asc";

let searchName = "";
let searchStudentId = "";
let searchRoomId = "";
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
    if (btnAdd) {
        // Chỉ Admin được tạo sinh viên mới; Quản lý chỉ xem/sửa SV trong tòa
        if (isUserAdmin) btnAdd.onclick = openAddPanel;
        else btnAdd.style.display = "none";
    }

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
    setupAddressSelect(document.getElementById("addProvince"), document.getElementById("addDistrict"), {});
    document.getElementById("addPanel").style.display = "block";
    document.getElementById("addPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeAddPanel() {
    document.getElementById("addPanel").style.display = "none";
}

async function saveNewStudent(e) {
    e.preventDefault();
    const v = id => { const el = document.getElementById(id); const t = el ? el.value.trim() : ""; return t === "" ? null : t; };
    const iv = id => { const t = v(id); return t == null ? null : parseInt(t, 10); };
    const studentData = {
        studentId: document.getElementById("addStudentId").value,
        fullName: document.getElementById("addName").value,
        className: document.getElementById("addClassName").value,
        birthDate: v("addBirthDate"),
        gender: v("addGender"),
        address: v("addAddress"),
        phone: v("addPhone"),
        email: v("addEmail"),
        password: v("addPassword"),

        idCard: v("addIdCard"),
        ethnicity: v("addEthnicity"),
        priorityGroup: v("addPriority"),
        major: v("addMajor"),
        majorCode: v("addMajorCode"),
        course: v("addCourse"),
        province: v("addProvince"),
        district: v("addDistrict"),
        ward: v("addWard"),
        contactInfo: v("addContactInfo"),
        fatherName: v("addFatherName"),
        fatherDate: v("addFatherDate"),
        fatherPhone: v("addFatherPhone"),
        fatherAddress: v("addFatherAddress"),
        motherName: v("addMotherName"),
        motherDate: v("addMotherDate"),
        motherPhone: v("addMotherPhone"),
        motherAddress: v("addMotherAddress"),
    };
    if (!studentData.studentId || !studentData.fullName || !studentData.className) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    try {
        showLoading();
        await api.post("/students", studentData);
        showSuccess("Thêm sinh viên thành công!");
        closeAddPanel();
        await loadStudents();
        await window.viewStudentDetail(studentData.studentId);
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
        searchStudentId = document.getElementById("searchStudentId")?.value || "";
        searchRoomId = document.getElementById("searchRoomId")?.value || "";
        searchClass = document.getElementById("searchClass")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchName) params.searchName = searchName;
        if (searchStudentId) params.searchStudentId = searchStudentId;
        if (searchRoomId) params.searchRoomId = parseInt(searchRoomId);
        if (searchClass) params.searchClass = searchClass;

        const result = await api.getWithParams("/students", params);
        totalPages = result.totalPages || 0;

        const tbody = document.getElementById("student-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("student-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${result.content?.length || 0} bản ghi)`;

        if (!result.content || result.content.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px">Không có dữ liệu</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        result.content.forEach(student => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".student-id").textContent = escapeHtml(student.studentId);
            row.querySelector(".student-name").textContent = escapeHtml(student.fullName || '');
            row.querySelector(".student-class").textContent = escapeHtml(student.className || 'N/A');
            row.querySelector(".student-room").textContent = student.roomId ? escapeHtml(student.roomId) : 'Chưa xếp';
            const btnView = row.querySelector(".btn-view");
            btnView.onclick = () => window.viewStudentDetail(student.studentId);
            const btnDelete = row.querySelector(".btn-delete");
            if (isUserAdmin) {
                btnDelete.style.display = "inline-block";
                btnDelete.onclick = () => window.deleteStudent(student.studentId);
            }
            renderAccStatus(row.querySelector(".student-acc-status"), student);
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

// Hiển thị badge trạng thái tài khoản; admin có thể bấm để bật/tắt
function renderAccStatus(cell, student) {
    if (!cell) return;
    const isActive = student.accountActive !== false; // null/undefined coi như đang hoạt động
    const text = isActive ? "Đang hoạt động" : "Tạm dừng";
    const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:currentColor;margin-right:7px;vertical-align:middle;box-shadow:0 0 0 2px rgba(255,255,255,.6)"></span>`;
    const bg = isActive ? "#e8f5e9" : "#fdecea";
    const color = isActive ? "#1e7e34" : "#c0392b";
    const border = isActive ? "#a5d6a7" : "#f1a9a0";
    const clickable = isUserAdmin;
    const tip = clickable ? (isActive ? "Nhấn để tạm dừng tài khoản" : "Nhấn để kích hoạt tài khoản") : "";
    cell.innerHTML = `<span class="acc-status-badge${clickable ? " acc-clickable" : ""}" title="${tip}" style="display:inline-flex;align-items:center;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:600;background:${bg};color:${color};border:1px solid ${border};transition:transform .18s ease, box-shadow .18s ease, filter .18s ease;${clickable ? "cursor:pointer;" : ""}">${dot}${text}</span>`;
    if (clickable) {
        cell.querySelector(".acc-status-badge").onclick =
            () => window.toggleStudentAccount(student.studentId, student.fullName || student.studentId, isActive);
    }
}

window.toggleStudentAccount = async (studentId, name, isActive) => {
    if (isActive) {
        if (!confirm(`Tạm dừng tài khoản sinh viên "${name}"? Sinh viên sẽ bị đăng xuất ngay.`)) return;
    } else {
        if (!confirm(`Kích hoạt lại tài khoản sinh viên "${name}"?`)) return;
    }
    try {
        showLoading();
        const endpoint = isActive ? "disable-account" : "enable-account";
        await api.patch(`/students/${studentId}/${endpoint}`, {});
        showSuccess(isActive
            ? `Đã tạm dừng tài khoản sinh viên ${name}!`
            : `Đã kích hoạt tài khoản sinh viên ${name}!`);
        await loadStudents();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

async function performSearch() { currentPage = 0; await loadStudents(); }

function clearFilter() {
    ["searchName", "searchStudentId", "searchRoomId", "searchClass"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    currentPage = 0; loadStudents();
}

window.viewStudentDetail = async (studentId) => {
    try {
        showLoading();
        currentStudent = await api.get(`/students/${studentId}`);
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

    const setText = (sel, val) => {
        const display = (val == null || val === '') ? 'N/A' : String(val);
        detailPanel.querySelectorAll(sel).forEach(el => { el.textContent = display; });
    };

    // Avatar: ảnh nếu có, không thì chữ cái đầu của tên
    const avatarBox = detailPanel.querySelector('.sv-avatar');
    if (avatarBox) {
        const name = (currentStudent.fullName || currentStudent.studentId || '').trim();
        const initials = name ? name.split(/\s+/).slice(-2).map(w => w[0]).join('').toUpperCase() : '?';
        avatarBox.innerHTML = currentStudent.avatarUrl
            ? `<img src="${escapeHtml(currentStudent.avatarUrl)}" alt="Ảnh đại diện">`
            : `<span class="sv-avatar-initials">${escapeHtml(initials)}</span>`;
    }

    setText('.view-studentid', currentStudent.studentId);
    setText('.view-name', currentStudent.fullName);
    setText('.view-birth', currentStudent.birthDate);
    setText('.view-idcard', currentStudent.idCard);
    setText('.view-gender', currentStudent.gender);
    setText('.view-ethnicity', currentStudent.ethnicity);
    setText('.view-priority', currentStudent.priorityGroup);
    setText('.view-phone', currentStudent.phone);
    setText('.view-email', currentStudent.email);

    setText('.view-class', currentStudent.className);
    setText('.view-course', currentStudent.course);
    setText('.view-major', currentStudent.major);
    setText('.view-majorcode', currentStudent.majorCode);
    setText('.view-room', currentStudent.roomId ? `Phòng ${currentStudent.roomId}` : 'Chưa xếp');

    setText('.view-province', currentStudent.province);
    setText('.view-district', currentStudent.district);
    setText('.view-ward', currentStudent.ward);
    setText('.view-contactinfo', currentStudent.contactInfo);
    setText('.view-address', currentStudent.address);

    setText('.view-fathername', currentStudent.fatherName);
    setText('.view-fatherdate', currentStudent.fatherDate);
    setText('.view-fatherphone', currentStudent.fatherPhone);
    setText('.view-fatheraddress', currentStudent.fatherAddress);
    setText('.view-mothername', currentStudent.motherName);
    setText('.view-motherdate', currentStudent.motherDate);
    setText('.view-motherphone', currentStudent.motherPhone);
    setText('.view-motheraddress', currentStudent.motherAddress);

    // Đổi mật khẩu chỉ áp dụng cho tài khoản đang đăng nhập -> ẩn ở trang quản trị
    const btnPwd = detailPanel.querySelector('.btn-show-changepwd');
    if (btnPwd) btnPwd.style.display = 'none';

    detailPanel.querySelector('.btn-show-edit').onclick = () => renderEditMode();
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

    const setVal = (sel, val) => { const el = detailPanel.querySelector(sel); if (el) el.value = (val == null) ? '' : val; };
    setVal('.edit-studentid', currentStudent.studentId);
    setVal('.edit-name', currentStudent.fullName);
    setVal('.edit-class', currentStudent.className);
    setVal('.edit-birth', currentStudent.birthDate);
    setVal('.edit-gender', currentStudent.gender);
    setVal('.edit-address', currentStudent.address);
    setVal('.edit-phone', currentStudent.phone);
    setVal('.edit-email', currentStudent.email);
    setVal('.edit-idcard', currentStudent.idCard);
    setVal('.edit-ethnicity', currentStudent.ethnicity);
    setVal('.edit-priority', currentStudent.priorityGroup);
    setVal('.edit-course', currentStudent.course);
    setVal('.edit-major', currentStudent.major);
    setVal('.edit-majorcode', currentStudent.majorCode);
    setVal('.edit-ward', currentStudent.ward);
    setupAddressSelect(
        detailPanel.querySelector('.edit-province'),
        detailPanel.querySelector('.edit-district'),
        { province: currentStudent.province, commune: currentStudent.district }
    );
    setVal('.edit-contactinfo', currentStudent.contactInfo);
    setVal('.edit-fathername', currentStudent.fatherName);
    setVal('.edit-fatherdate', currentStudent.fatherDate);
    setVal('.edit-fatherphone', currentStudent.fatherPhone);
    setVal('.edit-fatheraddress', currentStudent.fatherAddress);
    setVal('.edit-mothername', currentStudent.motherName);
    setVal('.edit-motherdate', currentStudent.motherDate);
    setVal('.edit-motherphone', currentStudent.motherPhone);
    setVal('.edit-motheraddress', currentStudent.motherAddress);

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
    const v = sel => { const el = form.querySelector(sel); const t = el ? el.value.trim() : ""; return t === "" ? null : t; };
    const iv = sel => { const t = v(sel); return t == null ? null : parseInt(t, 10); };
    const formData = {
        fullName: form.querySelector('.edit-name').value,
        className: form.querySelector('.edit-class').value,
        birthDate: v('.edit-birth'),
        gender: v('.edit-gender'),
        address: v('.edit-address'),
        phone: v('.edit-phone'),
        email: v('.edit-email'),

        idCard: v('.edit-idcard'),
        ethnicity: v('.edit-ethnicity'),
        priorityGroup: v('.edit-priority'),
        major: v('.edit-major'),
        majorCode: v('.edit-majorcode'),
        course: v('.edit-course'),
        province: v('.edit-province'),
        district: v('.edit-district'),
        ward: v('.edit-ward'),
        contactInfo: v('.edit-contactinfo'),
        fatherName: v('.edit-fathername'),
        fatherDate: v('.edit-fatherdate'),
        fatherPhone: v('.edit-fatherphone'),
        fatherAddress: v('.edit-fatheraddress'),
        motherName: v('.edit-mothername'),
        motherDate: v('.edit-motherdate'),
        motherPhone: v('.edit-motherphone'),
        motherAddress: v('.edit-motheraddress')
    };

    if (!formData.fullName || !formData.className) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    try {
        showLoading();
        await api.put(`/students/${currentStudent.studentId}`, formData);
        showSuccess("Cập nhật thông tin thành công!");
        await window.viewStudentDetail(currentStudent.studentId);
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

    if (!currentPassword) { showError("Vui lòng nhập mật khẩu hiện tại"); return; }
    if (!newPassword) { showError("Vui lòng nhập mật khẩu mới"); return; }
    if (newPassword.length < 6) { showError("Mật khẩu mới phải có ít nhất 6 ký tự"); return; }
    if (newPassword !== confirmPassword) { showError("Mật khẩu xác nhận không khớp"); return; }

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

window.deleteStudent = async (studentId) => {
    if (!confirm(`Bạn có chắc muốn xóa sinh viên ${studentId}?`)) return;
    try {
        showLoading();
        await api.delete(`/students/${studentId}`);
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
