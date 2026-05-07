import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let isEditMode = false;

// Biến phân trang
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maHopDong";
let sortDir = "asc";

// Biến lọc
let searchStudentName = "";
let searchStudentMssv = "";
let searchRoomMaPhong = "";
let filterTrangThai = "";

async function init() {
    const template = document.getElementById("hopdong-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #hopdong-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Hợp đồng");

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

    // Sự kiện tìm kiếm
    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            searchStudentName = document.getElementById("searchStudentName")?.value || "";
            searchStudentMssv = document.getElementById("searchStudentMssv")?.value || "";
            searchRoomMaPhong = document.getElementById("searchRoomMaPhong")?.value || "";
            filterTrangThai = document.getElementById("filterTrangThai")?.value || "";
            currentPage = 0;
            loadData();
        };
    }

    // Sắp xếp khi click vào tiêu đề cột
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
            loadData();
        };
    });
}

async function loadData() {
    try {
        showLoading();
        const params = new URLSearchParams();
        if (searchStudentName) params.append("searchStudentName", searchStudentName);
        if (searchStudentMssv) params.append("searchStudentMssv", searchStudentMssv);
        if (searchRoomMaPhong) params.append("searchRoomMaPhong", searchRoomMaPhong);
        if (filterTrangThai) params.append("trangThai", filterTrangThai);
        params.append("page", currentPage);
        params.append("size", pageSize);
        params.append("sortBy", sortBy);
        params.append("sortDir", sortDir);

        const response = await api.get(`/hop-dong/search?${params.toString()}`);
        // response có dạng Page<HopDongSummaryDTO>
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("hopdong-list-body");
        const thead = document.querySelector(".hd-table thead tr");
        if (!tbody) return;

        // Ẩn cột Thao tác nếu không phải Admin
        if (thead && !isUserAdmin) {
            const thaoTacTh = thead.querySelector('th:last-child');
            if (thaoTacTh) thaoTacTh.style.display = 'none';
        }

        // Hiển thị phân trang
        renderPagination();

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 8 : 7;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có hợp đồng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(hd => {
            // DTO có các trường: maHopDong, studentName, studentMssv, roomTenPhong, ngayBatDau, ngayKetThuc, tienCoc, trangThai
            const actionButtons = `
                <button onclick="window.openEdit(${hd.maHopDong})" style="color:#3498db; background:none; border:none; cursor:pointer; margin-right:5px">✏️ Sửa</button>
                <button onclick="window.deleteHD(${hd.maHopDong})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>#${hd.maHopDong}</b></td>
                    <td style="padding:12px">${hd.studentName || 'N/A'}</td>
                    <td style="padding:12px">${hd.studentMssv || 'N/A'}</td>
                    <td style="padding:12px">${hd.roomTenPhong || 'N/A'}</td>
                    <td style="padding:12px">${hd.ngayBatDau || ''}</td>
                    <td style="padding:12px">${hd.ngayKetThuc || ''}</td>
                    <td style="padding:12px">${(hd.tienCoc || 0).toLocaleString()} VNĐ</td>
                    <td style="padding:12px"><span style="background:${hd.trangThai === 'Đang hiệu lực' ? '#28a745' : '#ffc107'}; color:white; padding:4px 8px; border-radius:4px">${hd.trangThai || 'Chưa rõ'}</span></td>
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

function renderPagination() {
    const paginationDiv = document.getElementById("pagination");
    if (!paginationDiv) return;
    if (totalPages <= 1) {
        paginationDiv.innerHTML = "";
        return;
    }
    let html = `<div style="display:flex; gap:8px; justify-content:center; margin-top:20px">`;
    for (let i = 0; i < totalPages; i++) {
        html += `<button onclick="goToPage(${i})" style="padding:6px 12px; background:${i === currentPage ? '#007bff' : '#e9ecef'}; color:${i === currentPage ? 'white' : 'black'}; border:none; border-radius:4px; cursor:pointer">${i+1}</button>`;
    }
    html += `</div>`;
    paginationDiv.innerHTML = html;
}

window.goToPage = function(page) {
    currentPage = page;
    loadData();
};

async function loadSelectOptions(selectedUserId = null, selectedRoomId = null, currentUser = null, currentRoom = null) {
    if (!isUserAdmin) return;
    try {
        const [users, rooms] = await Promise.all([
            api.get("/students/available/list"),   // trả về List<StudentSummaryDTO>
            api.get("/rooms/available")            // trả về List<Room>
        ]);
        const userSelect = document.getElementById("selectUser");
        const roomSelect = document.getElementById("selectRoom");
        
        let userOptions = (users || []).map(u => `<option value="${u.mssv}">${u.name} (MSSV: ${u.mssv})</option>`).join('');
        let roomOptions = (rooms || []).map(r => `<option value="${r.maPhong}">${r.tenPhong} (ID: ${r.maPhong}) (Số lượng: ${(r.users?.length || 0)}/${r.sucChua})</option>`).join('');
        
        if (currentUser) {
            userOptions += `<option value="${currentUser.mssv}">${currentUser.name} (MSSV: ${currentUser.mssv}) - Hiện tại</option>`;
        }
        if (currentRoom) {
            const capacity = (currentRoom.users?.length || 0) + 1;
            roomOptions += `<option value="${currentRoom.maPhong}">${currentRoom.tenPhong} (ID: ${currentRoom.maPhong}) (Số lượng: ${capacity}/${currentRoom.sucChua}) - Hiện tại</option>`;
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
        const hd = await api.get(`/hop-dong/${id}`); // trả về HopDongDetailDTO
        isEditMode = true;
        document.getElementById("modalTitle").innerText = "Cập nhật hợp đồng #" + hd.maHopDong;
        document.getElementById("maHopDong").value = hd.maHopDong;
        document.getElementById("maHopDong").disabled = true;
        document.getElementById("ngayBatDau").value = hd.ngayBatDau;
        document.getElementById("ngayKetThuc").value = hd.ngayKetThuc;
        document.getElementById("tienCoc").value = hd.tienCoc;
        document.getElementById("trangThai").value = hd.trangThai;
        document.getElementById("hdModal").style.display = "flex";
        // Truyền current student và room (nested trong DTO)
        const currentStudent = hd.student ? { mssv: hd.student.mssv, name: hd.student.name } : null;
        const currentRoom = hd.room ? { maPhong: hd.room.maPhong, tenPhong: hd.room.tenPhong, users: [], sucChua: hd.room.sucChua } : null;
        loadSelectOptions(currentStudent?.mssv, currentRoom?.maPhong, currentStudent, currentRoom);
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
        studentMssv: document.getElementById("selectUser").value,
        roomMaPhong: Number(document.getElementById("selectRoom").value)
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