import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();

async function init() {
    // BƯỚC 1: Lấy nội dung template ngay lập tức khi file JS vừa load
    const template = document.getElementById("user-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #user-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML; // Lưu nội dung vào biến bộ nhớ

    // BƯỚC 2: Chạy các hàm hệ thống (Hàm renderLayout sẽ làm trống body)
    checkAuth();
    renderLayout("Quản lý Sinh viên");

    // BƯỚC 3: Dán nội dung đã lưu vào vùng chứa mới được tạo ra bởi Layout
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        
        // Sau khi dán xong, các phần tử mới tồn tại trong DOM để gán sự kiện
        initEvents();
        await loadUsers();
    } else {
        console.error("Lỗi: Không tìm thấy #app-content trong layout!");
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openModal;
        }
        
        const userForm = document.getElementById("userForm");
        if (userForm) {
            userForm.onsubmit = addUser;
        }
    }
}

async function loadUsers() {
    try {
        showLoading();
        const users = await api.get("/users");
        const tbody = document.getElementById("user-list-body");
        const thead = document.querySelector(".user-table thead tr");
        if (!tbody) return;

        // Ẩn cột Hành động nếu không phải Admin
        if (thead && !isUserAdmin) {
            const hanhDongTh = thead.querySelector('th:last-child');
            if (hanhDongTh) hanhDongTh.style.display = 'none';
        }

        if (!users || users.length === 0) {
            const colSpan = isUserAdmin ? 7 : 6;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Chưa có sinh viên nào</td></tr>`;
            return;
        }

        tbody.innerHTML = users.map(u => `
            <tr style="border-bottom: 1px solid #eee">
                <td style="padding:12px"><b>${u.id}</b></td>
                <td style="padding:12px">${u.name || u.fullName || ''}</td>
                <td style="padding:12px">${u.className || "N/A"}</td>
                <td style="padding:12px">${u.userDate || "---"}</td>
                <td style="padding:12px">${u.userGender || "---"}</td>
                <td style="padding:12px">${u.userAddress || "---"}</td>
                <td style="padding:12px; text-align:center; ${isUserAdmin ? '' : 'display:none'}">
                    <button onclick="window.deleteUser(${u.id})" style="color:#e74c3c; background:none; border:none; cursor:pointer; font-weight:bold">🗑️ Xóa</button>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally {
        hideLoading();
    }
}

async function addUser(e) {
    e.preventDefault();
    const userData = {
        id: Number(document.getElementById("userId").value),
        name: document.getElementById("name").value,
        className: document.getElementById("className").value,
        userDate: document.getElementById("userDate").value,
        userGender: document.getElementById("userGender").value,
        userAddress: document.getElementById("userAddress").value,
        role: "USER"
    };

    try {
        showLoading();
        await api.post("/users", userData);
        showSuccess("Thêm sinh viên thành công!");
        window.closeModal();
        await loadUsers();
    } catch (err) {
        showError("Không thể thêm: " + err.message);
    } finally {
        hideLoading();
    }
}

// Gán các hàm vào window để gọi được từ HTML (onclick)
window.deleteUser = async (id) => {
    if (!confirm(`Bạn có chắc muốn xóa sinh viên mã ${id}?`)) return;
    try {
        showLoading();
        await api.delete(`/users/${id}`);
        showSuccess("Đã xóa sinh viên!");
        await loadUsers();
    } catch (err) {
        showError("Lỗi khi xóa: " + err.message);
    } finally {
        hideLoading();
    }
};

function openModal() {
    const modal = document.getElementById("userModal");
    if (modal) modal.style.display = "flex";
}

window.closeModal = () => {
    const modal = document.getElementById("userModal");
    if (modal) modal.style.display = "none";
};

// Chạy khởi tạo
init();