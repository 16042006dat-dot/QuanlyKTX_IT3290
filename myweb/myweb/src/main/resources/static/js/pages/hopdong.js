import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let isEditMode = false;

async function init() {
    // BƯỚC 1: Lấy nội dung template
    const template = document.getElementById("hopdong-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #hopdong-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    // BƯỚC 2: Chạy các hàm hệ thống
    checkAuth();
    renderLayout("Quản lý Hợp đồng");

    // BƯỚC 3: Dán nội dung vào vùng chứa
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
        
        const form = document.getElementById("hdForm");
        if (form) {
            form.onsubmit = saveHopDong;
        }
    }
}

async function loadData() {
    try {
        showLoading();
        const data = await api.get("/hop-dong");
        const tbody = document.getElementById("hopdong-list-body");
        const thead = document.querySelector(".hd-table thead tr");
        if (!tbody) return;

        // Ẩn cột Thao tác nếu không phải Admin
        if (thead && !isUserAdmin) {
            const thaoTacTh = thead.querySelector('th:last-child');
            if (thaoTacTh) thaoTacTh.style.display = 'none';
        }

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 8 : 7;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Chưa có hợp đồng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(hd => {
            const actionButtons = `
                <button onclick="window.openEdit(${hd.maHopDong || hd.id})" style="color:#3498db; background:none; border:none; cursor:pointer; margin-right:5px">✏️ Sửa</button>
                <button onclick="window.deleteHD(${hd.maHopDong || hd.id})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>
            `;
            
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>#${hd.maHopDong || hd.id}</b></td>
                    <td style="padding:12px">${hd.user?.name || hd.studentName || 'N/A'}</td>
                    <td style="padding:12px">${hd.room?.tenPhong || hd.roomName || 'N/A'}</td>
                    <td style="padding:12px">${hd.ngayBatDau || hd.startDate}</td>
                    <td style="padding:12px">${hd.ngayKetThuc || hd.endDate}</td>
                    <td style="padding:12px">${(hd.tienCoc || hd.deposit || 0).toLocaleString()} VNĐ</td>
                    <td style="padding:12px"><span style="background:${hd.trangThai === 'Đang hiệu lực' ? '#28a745' : '#ffc107'}; color:white; padding:4px 8px; border-radius:4px">${hd.trangThai || hd.status}</span></td>
                    <td style="padding:12px; text-align:center; ${isUserAdmin ? '' : 'display:none'}">${actionButtons}</td>
                </tr>
            `;
        }).join("");
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadSelectOptions(selectedUserId = null, selectedRoomId = null, currentUser = null, currentRoom = null) {
    if (!isUserAdmin) return;
    try {
        const [users, rooms] = await Promise.all([api.get("/users/available"), api.get("/rooms/available")]);
        const userSelect = document.getElementById("selectUser");
        const roomSelect = document.getElementById("selectRoom");
        
        let userOptions = (users || []).map(u => `<option value="${u.id}">${u.name} (ID: ${u.id})</option>`).join('');
        let roomOptions = (rooms || []).map(r => `<option value="${r.maPhong || r.id}">${r.tenPhong || r.name} (ID: ${r.maPhong || r.id}) (Số lượng: ${(r.users?.length || 0)}/${r.sucChua})</option>`).join('');
        
        // Nếu đang sửa, thêm user cũ vào dropdown (vì user này sẽ được gỡ khỏi room cũ)
        if (currentUser) {
            userOptions += `<option value="${currentUser.id}">${currentUser.name} (ID: ${currentUser.id}) - Hiện tại</option>`;
        }
        
        // Nếu đang sửa, thêm room cũ vào dropdown (tính sức chứa = current + 1 vì user sẽ bị gỡ khỏi)
        if (currentRoom) {
            const capacity = (currentRoom.users?.length || 0) + 1;
            roomOptions += `<option value="${currentRoom.maPhong || currentRoom.id}">${currentRoom.tenPhong || currentRoom.name} (ID: ${currentRoom.maPhong || currentRoom.id}) (Số lượng: ${capacity}/${currentRoom.sucChua}) - Hiện tại</option>`;
        }
        
        userSelect.innerHTML = '<option value="">-- Chọn sinh viên --</option>' + userOptions;
        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + roomOptions;
        
        if (selectedUserId) userSelect.value = selectedUserId;
        if (selectedRoomId) roomSelect.value = selectedRoomId;
    } catch (err) {
        console.error("Lỗi load options:", err);
    }
}

function openModalAdd() {
    if (!isUserAdmin) return showError("Bạn không có quyền!");
    isEditMode = false;
    document.getElementById("modalTitle").innerText = "Tạo hợp đồng mới";
    document.getElementById("hdForm").reset();
    document.getElementById("maHopDong").disabled = false;
    document.getElementById("hdModal").style.display = "flex";
    loadSelectOptions();
}

window.openEdit = async (id) => {
    if (!isUserAdmin) return;
    try {
        const hd = await api.get(`/hop-dong/${id}`);
        isEditMode = true;
        document.getElementById("modalTitle").innerText = "Cập nhật hợp đồng #" + (hd.maHopDong || hd.id);
        document.getElementById("maHopDong").value = hd.maHopDong || hd.id;
        document.getElementById("maHopDong").disabled = true;
        document.getElementById("ngayBatDau").value = hd.ngayBatDau || hd.startDate;
        document.getElementById("ngayKetThuc").value = hd.ngayKetThuc || hd.endDate;
        document.getElementById("tienCoc").value = hd.tienCoc || hd.deposit;
        document.getElementById("trangThai").value = hd.trangThai || hd.status;
        document.getElementById("hdModal").style.display = "flex";
        // Truyền user và room hiện tại để dropdown hiển thị thêm các option này
        loadSelectOptions(hd.user?.id, hd.room?.maPhong || hd.roomId, hd.user, hd.room);
    } catch (err) {
        showError(err.message);
    }
};

window.closeModal = function() {
    const modal = document.getElementById("hdModal");
    if (modal) modal.style.display = "none";
};

async function saveHopDong(e) {
    e.preventDefault();
    if (!isUserAdmin) return;
    
    const hdData = {
        maHopDong: Number(document.getElementById("maHopDong").value),
        ngayBatDau: document.getElementById("ngayBatDau").value,
        ngayKetThuc: document.getElementById("ngayKetThuc").value,
        tienCoc: Number(document.getElementById("tienCoc").value),
        trangThai: document.getElementById("trangThai").value,
        user: { id: Number(document.getElementById("selectUser").value) },
        room: { maPhong: Number(document.getElementById("selectRoom").value) }
    };
    
    try {
        showLoading();
        if (isEditMode) {
            await api.put(`/hop-dong/${hdData.maHopDong}`, hdData);
        } else {
            await api.post("/hop-dong", hdData);
        }
        showSuccess("Thành công!");
        window.closeModal();
        loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

window.deleteHD = async (id) => {
    if (!isUserAdmin) return;
    if (!confirm("Xóa hợp đồng này?")) return;
    try {
        showLoading();
        await api.delete(`/hop-dong/${id}`);
        showSuccess("Đã xóa!");
        loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

// Chạy khởi tạo
init();