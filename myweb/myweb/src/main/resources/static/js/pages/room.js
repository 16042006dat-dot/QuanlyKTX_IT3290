import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentRoomId = null;

// Biến phân trang & tìm kiếm
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maPhong";
let sortDir = "asc";
let searchTenPhong = "";
let searchMaPhong = "";
let minGia = "";
let maxGia = "";
let filterTinhTrang = "";

async function init() {
    const template = document.getElementById("room-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #room-template trong HTML!");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Phòng");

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

    // Sự kiện tìm kiếm
    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            searchTenPhong = document.getElementById("searchTenPhong")?.value || "";
            searchMaPhong = document.getElementById("searchMaPhong")?.value || "";
            minGia = document.getElementById("minGia")?.value || "";
            maxGia = document.getElementById("maxGia")?.value || "";
            filterTinhTrang = document.getElementById("filterTinhTrang")?.value || "";
            currentPage = 0;
            loadRooms();
        };
    }

    // Sắp xếp khi click cột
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
            loadRooms();
        };
    });
}

async function loadRooms() {
    try {
        showLoading();
        const params = new URLSearchParams();
        if (searchTenPhong) params.append("searchTenPhong", searchTenPhong);
        if (searchMaPhong) params.append("searchMaPhong", searchMaPhong);
        if (minGia) params.append("minGia", minGia);
        if (maxGia) params.append("maxGia", maxGia);
        if (filterTinhTrang) params.append("tinhTrang", filterTinhTrang);
        params.append("page", currentPage);
        params.append("size", pageSize);
        params.append("sortBy", sortBy);
        params.append("sortDir", sortDir);

        const response = await api.get(`/rooms/search?${params.toString()}`);
        const rooms = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("room-list-body");
        const thead = document.querySelector(".room-table thead tr");
        if (!tbody) return;

        // Ẩn cột Thao tác nếu không phải Admin
        if (thead && !isUserAdmin) {
            const thaoTacTh = thead.querySelector('th:last-child');
            if (thaoTacTh) thaoTacTh.style.display = 'none';
        }

        renderPagination();

        if (!rooms || rooms.length === 0) {
            const colSpan = isUserAdmin ? 6 : 5;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có phòng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = rooms.map(r => {
            const soLuongHienTai = r.soLuongSinhVienHienTai || 0;
            const sucChua = r.sucChua || 0;
            const isFull = soLuongHienTai >= sucChua;
            const showUser = `<button onclick="window.openRoomMembers(${r.maPhong})" style="color:#2ecc71; background:none; border:none; cursor:pointer; margin-right:10px">👥 Thành viên</button>`;
            const deleteBtn = `<button onclick="window.deleteRoom(${r.maPhong})" style="color:#e74c3c; background:none; border:none; cursor:pointer; font-weight:bold">🗑️ Xóa</button>`;
            
            return `
                <tr>
                    <td style="padding:12px"><b>${r.maPhong}</b></td>
                    <td style="padding:12px">${r.tenPhong}</td>
                    <td style="padding:12px">${soLuongHienTai} / ${sucChua}</td>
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
    loadRooms();
};

// ================= OPEN ROOM MEMBERS =================
window.openRoomMembers = async (id) => {
    currentRoomId = id;
    const modal = document.getElementById("memberModal");
    if (modal) modal.style.display = "flex";
    
    if (isUserAdmin) {
        await loadAvailableStudents();
    }
    await refreshMembers();
};

async function refreshMembers() {
    try {
        const room = await api.get(`/rooms/${currentRoomId}`); // trả về RoomDetailDTO
        const modalTitle = document.getElementById("modalMemberTitle");
        if (modalTitle) modalTitle.innerText = `Thành viên phòng ${room.tenPhong}`;
        
        const tbody = document.getElementById("member-list-body");
        const students = room.students || [];

        if (!tbody) return;
        
        tbody.innerHTML = students.length ? students.map(s => `
            <tr>
                <td style="padding:8px">${s.mssv}</td>
                <td style="padding:8px">${s.name}</td>
                <td style="padding:8px">${s.className || 'N/A'}</td>
                <td style="padding:8px; text-align:center">
                    ${isUserAdmin ? 
                        `<button onclick="window.removeStudentFromRoom('${s.mssv}')" style="color:#e74c3c; background:none; border:none; cursor:pointer">❌ Gỡ</button>` 
                        : '<span style="color:gray">---</span>'}
                </td>
            </tr>
        `).join("") : '<tr><td colspan="4" style="text-align:center; padding:20px">Phòng trống</td></tr>';
    } catch (err) {
        showError("Lỗi tải thành viên: " + err.message);
    }
}

async function loadAvailableStudents() {
    if (!isUserAdmin) return;
    try {
        const students = await api.get("/students/available/list");
        const select = document.getElementById("selectStudentMssv");
        if (select) {
            select.innerHTML = `<option value="">-- Chọn sinh viên --</option>` + 
                (students || []).map(s => `<option value="${s.mssv}">${s.name} (MSSV: ${s.mssv})</option>`).join("");
        }
    } catch (err) {
        console.error("Lỗi load students:", err);
    }
}

window.handleAddStudent = async () => {
    if (!isUserAdmin) return;
    const studentMssv = document.getElementById("selectStudentMssv")?.value;
    if (!studentMssv) return showError("Hãy chọn sinh viên");
    
    try {
        showLoading();
        await api.post(`/rooms/${currentRoomId}/add-student/${studentMssv}`);
        showSuccess("Đã thêm sinh viên vào phòng");
        await refreshMembers();
        await loadAvailableStudents();
        await loadRooms();
    } catch (err) { 
        showError(err.message); 
    } finally { 
        hideLoading(); 
    }
};

window.removeStudentFromRoom = async (studentMssv) => {
    if (!isUserAdmin) return;
    if (!confirm("Gỡ sinh viên này khỏi phòng?")) return;
    
    try {
        showLoading();
        await api.delete(`/rooms/${currentRoomId}/remove-student/${studentMssv}`);
        await refreshMembers();
        await loadAvailableStudents();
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