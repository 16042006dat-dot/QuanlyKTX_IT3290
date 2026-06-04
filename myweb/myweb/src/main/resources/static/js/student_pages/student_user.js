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
    renderLayout("Thông tin của tôi");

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
    } catch (err) {
        showError("Lỗi tải thông tin: " + err.message);
    } finally {
        hideLoading();
    }
}

function renderInfo() {
    const infoContent = document.getElementById("infoContent");
    infoContent.innerHTML = `
        <p><strong>Mã số sinh viên:</strong> ${escapeHtml(currentStudent.studentId)}</p>
        <p><strong>Họ tên:</strong> ${escapeHtml(currentStudent.fullName)}</p>
        <p><strong>Lớp:</strong> ${escapeHtml(currentStudent.className)}</p>
        <p><strong>Ngày sinh:</strong> ${currentStudent.birthDate || 'N/A'}</p>
        <p><strong>Giới tính:</strong> ${escapeHtml(currentStudent.gender || 'N/A')}</p>
        <p><strong>Địa chỉ:</strong> ${escapeHtml(currentStudent.address || 'N/A')}</p>
        <p><strong>Số điện thoại:</strong> ${escapeHtml(currentStudent.phone || 'N/A')}</p>
        <p><strong>Email:</strong> ${escapeHtml(currentStudent.email || 'N/A')}</p>
        <p><strong>Phòng:</strong> ${currentStudent.roomId ? escapeHtml(currentStudent.roomId) : 'Chưa xếp'}</p>
    `;

    document.getElementById("editName").value = currentStudent.fullName || "";
    document.getElementById("editClass").value = currentStudent.className || "";
    document.getElementById("editBirth").value = currentStudent.birthDate || "";
    document.getElementById("editGender").value = currentStudent.gender || "";
    document.getElementById("editAddress").value = currentStudent.address || "";
    document.getElementById("editPhone").value = currentStudent.phone || "";
    document.getElementById("editEmail").value = currentStudent.email || "";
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
    const formData = {
        fullName: document.getElementById("editName").value,
        className: document.getElementById("editClass").value,
        birthDate: document.getElementById("editBirth").value || null,
        gender: document.getElementById("editGender").value || null,
        address: document.getElementById("editAddress").value || null,
        phone: document.getElementById("editPhone").value || null,
        email: document.getElementById("editEmail").value || null
    };

    if (!formData.fullName || !formData.className) {
        showError("Vui lòng điền đầy đủ thông tin");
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
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();
