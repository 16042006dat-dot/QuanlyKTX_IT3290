import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentRoomId = null;

async function init() {
    // BƯỚC 1: Lấy nội dung template
    const template = document.getElementById("room-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #room-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    // BƯỚC 2: Chạy các hàm hệ thống
    checkAuth();
    renderLayout("Quản lý Phòng");

    // BƯỚC 3: Dán nội dung vào vùng chứa
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadRooms();
    } else {
        console.error("Lỗi: Không tìm thấy #app-content trong layout!");
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openAddModal;
        }
        
        const roomForm = document.getElementById("roomForm");
        if (roomForm) {
            roomForm.onsubmit = saveRoom;
        }
    }
}

async function loadRooms() {
    try {
        showLoading();
        const rooms = await api.get("/rooms");
        const tbody = document.getElementById("room-list-body");
        const thead = document.querySelector(".room-table thead tr");
        if (!tbody) return;

        // Ẩn cột Thao tác nếu không phải Admin
        if (thead && !isUserAdmin) {
            const thaoTacTh = thead.querySelector('th:last-child');
            if (thaoTacTh) thaoTacTh.style.display = 'none';
        }

        if (!rooms || rooms.length === 0) {
            const colSpan = isUserAdmin ? 6 : 5;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Chưa có phòng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = rooms.map(r => {
            const memberCount = (r.users || []).length;
            const isFull = memberCount >= (r.sucChua || 0);
            const showUser = `<button onclick="window.openRoomMembers(${r.maPhong || r.id})" style="color:#2ecc71; background:none; border:none; cursor:pointer; margin-right:10px">👥 Thành viên</button>`;
            const deleteBtn = `<button onclick="window.deleteRoom(${r.maPhong || r.id})" style="color:#e74c3c; background:none; border:none; cursor:pointer; font-weight:bold">🗑️ Xóa</button>`;
            
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>${r.maPhong || r.id}</b></td>
                    <td style="padding:12px">${r.tenPhong || r.name}</td>
                    <td style="padding:12px">${memberCount} / ${r.sucChua || 0}</td>
                    <td style="padding:12px">${(r.giaPhong || 0).toLocaleString()} VNĐ</td>
                    <td style="padding:12px">
                        <span style="padding:4px 8px; border-radius:4px; color:white; background:${isFull ? '#dc3545' : '#28a745'}">
                            ${isFull ? 'Hết chỗ' : 'Còn trống'}
                        </span>
                    </td>
                    <td style="padding:12px; text-align:center; ${isUserAdmin ? '' : 'display:none'}">
                        ${showUser}
                        ${deleteBtn}
                    </td>
                </tr>
            `;
        }).join("");
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally {
        hideLoading();
    }
}

// ================= OPEN ROOM MEMBERS =================
window.openRoomMembers = async (id) => {
    currentRoomId = id;
    const modal = document.getElementById("memberModal");
    if (modal) modal.style.display = "flex";
    
    if (isUserAdmin) {
        await loadAvailableUsers();
    }
    await refreshMembers();
};

async function refreshMembers() {
    try {
        const room = await api.get(`/rooms/${currentRoomId}`);
        const modalTitle = document.getElementById("modalMemberTitle");
        if (modalTitle) modalTitle.innerText = `Thành viên phòng ${room.tenPhong || room.name}`;
        
        const tbody = document.getElementById("member-list-body");
        const users = room.users || [];

        if (!tbody) return;
        
        tbody.innerHTML = users.length ? users.map(u => `
            <tr style="border-bottom: 1px solid #eee">
                <td style="padding:8px">${u.id}</td>
                <td style="padding:8px">${u.name}</td>
                <td style="padding:8px">${u.className || 'N/A'}</td>
                <td style="padding:8px; text-align:center">
                    ${isUserAdmin ? 
                        `<button onclick="window.removeUserFromRoom(${u.id})" style="color:#e74c3c; background:none; border:none; cursor:pointer">❌ Gỡ</button>` 
                        : '<span style="color:gray">---</span>'}
                </td>
            </tr>
        `).join("") : '<tr><td colspan="4" style="text-align:center; padding:20px">Phòng trống</td></tr>';
    } catch (err) {
        showError("Lỗi tải thành viên: " + err.message);
    }
}

async function loadAvailableUsers() {
    if (!isUserAdmin) return;
    try {
        const users = await api.get("/users/available");
        const select = document.getElementById("selectUserId");
        if (select) {
            select.innerHTML = `<option value="">-- Chọn sinh viên --</option>` + 
                (users || []).map(u => `<option value="${u.id}">${u.name} (ID: ${u.id})</option>`).join("");
        }
    } catch (err) {
        console.error("Lỗi load users:", err);
    }
}

window.handleAddUser = async () => {
    if (!isUserAdmin) return;
    const userId = document.getElementById("selectUserId")?.value;
    if (!userId) return showError("Hãy chọn sinh viên");
    
    try {
        showLoading();
        await api.post(`/rooms/${currentRoomId}/add-user/${userId}`);
        showSuccess("Đã thêm sinh viên vào phòng");
        await refreshMembers();
        await loadAvailableUsers();
        await loadRooms();
    } catch (err) { 
        showError(err.message); 
    } finally { 
        hideLoading(); 
    }
};

window.removeUserFromRoom = async (userId) => {
    if (!isUserAdmin) return;
    if (!confirm("Gỡ sinh viên này khỏi phòng?")) return;
    
    try {
        showLoading();
        await api.delete(`/rooms/${currentRoomId}/remove-user/${userId}`);
        await refreshMembers();
        await loadAvailableUsers();
        await loadRooms();
        showSuccess("Đã gỡ sinh viên");
    } catch (err) { 
        showError(err.message); 
    } finally { 
        hideLoading(); 
    }
};

// ================= CRUD ROOM =================
function openAddModal() { 
    if (!isUserAdmin) return;
    const modal = document.getElementById("roomModal");
    if (modal) {
        document.getElementById("roomModalTitle").innerText = "Thêm phòng mới";
        modal.style.display = "flex";
        document.getElementById("roomForm").reset();
    }
}

async function saveRoom(e) {
    e.preventDefault();
    if (!isUserAdmin) return;

    const roomData = {
        maPhong: Number(document.getElementById("maPhong").value),
        tenPhong: document.getElementById("tenPhong").value,
        sucChua: Number(document.getElementById("sucChua").value),
        giaPhong: Number(document.getElementById("giaPhong").value),
        tinhTrang: document.getElementById("tinhTrang").value
    };

    try {
        showLoading();
        await api.post("/rooms", roomData);
        showSuccess("Lưu phòng thành công");
        window.closeRoomModal();
        loadRooms();
    } catch (err) { 
        showError(err.message); 
    } finally { 
        hideLoading(); 
    }
}

window.deleteRoom = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa phòng này sẽ xóa tất cả hợp đồng liên quan. Bạn chắc chứ?")) return;
    
    try {
        showLoading();
        await api.delete(`/rooms/${id}`);
        showSuccess("Đã xóa phòng");
        loadRooms();
    } catch (err) { 
        showError(err.message); 
    } finally { 
        hideLoading(); 
    }
};

// ================= MODAL FUNCTIONS =================
window.closeRoomModal = function() {
    const modal = document.getElementById("roomModal");
    if (modal) modal.style.display = "none";
};

window.closeMemberModal = function() { 
    const modal = document.getElementById("memberModal");
    if (modal) modal.style.display = "none";
    currentRoomId = null; 
};

// Chạy khởi tạo
init();