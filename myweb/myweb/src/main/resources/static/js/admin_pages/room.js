import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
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

let currentRoom = null;

async function init() {
    
    const template = document.getElementById("room-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #room-template");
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
    }
}

function initEvents() {
    if (isUserAdmin) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openAddPanel;
        }
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) {
        btnClearFilter.onclick = clearFilter;
    }

    const btnAdd = document.getElementById("btnOpenAdd");
    if (btnAdd && isUserAdmin) btnAdd.onclick = openAddPanel;

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) searchBtn.onclick = performSearch;

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadRooms(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadRooms(); } };

    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadRooms();
        };
    });
    
    const btnCloseRoomPanel = document.getElementById("btnCloseRoomPanel");
    if (btnCloseRoomPanel) btnCloseRoomPanel.onclick = closeRoomPanel;
    
    const btnCancelRoom = document.getElementById("btnCancelRoom");
    if (btnCancelRoom) btnCancelRoom.onclick = closeRoomPanel;
    
    const roomForm = document.getElementById("roomForm");
    if (roomForm) roomForm.onsubmit = saveRoom;
    
    const btnCloseMemberPanel = document.getElementById("btnCloseMemberPanel");
    if (btnCloseMemberPanel) btnCloseMemberPanel.onclick = closeMemberPanel;
    const btnCloseDevicePanel = document.getElementById("btnCloseDevicePanel");
    if (btnCloseDevicePanel) btnCloseDevicePanel.onclick = closeDevicePanel;
}

function clearFilter() {
    // Xóa giá trị các ô tìm kiếm
    document.getElementById("searchTenPhong").value = "";
    document.getElementById("searchMaPhong").value = "";
    document.getElementById("minGia").value = "";
    document.getElementById("maxGia").value = "";
    document.getElementById("filterTinhTrang").value = "";
    
    // Reset biến lọc
    searchTenPhong = "";
    searchMaPhong = "";
    minGia = "";
    maxGia = "";
    filterTinhTrang = "";
    
    // Reset về trang đầu và tải lại
    currentPage = 0;
    loadRooms();
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm phòng"); return; }
    closeMemberPanel();
    document.getElementById("roomPanelTitle").innerText = "➕ Thêm phòng mới";
    document.getElementById("roomForm").reset();
    document.getElementById("maPhong").disabled = false;
    document.getElementById("roomPanel").style.display = "block";
    document.getElementById("roomPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openEditPanel(room) {
    if (!isUserAdmin) { showError("Bạn không có quyền sửa phòng"); return; }
    currentRoom = room;
    closeMemberPanel();
    document.getElementById("roomPanelTitle").innerText = "✏️ Sửa phòng #" + room.maPhong;
    document.getElementById("maPhong").value = room.maPhong;
    document.getElementById("maPhong").disabled = true;
    document.getElementById("tenPhong").value = room.tenPhong || "";
    document.getElementById("sucChua").value = room.sucChua || "";
    document.getElementById("giaPhong").value = room.giaPhong || "";
    document.getElementById("tinhTrang").value = room.tinhTrang || "";
    document.getElementById("roomPanel").style.display = "block";
    document.getElementById("roomPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeRoomPanel() {
    document.getElementById("roomPanel").style.display = "none";
    currentRoom = null;
}

function closeMemberPanel() {
    document.getElementById("memberPanel").style.display = "none";
}

function closeDevicePanel() {
    document.getElementById("devicePanel").style.display = "none";
}

async function saveRoom(e) {
    e.preventDefault();
    
    const roomData = {
        maPhong: Number(document.getElementById("maPhong").value),
        tenPhong: document.getElementById("tenPhong").value,
        sucChua: Number(document.getElementById("sucChua").value),
        giaPhong: Number(document.getElementById("giaPhong").value),
        tinhTrang: document.getElementById("tinhTrang").value
    };
    
    if (!roomData.maPhong || !roomData.tenPhong) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    
    try {
        showLoading();
        if (currentRoom) {
            await api.put(`/rooms/${currentRoom.maPhong}`, roomData);
            showSuccess("Cập nhật phòng thành công!");
        } else {
            await api.post("/rooms", roomData);
            showSuccess("Thêm phòng thành công!");
        }
        closeRoomPanel();
        await loadRooms();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadRooms() {
    try {
        showLoading();
        searchTenPhong = document.getElementById("searchTenPhong")?.value || "";
        searchMaPhong = document.getElementById("searchMaPhong")?.value || "";
        minGia = document.getElementById("minGia")?.value || "";
        maxGia = document.getElementById("maxGia")?.value || "";
        filterTinhTrang = document.getElementById("filterTinhTrang")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchTenPhong) params.searchTenPhong = searchTenPhong;
        if (searchMaPhong) params.searchMaPhong = parseInt(searchMaPhong);
        if (minGia) params.minGia = parseFloat(minGia);
        if (maxGia) params.maxGia = parseFloat(maxGia);
        if (filterTinhTrang) params.tinhTrang = filterTinhTrang;

        const response = await api.getWithParams("/rooms/search", params);
        const rooms = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("room-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("room-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${rooms.length} bản ghi)`;

        if (!rooms || rooms.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px">Không có phòng nào</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        rooms.forEach(room => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".room-maphong").textContent = room.maPhong;
            row.querySelector(".room-tenphong").textContent = escapeHtml(room.tenPhong);
            const soLuong = room.soLuongSinhVienHienTai || 0;
            const sucChua = room.sucChua || 0;
            row.querySelector(".room-soluong").textContent = `${soLuong} / ${sucChua}`;
            row.querySelector(".room-gia").textContent = (room.giaPhong || 0).toLocaleString() + " VNĐ";
            const isFull = soLuong >= sucChua;
            row.querySelector(".room-tinhtrang").innerHTML = `<span style="background:${isFull ? '#dc3545' : '#28a745'}; color:white; padding:4px 8px; border-radius:4px">${isFull ? 'Đầy' : 'Trống'}</span>`;
            
            const btnMembers = row.querySelector(".btn-view-members");
            btnMembers.onclick = () => viewRoomMembers(room.maPhong);
            const btnDevices = row.querySelector(".btn-view-devices");
            if (btnDevices) btnDevices.onclick = () => viewRoomDevices(room.maPhong);
            
            if (isUserAdmin) {
                const btnEdit = row.querySelector(".btn-edit-room");
                const btnDelete = row.querySelector(".btn-delete-room");
                btnEdit.style.display = "inline-block";
                btnDelete.style.display = "inline-block";
                btnEdit.onclick = () => openEditPanel(room);
                btnDelete.onclick = () => deleteRoom(room.maPhong);
            }
            tbody.appendChild(row);
        });
    } catch (err) {
        showError("Lỗi tải danh sách: " + err.message);
    } finally {
        hideLoading();
    }
}

async function performSearch() { currentPage = 0; await loadRooms(); }

async function viewRoomMembers(roomId) {
    try {
        closeDevicePanel();
        showLoading();
        const room = await api.get(`/rooms/${roomId}`);
        const students = room.students || [];
        
        const memberPanel = document.getElementById("memberPanel");
        const memberContent = document.getElementById("memberListContent");
        const memberTitle = document.getElementById("memberPanelTitle");
        const memberTemplate = document.getElementById("member-list-template");
        
        memberTitle.innerText = `👥 Thành viên phòng ${room.tenPhong}`;
        
        if (students.length === 0) {
            memberContent.innerHTML = `<div style="text-align:center; padding:40px; color:#666">Phòng chưa có sinh viên nào</div>`;
        } else {
            const clone = memberTemplate.content.cloneNode(true);
            const tbody = clone.querySelector(".member-tbody");
            students.forEach(s => {
                const row = document.createElement("tr");
                row.style.borderBottom = "1px solid #eee";
                row.innerHTML = `
                    <td style="padding:8px">${escapeHtml(s.mssv)}</td>
                    <td style="padding:8px">${escapeHtml(s.name)}</td>
                    <td style="padding:8px">${escapeHtml(s.className || 'N/A')}</td>
                `;
                tbody.appendChild(row);
            });
            memberContent.innerHTML = "";
            memberContent.appendChild(clone);
        }
        
        closeRoomPanel();
        memberPanel.style.display = "block";
        memberPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải danh sách thành viên: " + err.message);
    } finally {
        hideLoading();
    }
}

async function viewRoomDevices(roomId) {
    try {
        closeMemberPanel();
        showLoading();
        const room = await api.get(`/rooms/${roomId}`);
        const devices = await api.get(`/thiet-bi/room/${roomId}`);

        const devicePanel = document.getElementById("devicePanel");
        const deviceContent = document.getElementById("deviceListContent");
        const deviceTitle = document.getElementById("devicePanelTitle");
        const deviceTemplate = document.getElementById("device-list-template");

        deviceTitle.innerText = `🔌 Thiết bị phòng ${room.tenPhong}`;

        if (!devices || devices.length === 0) {
            deviceContent.innerHTML = `<div style="text-align:center; padding:40px; color:#666">Phòng chưa có thiết bị nào</div>`;
        } else {
            const clone = deviceTemplate.content.cloneNode(true);
            const tbody = clone.querySelector('.device-tbody');
            devices.forEach(d => {
                const row = document.createElement('tr');
                row.style.borderBottom = '1px solid #eee';
                row.innerHTML = `
                    <td style="padding:8px">${d.maTb}</td>
                    <td style="padding:8px">${escapeHtml(d.tenTb || '')}</td>
                    <td style="padding:8px">${escapeHtml(d.tinhTrang || '')}</td>
                    <td style="padding:8px">${d.ngayTrangBi || ''}</td>
                `;
                tbody.appendChild(row);
            });
            deviceContent.innerHTML = '';
            deviceContent.appendChild(clone);
        }

        closeRoomPanel();
        devicePanel.style.display = 'block';
        devicePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError('Lỗi tải thiết bị: ' + err.message);
    } finally {
        hideLoading();
    }
}

async function deleteRoom(id) {
    if (!confirm(`Xóa phòng ${id}? Sẽ xóa tất cả hợp đồng liên quan!`)) return;
    try {
        showLoading();
        await api.delete(`/rooms/${id}`);
        showSuccess("Đã xóa phòng!");
        await loadRooms();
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