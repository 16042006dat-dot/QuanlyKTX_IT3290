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
let searchMaHopDong = "";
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

    // Phân trang
    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => {
            if (currentPage > 0) {
                currentPage--;
                loadData();
            }
        };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => {
            if (currentPage < totalPages - 1) {
                currentPage++;
                loadData();
            }
        };
    }

    // Sự kiện tìm kiếm
    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            searchMaHopDong = document.getElementById("searchMaHopDong")?.value || "";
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

        const params = {
            page: currentPage,
            size: pageSize,
            sortBy: sortBy,
            sortDir: sortDir
        };

        if (searchMaHopDong) params.searchMaHopDong = parseInt(searchMaHopDong);
        if (searchStudentName) params.searchStudentName = searchStudentName;
        if (searchStudentMssv) params.searchStudentMssv = searchStudentMssv;
        if (searchRoomMaPhong) params.searchRoomMaPhong = parseInt(searchRoomMaPhong);
        if (filterTrangThai) params.trangThai = filterTrangThai;

        const response = await api.getWithParams("/hop-dong/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("hopdong-list-body");
        const thead = document.querySelector(".hd-table thead tr");
        const pageInfo = document.getElementById("pageInfo");

        if (!tbody) return;

        // Cập nhật thông tin phân trang
        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;
        }

        // Ẩn cột Thao tác nếu không phải Admin
        if (thead && !isUserAdmin) {
            const thaoTacTh = thead.querySelector('th:last-child');
            if (thaoTacTh) thaoTacTh.style.display = 'none';
        }

        if (!data || data.length === 0) {
            const colSpan = isUserAdmin ? 9 : 8;
            tbody.innerHTML = `<tr><td colspan="${colSpan}" style="text-align:center; padding:20px">Không có hợp đồng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(hd => {
            const actionButtons = `
                <button onclick="window.openEdit(${hd.maHopDong})" style="color:#3498db; background:none; border:none; cursor:pointer; margin-right:5px">✏️ Sửa</button>
                <button onclick="window.deleteHD(${hd.maHopDong})" style="color:#e74c3c; background:none; border:none; cursor:pointer">🗑️ Xóa</button>
            `;
            return `
                <tr style="border-bottom: 1px solid #eee">
                    <td style="padding:12px"><b>#${escapeHtml(hd.maHopDong)}</b></td>
                    <td style="padding:12px">${escapeHtml(hd.studentName || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(hd.studentMssv || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(hd.roomMaPhong || 'N/A')}</td>
                    <td style="padding:12px">${escapeHtml(hd.ngayBatDau || '')}</td>
                    <td style="padding:12px">${escapeHtml(hd.ngayKetThuc || '')}</td>
                    <td style="padding:12px">${(hd.tienCoc || 0).toLocaleString('vi-VN')} VNĐ</td>
                    <td style="padding:12px"><span style="background:${hd.trangThai === 'Hiệu lực' ? '#28a745' : '#ffc107'}; color:white; padding:4px 8px; border-radius:4px">${escapeHtml(hd.trangThai || 'Chưa rõ')}</span></td>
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
        const [users, rooms] = await Promise.all([
            api.get("/students/available/list"),
            api.get("/rooms/available")
        ]);
        const userSelect = document.getElementById("selectUser");
        const roomSelect = document.getElementById("selectRoom");
        
        let userOptions = (users || []).map(u => `<option value="${escapeHtml(u.mssv)}">${escapeHtml(u.name)} (MSSV: ${escapeHtml(u.mssv)})</option>`).join('');
        let roomOptions = (rooms || []).map(r => `<option value="${r.maPhong}">${escapeHtml(r.tenPhong)} (ID: ${r.maPhong}) (Số lượng: ${(r.soLuongSinhVienHienTai || 0)}/${r.sucChua})</option>`).join('');
        
        if (currentUser) {
            userOptions += `<option value="${escapeHtml(currentUser.mssv)}">${escapeHtml(currentUser.name)} (MSSV: ${escapeHtml(currentUser.mssv)}) - Hiện tại</option>`;
        }
        if (currentRoom) {
            const capacity = (currentRoom.soLuongSinhVienHienTai || 0);
            roomOptions += `<option value="${currentRoom.maPhong}">${escapeHtml(currentRoom.tenPhong)} (ID: ${currentRoom.maPhong}) (Số lượng: ${capacity}/${currentRoom.sucChua}) - Hiện tại</option>`;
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
        document.getElementById("modalTitle").innerText = "Cập nhật hợp đồng #" + hd.maHopDong;
        document.getElementById("maHopDong").value = hd.maHopDong;
        document.getElementById("maHopDong").disabled = true;
        document.getElementById("ngayBatDau").value = hd.ngayBatDau;
        document.getElementById("ngayKetThuc").value = hd.ngayKetThuc;
        document.getElementById("tienCoc").value = hd.tienCoc;
        document.getElementById("trangThai").value = hd.trangThai;
        document.getElementById("hdModal").style.display = "flex";
        
        const currentStudent = hd.student ? { mssv: hd.student.mssv, name: hd.student.name } : null;
        const currentRoom = hd.room ? { maPhong: hd.room.maPhong, tenPhong: hd.room.tenPhong, soLuongSinhVienHienTai: hd.room.soLuongSinhVienHienTai || 0, sucChua: hd.room.sucChua } : null;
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

// Helper function
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

init();