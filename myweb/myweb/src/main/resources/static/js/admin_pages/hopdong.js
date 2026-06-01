import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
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
let searchTuNgay = "";
let searchDenNgay = "";
let filterTrangThai = "";

let currentHopDong = null;

async function init() {
    const template = document.getElementById("hopdong-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #hopdong-template");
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
        await loadSelectOptions();
    }
}

// Hàm cập nhật tiền cọc theo giá phòng (x2)
async function updateTienCocByRoom() {
    const roomId = document.getElementById("selectRoom").value;
    if (!roomId) return;
    
    try {
        const room = await api.get(`/rooms/${roomId}`);
        const giaPhong = room.giaPhong || 0;
        document.getElementById("tienCoc").value = giaPhong * 2;
    } catch (err) {
        console.error("Lỗi lấy giá phòng:", err);
    }
}

window.updateTienCocByRoom = updateTienCocByRoom;

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openAddPanel;
        }
    }

    // Tìm kiếm
    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = performSearch;
    }

    // Xóa bộ lọc
    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) {
        btnClearFilter.onclick = clearFilter;
    }

    // Phân trang
    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };
    }

    // Sắp xếp
    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadData();
        };
    });
    
    // Panel events
    const btnClosePanel = document.getElementById("btnClosePanel");
    if (btnClosePanel) btnClosePanel.onclick = closePanel;
    
    const btnCancelPanel = document.getElementById("btnCancelPanel");
    if (btnCancelPanel) btnCancelPanel.onclick = closePanel;
    
    const form = document.getElementById("hopdongForm");
    if (form) form.onsubmit = saveHopDong;
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm hợp đồng"); return; }
    currentHopDong = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm hợp đồng mới";
    document.getElementById("hopdongForm").reset();
    document.getElementById("maHopDong").disabled = false;
    document.getElementById("tienCoc").readOnly = true;
    document.getElementById("hopdongPanel").style.display = "block";
    loadSelectOptions();
    
    const roomSelect = document.getElementById("selectRoom");
    roomSelect.onchange = updateTienCocByRoom;
    
    document.getElementById("hopdongPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openEditPanel(hopdong) {
    if (!isUserAdmin) { showError("Bạn không có quyền sửa hợp đồng"); return; }
    currentHopDong = hopdong;
    document.getElementById("panelTitle").innerText = `✏️ Sửa hợp đồng #${hopdong.maHopDong}`;
    document.getElementById("maHopDong").value = hopdong.maHopDong;
    document.getElementById("maHopDong").disabled = true;
    document.getElementById("ngayBatDau").value = hopdong.ngayBatDau;
    document.getElementById("ngayKetThuc").value = hopdong.ngayKetThuc;
    document.getElementById("tienCoc").value = hopdong.tienCoc;
    document.getElementById("tienCoc").readOnly = true;
    document.getElementById("trangThai").value = hopdong.trangThai;
    document.getElementById("hopdongPanel").style.display = "block";
    
    const currentStudent = hopdong.student ? { 
        mssv: hopdong.student.mssv, 
        name: hopdong.student.name 
    } : (hopdong.studentMssv ? { 
        mssv: hopdong.studentMssv, 
        name: hopdong.studentName 
    } : null);
    
    // ⭐ TẠO currentRoom VỚI DỮ LIỆU TỪ hopdong
    // Ưu tiên dùng dữ liệu từ hopdong.room nếu có
    let currentRoom = null;
    if (hopdong.room) {
        currentRoom = {
            maPhong: hopdong.room.maPhong,
            tenPhong: hopdong.room.tenPhong,
            soLuongSinhVienHienTai: hopdong.room.soLuongSinhVienHienTai || 0,
            sucChua: hopdong.room.sucChua || 0
        };
    } else if (hopdong.roomMaPhong) {
        currentRoom = {
            maPhong: hopdong.roomMaPhong,
            tenPhong: hopdong.roomTenPhong || 'Phòng ' + hopdong.roomMaPhong,
            soLuongSinhVienHienTai: 0,
            sucChua: 0
        };
    }
    
    loadSelectOptions(hopdong.studentMssv, hopdong.roomMaPhong, currentStudent, currentRoom);
    
    const roomSelect = document.getElementById("selectRoom");
    roomSelect.onchange = updateTienCocByRoom;
    
    document.getElementById("hopdongPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closePanel() {
    document.getElementById("hopdongPanel").style.display = "none";
    currentHopDong = null;
}

async function loadSelectOptions(selectedUserId = null, selectedRoomId = null, currentUser = null, currentRoom = null) {
    if (!isUserAdmin) return;
    try {
        // Lấy danh sách sinh viên chưa có phòng
        let availableStudents = await api.get("/students/availableRooms/list");
        
        let allStudents = [...availableStudents];
        if (currentUser) {
            const exists = allStudents.some(s => s.mssv === currentUser.mssv);
            if (!exists) {
                allStudents.unshift(currentUser);
            }
        }
        
        // Lấy danh sách phòng từ /rooms/search (có đầy đủ thông tin)
        const roomsResponse = await api.getWithParams("/rooms/search", { page: 0, size: 100 });
        const rooms = roomsResponse.content || [];
        
        const userSelect = document.getElementById("selectUser");
        const roomSelect = document.getElementById("selectRoom");
        
        // Tạo dropdown sinh viên
        let userOptions = '';
        if (currentUser) {
            userOptions += `<option value="${escapeHtml(currentUser.mssv)}" selected style="background:#e8f4fd; font-weight:bold;">⭐ ${escapeHtml(currentUser.name)} (MSSV: ${escapeHtml(currentUser.mssv)}) - Hiện tại</option>`;
        }
        
        const otherStudents = allStudents.filter(s => !currentUser || s.mssv !== currentUser.mssv);
        userOptions += otherStudents.map(u => `<option value="${escapeHtml(u.mssv)}">${escapeHtml(u.name)} (MSSV: ${escapeHtml(u.mssv)})</option>`).join('');
        
        // ⭐ TẠO DROPDOWN PHÒNG - LẤY DỮ LIỆU TỪ rooms (API response)
        let roomOptions = '';
        
        // Nếu có currentRoom, tìm trong rooms để lấy dữ liệu mới nhất
        let currentRoomData = currentRoom;
        if (currentRoom && currentRoom.maPhong) {
            const foundRoom = rooms.find(r => r.maPhong === currentRoom.maPhong);
            if (foundRoom) {
                currentRoomData = foundRoom;
            }
        }
        
        if (currentRoomData && currentRoomData.maPhong) {
            const soLuong = currentRoomData.soLuongSinhVienHienTai || 0;
            const sucChua = currentRoomData.sucChua || 0;
            roomOptions += `<option value="${currentRoomData.maPhong}" selected style="background:#e8f4fd; font-weight:bold;">🏠 ${escapeHtml(currentRoomData.tenPhong)} (ID: ${currentRoomData.maPhong}) (Số lượng: ${soLuong}/${sucChua}) - Hiện tại</option>`;
        }
        
        // ⭐ THÊM CÁC PHÒNG KHÁC (KHÔNG BAO GỒM PHÒNG HIỆN TẠI)
        const otherRooms = rooms.filter(r => !currentRoomData || r.maPhong !== currentRoomData.maPhong);
        roomOptions += otherRooms.map(r => {
            const soLuong = r.soLuongSinhVienHienTai || 0;
            const sucChua = r.sucChua || 0;
            const isFull = soLuong >= sucChua;
            const trangThaiText = isFull ? '🔴 Đã đầy' : `🟢 Còn ${sucChua - soLuong} chỗ`;
            return `<option value="${r.maPhong}" ${isFull ? 'disabled style="color:#999; background:#f0f0f0"' : ''}>${escapeHtml(r.tenPhong)} (ID: ${r.maPhong}) (Số lượng: ${soLuong}/${sucChua}) - ${trangThaiText}</option>`;
        }).join('');
        
        userSelect.innerHTML = '<option value="">-- Chọn sinh viên --</option>' + userOptions;
        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + roomOptions;
        
        if (selectedUserId && !currentUser) userSelect.value = selectedUserId;
        if (selectedRoomId && !currentRoomData) roomSelect.value = selectedRoomId;
        
    } catch (err) {
        console.error("Lỗi load options:", err);
    }
}

async function saveHopDong(e) {
    e.preventDefault();
    
    const formData = {
        maHopDong: Number(document.getElementById("maHopDong").value),
        ngayBatDau: document.getElementById("ngayBatDau").value,
        ngayKetThuc: document.getElementById("ngayKetThuc").value,
        tienCoc: Number(document.getElementById("tienCoc").value),
        trangThai: document.getElementById("trangThai").value,
        studentMssv: document.getElementById("selectUser").value,
        roomMaPhong: Number(document.getElementById("selectRoom").value)
    };
    
    if (!formData.maHopDong || !formData.studentMssv || !formData.roomMaPhong) {
        showError("Vui lòng điền đầy đủ thông tin");
        return;
    }
    
    try {
        showLoading();
        if (currentHopDong) {
            await api.put(`/hop-dong/${currentHopDong.maHopDong}`, formData);
            showSuccess("Cập nhật hợp đồng thành công!");
        } else {
            await api.post("/hop-dong", formData);
            showSuccess("Thêm hợp đồng thành công!");
        }
        closePanel();
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadData() {
    try {
        showLoading();
        searchMaHopDong = document.getElementById("searchMaHopDong")?.value || "";
        searchStudentName = document.getElementById("searchStudentName")?.value || "";
        searchStudentMssv = document.getElementById("searchStudentMssv")?.value || "";
        searchRoomMaPhong = document.getElementById("searchRoomMaPhong")?.value || "";
        searchTuNgay = document.getElementById("searchTuNgay")?.value || "";
        searchDenNgay = document.getElementById("searchDenNgay")?.value || "";
        filterTrangThai = document.getElementById("filterTrangThai")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchMaHopDong) params.searchMaHopDong = parseInt(searchMaHopDong);
        if (searchStudentName) params.searchStudentName = searchStudentName;
        if (searchStudentMssv) params.searchStudentMssv = searchStudentMssv;
        if (searchRoomMaPhong) params.searchRoomMaPhong = parseInt(searchRoomMaPhong);
        if (searchTuNgay) params.searchStartDate = searchTuNgay;
        if (searchDenNgay) params.searchEndDate = searchDenNgay;
        if (filterTrangThai) params.trangThai = filterTrangThai;

        const response = await api.getWithParams("/hop-dong/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("hopdong-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("hopdong-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:20px">Không có hợp đồng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(hd => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".hd-mahopdong").textContent = hd.maHopDong;
            row.querySelector(".hd-studentname").textContent = escapeHtml(hd.studentName || 'N/A');
            row.querySelector(".hd-studentmssv").textContent = escapeHtml(hd.studentMssv || 'N/A');
            row.querySelector(".hd-roommaphong").textContent = hd.roomMaPhong || 'N/A';
            row.querySelector(".hd-ngaybatdau").textContent = hd.ngayBatDau || '';
            row.querySelector(".hd-ngayketthuc").textContent = hd.ngayKetThuc || '';
            row.querySelector(".hd-tiencoc").textContent = (hd.tienCoc || 0).toLocaleString('vi-VN') + ' VNĐ';
            const isActive = hd.trangThai === 'Hiệu lực';
            row.querySelector(".hd-trangthai").innerHTML = `<span style="background:${isActive ? '#28a745' : '#ffc107'}; color:white; padding:4px 8px; border-radius:4px">${escapeHtml(hd.trangThai || 'Chưa rõ')}</span>`;
            
            const btnEdit = row.querySelector(".btn-edit-hd");
            const btnDelete = row.querySelector(".btn-delete-hd");
            btnEdit.onclick = () => openEditPanel(hd);
            if (isUserAdmin) {
                btnDelete.style.display = "inline-block";
                btnDelete.onclick = () => deleteHopDong(hd.maHopDong);
            }
            tbody.appendChild(row);
        });
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

async function performSearch() { 
    currentPage = 0; 
    await loadData(); 
}

function clearFilter() {
    document.getElementById("searchMaHopDong").value = "";
    document.getElementById("searchStudentName").value = "";
    document.getElementById("searchStudentMssv").value = "";
    document.getElementById("searchRoomMaPhong").value = "";
    document.getElementById("searchTuNgay").value = "";
    document.getElementById("searchDenNgay").value = "";
    document.getElementById("filterTrangThai").value = "";
    currentPage = 0;
    loadData();
}

async function deleteHopDong(id) {
    if (!confirm(`Xóa hợp đồng #${id}?`)) return;
    try {
        showLoading();
        await api.delete(`/hop-dong/${id}`);
        showSuccess("Đã xóa hợp đồng!");
        await loadData();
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