import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, getUsername } from "../layout.js";

const currentUsername = getUsername();
let currentStudent = null;

async function init() {
    const template = document.getElementById("myinfo-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #myinfo-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Thông tin tài khoản");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadMyInfo();
    }
}

function initEvents() {
    document.getElementById("btnEditInfo").onclick = showEditPanel;
    document.getElementById("btnChangePwd").onclick = showChangePwdPanel;
    document.getElementById("btnBackToView").onclick = showInfoPanel;
    document.getElementById("btnBackToViewFromPwd").onclick = showInfoPanel;
    document.getElementById("btnCancelEdit").onclick = showInfoPanel;
    document.getElementById("btnCancelPwd").onclick = showInfoPanel;

    document.getElementById("editForm").onsubmit = saveEditInfo;
    document.getElementById("changePwdForm").onsubmit = handleChangePassword;
}

async function loadMyInfo() {
    try {
        showLoading();
        currentStudent = await api.get(`/students/${currentUsername}`);
        renderInfo();
        fillEditForm();
    } catch (err) {
        showError("Lỗi tải thông tin: " + err.message);
    } finally {
        hideLoading();
    }
}

// Một dòng nhãn - giá trị
const row = (label, value) => `
    <div class="info-row">
        <span class="info-label">${label}:</span>
        <span class="info-value">${value == null || value === '' ? '<i class="muted">—</i>' : escapeHtml(String(value))}</span>
    </div>`;

function renderInfo() {
    const s = currentStudent;

    const initials = (s.fullName || '?').trim().split(/\s+/).slice(-2)
        .map(w => w[0] || '').join('').toUpperCase() || '👤';

    const roomChip = s.roomId
        ? `<span class="profile-chip chip-room">🏠 Phòng ${escapeHtml(String(s.roomId))}</span>`
        : `<span class="profile-chip chip-muted">🏠 Chưa xếp phòng</span>`;

    document.getElementById("infoContent").innerHTML = `
        <div class="profile-top">
            <div class="profile-card">
                <div class="profile-avatar">${escapeHtml(initials)}</div>
                <div class="profile-card-body">
                    <div class="profile-name">${escapeHtml(s.fullName || '')}</div>
                    ${row('MSSV', s.studentId)}
                    ${row('Điện thoại', s.phone)}
                    <div style="margin-top:8px">${roomChip}</div>
                </div>
            </div>

            <div class="profile-side">
                <section class="info-section">
                    <h3 class="section-title">Thông tin cá nhân</h3>
                    <div class="info-grid">
                        ${row('Ngày sinh', s.birthDate)}
                        ${row('CMND/CCCD', s.idCard)}
                        ${row('Giới tính', s.gender)}
                        ${row('Dân tộc', s.ethnicity)}
                        ${row('Đối tượng ưu tiên', s.priorityGroup)}
                        ${row('Email cá nhân', s.email)}
                    </div>
                </section>

                <section class="info-section">
                    <h3 class="section-title">Lớp học</h3>
                    <div class="info-grid">
                        ${row('Lớp', s.className)}
                        ${row('Khóa', s.course)}
                        ${row('Tên ngành trúng tuyển', s.major)}
                        ${row('Mã ngành trúng tuyển', s.majorCode)}
                    </div>
                </section>
            </div>
        </div>

        <section class="info-section">
            <h3 class="section-title">Hộ khẩu</h3>
            <div class="info-grid">
                ${row('Tỉnh/Thành phố', s.province)}
                ${row('Quận/Huyện', s.district)}
                ${row('Xã/Phường/Thị trấn', s.ward)}
                ${row('Thông tin liên lạc', s.contactInfo)}
                ${row('Địa chỉ thường trú', s.address)}
            </div>
        </section>

        <section class="info-section">
            <h3 class="section-title">Thông tin nhân thân</h3>
            <div class="kin-grid">
                <div class="kin-box">
                    <h4 class="kin-title">👨 Bố</h4>
                    ${row('Họ tên', s.fatherName)}
                    ${row('Năm sinh', s.fatherBirthYear)}
                    ${row('Điện thoại', s.fatherPhone)}
                    ${row('Địa chỉ', s.fatherAddress)}
                </div>
                <div class="kin-box">
                    <h4 class="kin-title">👩 Mẹ</h4>
                    ${row('Họ tên', s.motherName)}
                    ${row('Năm sinh', s.motherBirthYear)}
                    ${row('Điện thoại', s.motherPhone)}
                    ${row('Địa chỉ', s.motherAddress)}
                </div>
            </div>
        </section>
    `;
}

function fillEditForm() {
    const s = currentStudent;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v == null ? "" : v; };

    set("editName", s.fullName);
    set("editPhone", s.phone);
    set("editBirth", s.birthDate);
    set("editIdCard", s.idCard);
    set("editGender", s.gender);
    set("editEthnicity", s.ethnicity);
    set("editPriority", s.priorityGroup);
    set("editEmail", s.email);

    set("editClass", s.className);
    set("editCourse", s.course);
    set("editMajor", s.major);
    set("editMajorCode", s.majorCode);

    set("editProvince", s.province);
    set("editDistrict", s.district);
    set("editWard", s.ward);
    set("editContactInfo", s.contactInfo);
    set("editAddress", s.address);

    set("editFatherName", s.fatherName);
    set("editFatherBirthYear", s.fatherBirthYear);
    set("editFatherPhone", s.fatherPhone);
    set("editFatherAddress", s.fatherAddress);

    set("editMotherName", s.motherName);
    set("editMotherBirthYear", s.motherBirthYear);
    set("editMotherPhone", s.motherPhone);
    set("editMotherAddress", s.motherAddress);
}

function showInfoPanel() {
    document.getElementById("infoPanel").style.display = "block";
    document.getElementById("editPanel").style.display = "none";
    document.getElementById("changePwdPanel").style.display = "none";
}

function showEditPanel() {
    document.getElementById("infoPanel").style.display = "none";
    document.getElementById("editPanel").style.display = "block";
    document.getElementById("changePwdPanel").style.display = "none";
}

function showChangePwdPanel() {
    document.getElementById("infoPanel").style.display = "none";
    document.getElementById("editPanel").style.display = "none";
    document.getElementById("changePwdPanel").style.display = "block";
    document.getElementById("changePwdForm").reset();
}

async function saveEditInfo(e) {
    e.preventDefault();

    const val = id => {
        const el = document.getElementById(id);
        const v = el ? el.value.trim() : "";
        return v === "" ? null : v;
    };
    const intVal = id => {
        const v = val(id);
        return v == null ? null : parseInt(v, 10);
    };

    const formData = {
        fullName: val("editName"),
        className: val("editClass"),
        birthDate: val("editBirth"),
        gender: val("editGender"),
        address: val("editAddress"),
        phone: val("editPhone"),
        email: val("editEmail"),

        idCard: val("editIdCard"),
        ethnicity: val("editEthnicity"),
        priorityGroup: val("editPriority"),

        major: val("editMajor"),
        majorCode: val("editMajorCode"),
        course: val("editCourse"),

        province: val("editProvince"),
        district: val("editDistrict"),
        ward: val("editWard"),
        contactInfo: val("editContactInfo"),

        fatherName: val("editFatherName"),
        fatherBirthYear: intVal("editFatherBirthYear"),
        fatherPhone: val("editFatherPhone"),
        fatherAddress: val("editFatherAddress"),

        motherName: val("editMotherName"),
        motherBirthYear: intVal("editMotherBirthYear"),
        motherPhone: val("editMotherPhone"),
        motherAddress: val("editMotherAddress")
    };

    if (!formData.fullName || !formData.className) {
        showError("Vui lòng nhập Họ tên và Lớp");
        return;
    }

    try {
        showLoading();
        await api.put(`/students/${currentStudent.studentId}`, formData);
        showSuccess("Cập nhật thông tin thành công!");
        await loadMyInfo();
        showInfoPanel();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function handleChangePassword(e) {
    e.preventDefault();
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!currentPassword) { showError("Vui lòng nhập mật khẩu hiện tại"); return; }
    if (!newPassword) { showError("Vui lòng nhập mật khẩu mới"); return; }
    if (newPassword.length < 6) { showError("Mật khẩu mới phải có ít nhất 6 ký tự"); return; }
    if (newPassword !== confirmPassword) { showError("Mật khẩu xác nhận không khớp"); return; }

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

function escapeHtml(text) {
    if (text == null) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();
