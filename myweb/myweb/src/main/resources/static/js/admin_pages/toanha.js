import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maToa";
let sortDir = "asc";

let currentToaNha = null;
let currentRooms = [];

async function init() {
    const template = document.getElementById("toanha-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #toanha-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Tòa nhà");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
        await loadNhanVienOptions();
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

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) {
        btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };
    }

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            currentPage = 0;
            loadData();
        };
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) {
        btnClearFilter.onclick = clearFilter;
    }

    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadData();
        };
    });
    
    const btnClosePanel = document.getElementById("btnClosePanel");
    if (btnClosePanel) btnClosePanel.onclick = closeAllPanels;
    
    const btnCancelPanel = document.getElementById("btnCancelPanel");
    if (btnCancelPanel) btnCancelPanel.onclick = closeAllPanels;
    
    const form = document.getElementById("tnForm");
    if (form) form.onsubmit = saveToaNha;
    
    const btnCloseDetailPanel = document.getElementById("btnCloseDetailPanel");
    if (btnCloseDetailPanel) btnCloseDetailPanel.onclick = closeAllPanels;
}

function closeAllPanels() {
    const panel = document.getElementById("tnPanel");
    const detailPanel = document.getElementById("detailPanel");
    if (panel) panel.style.display = "none";
    if (detailPanel) detailPanel.style.display = "none";
    currentToaNha = null;
    currentRooms = [];
}

function clearFilter() {
    document.getElementById("searchMaToa").value = "";
    document.getElementById("searchTenToa").value = "";
    document.getElementById("searchNguoiQuanLy").value = "";
    currentPage = 0;
    loadData();
}


async function loadAvailableRooms(excludeIds = []) {
    try {
        const response = await api.get("/rooms/without-toanha");
        let rooms = response || [];
        
        rooms = rooms.filter(r => !excludeIds.includes(r.maPhong));
        
        const select = document.getElementById("selectRoomToAdd");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn phòng để thêm --</option>' +
                rooms.map(r => `<option value="${r.maPhong}">${escapeHtml(r.tenPhong)} (ID: ${r.maPhong}) - ${r.soLuongSinhVienHienTai || 0}/${r.sucChua} người</option>`).join('');
        }
    } catch (err) {
        console.error("Lỗi load phòng trống:", err);
    }
}

function renderRoomsList() {
    const container = document.querySelector(".room-list-content");
    if (!container) return;
    
    if (!currentRooms || currentRooms.length === 0) {
        container.innerHTML = '<em>Chưa có phòng nào</em>';
        return;
    }
    
    const template = document.getElementById("phong-row-template");
    container.innerHTML = '';
    
    currentRooms.forEach(room => {
        const row = template.content.cloneNode(true);
        row.querySelector(".room-maphong").textContent = room.maPhong;
        row.querySelector(".room-tenphong").textContent = escapeHtml(room.tenPhong);
        row.querySelector(".room-succhua").textContent = `${room.soLuongSinhVienHienTai || 0}/${room.sucChua}`;
        row.querySelector(".room-gia").textContent = `${(room.giaPhong || 0).toLocaleString()} VNĐ`;
        const removeBtn = row.querySelector(".btn-remove-room");
        removeBtn.dataset.id = room.maPhong;
        removeBtn.onclick = () => removeRoom(room.maPhong);
        container.appendChild(row);
    });
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm tòa nhà"); return; }
    closeAllPanels();
    currentToaNha = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm tòa nhà mới";
    document.getElementById("tnForm").reset();
    document.getElementById("tnPanel").style.display = "block";
    loadNhanVienOptions();
    document.getElementById("tnPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openEditPanel(tn) {
    if (!isUserAdmin) { showError("Bạn không có quyền sửa tòa nhà"); return; }
    closeAllPanels();
    currentToaNha = tn;
    document.getElementById("panelTitle").innerText = `✏️ Sửa tòa nhà #${tn.maToa}`;
    document.getElementById("tenToa").value = tn.tenToa || "";
    document.getElementById("soTang").value = tn.soTang || "";
    document.getElementById("ngayBD").value = tn.ngayBD || "";
    document.getElementById("tnPanel").style.display = "block";
    setTimeout(() => {
        document.getElementById("maNvQuanLy").value = tn.maNguoiQuanLy || "";
    }, 500);
    document.getElementById("tnPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function saveToaNha(e) {
    e.preventDefault();
    if (!isUserAdmin) return;
    
    const formData = {
        tenToa: document.getElementById("tenToa").value,
        soTang: Number(document.getElementById("soTang").value),
        ngayBD: document.getElementById("ngayBD").value,
    };
    
    if (!formData.tenToa || !formData.soTang || !formData.ngayBD ) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    
    try {
        showLoading();
        if (currentToaNha) {
            await api.put(`/toa-nha/${currentToaNha.maToa}`, formData);
            showSuccess("Cập nhật tòa nhà thành công!");
        } else {
            await api.post("/toa-nha", formData);
            showSuccess("Thêm tòa nhà thành công!");
        }
        closeAllPanels();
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
        
        const maToa = document.getElementById("searchMaToa")?.value || "";
        const tenToa = document.getElementById("searchTenToa")?.value || "";
        const nguoiQuanLy = document.getElementById("searchNguoiQuanLy")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (maToa && maToa.trim() !== "") params.maToa = parseInt(maToa);
        if (tenToa && tenToa.trim() !== "") params.searchTenToa = tenToa;
        if (nguoiQuanLy && nguoiQuanLy.trim() !== "") params.nguoiQuanLy = nguoiQuanLy;

        const response = await api.getWithParams("/toa-nha/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("toanha-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("toanha-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px">Không có tòa nhà nào</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(tn => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".tn-matoa").textContent = tn.maToa;
            row.querySelector(".tn-tentoa").textContent = escapeHtml(tn.tenToa);
            row.querySelector(".tn-sotang").textContent = tn.soTang || 0;
            row.querySelector(".tn-quanly").textContent = escapeHtml(tn.nguoiQuanLy || 'N/A');
            row.querySelector(".tn-sophong").textContent = tn.soPhong || 0;
            
            const btnView = row.querySelector(".btn-view-tn");
            const btnEdit = row.querySelector(".btn-edit-tn");
            const btnDelete = row.querySelector(".btn-delete-tn");
            
            btnView.onclick = () => viewDetail(tn.maToa);
            if (isUserAdmin) {
                btnEdit.style.display = "inline-block";
                btnDelete.style.display = "inline-block";
                btnEdit.onclick = () => openEditPanel(tn);
                btnDelete.onclick = () => deleteToaNha(tn.maToa);
            }
            tbody.appendChild(row);
        });
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

async function viewDetail(id) {
    try {
        showLoading();
        const tn = await api.get(`/toa-nha/${id}`);
        
        closeAllPanels();
        
        currentToaNha = tn;
        currentRooms = tn.rooms || [];
        
        const detailTitle = document.getElementById("detailPanelTitle");
        if (detailTitle) detailTitle.innerText = `📋 Chi tiết tòa nhà #${tn.maToa}`;
        
        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);
        
        clone.querySelector('.detail-matoa').textContent = tn.maToa;
        clone.querySelector('.detail-tentoa').textContent = escapeHtml(tn.tenToa);
        clone.querySelector('.detail-sotang').textContent = tn.soTang;
        clone.querySelector('.detail-ngaybd').textContent = tn.ngayBD || 'N/A';
        clone.querySelector('.detail-quanly').textContent = escapeHtml(tn.tenNguoiQuanLy || 'N/A');
        clone.querySelector('.detail-sophong').textContent = (tn.rooms || []).length;
        
        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);
        
        renderRoomsList();
        
        await loadAvailableRooms(currentRooms.map(r => r.maPhong));
        
        const btnAddRoom = document.getElementById("btnAddRoom");
        if (btnAddRoom) {
            btnAddRoom.onclick = addRoom;
        }
        
        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("detailPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
}

async function addRoom() {
    const select = document.getElementById("selectRoomToAdd");
    const roomId = select.value;
    if (!roomId) {
        showError("Vui lòng chọn phòng để thêm");
        return;
    }
    
    try {
        showLoading();
        await api.post(`/toa-nha/${currentToaNha.maToa}/add-room/${roomId}`);
        showSuccess("Đã thêm phòng vào tòa nhà!");
        await viewDetail(currentToaNha.maToa);
        select.value = "";
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function removeRoom(roomId) {
    if (!confirm("Gỡ phòng này khỏi tòa nhà?")) return;
    
    try {
        showLoading();
        await api.delete(`/toa-nha/${currentToaNha.maToa}/remove-room/${roomId}`);
        showSuccess("Đã gỡ phòng!");
        await viewDetail(currentToaNha.maToa);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function deleteToaNha(id) {
    if (!confirm(`Xóa tòa nhà #${id}? (Phòng trong tòa sẽ bị mất liên kết)`)) return;
    try {
        showLoading();
        await api.delete(`/toa-nha/${id}`);
        showSuccess("Đã xóa tòa nhà!");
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