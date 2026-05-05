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
        if (!tbody) return;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px">Chưa có hợp đồng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(hd => {
            const actionButtons = isUserAdmin ? `
                <button onclick="window.openEdit(${hd.maHopDong || hd.id})" style="color:#3498db; background:none; border:none; cursor:pointer; margin-right:5px">✏️ Sửa</button>
                <button onclick="window.deleteHD(${hd.maHopDong || hd.id})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>
            ` : `<span style="color:gray; font-size:12px">Chỉ xem</span>`;
            
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>#${hd.maHopDong || hd.id}</b></td>
                    <td style="padding:12px">${hd.user?.name || hd.studentName || 'N/A'}</td>
                    <td style="padding:12px">${hd.room?.tenPhong || hd.roomName || 'N/A'}</td>
                    <td style="padding:12px">${hd.ngayBatDau || hd.startDate}</td>
                    <td style="padding:12px">${hd.ngayKetThuc || hd.endDate}</td>
                    <td style="padding:12px">${(hd.tienCoc || hd.deposit || 0).toLocaleString()} VNĐ</td>
                    <td style="padding:12px"><span style="background:${hd.trangThai === 'Đang hiệu lực' ? '#28a745' : '#ffc107'}; color:white; padding:4px 8px; border-radius:4px">${hd.trangThai || hd.status}</span></td>
                    <td style="padding:12px; text-align:center">${actionButtons}</td>
                </tr>
            `;
        }).join("");
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadSelectOptions(selectedUserId = null, selectedRoomId = null) {
    if (!isUserAdmin) return;
    try {
        const [users, rooms] = await Promise.all([api.get("/users/available"), api.get("/rooms/available")]);
        const userSelect = document.getElementById("selectUser");
        const roomSelect = document.getElementById("selectRoom");
        
        userSelect.innerHTML = '<option value="">-- Chọn sinh viên --</option>' + 
            (users || []).map(u => `<option value="${u.id}">${u.name} (ID: ${u.id})</option>`).join('');
        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + 
            (rooms || []).map(r => `<option value="${r.maPhong || r.id}">${r.tenPhong || r.name} (ID: ${r.maPhong || r.id}) (Số lượng: ${(r.users?.length || 0)}/${r.sucChua})</option>`).join('');
        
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
        loadSelectOptions(hd.user?.id, hd.room?.maPhong || hd.roomId);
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