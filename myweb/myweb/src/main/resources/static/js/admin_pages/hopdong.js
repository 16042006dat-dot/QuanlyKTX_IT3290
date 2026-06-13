import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, isQuanLy } from "../layout.js";
import { makeSearchable } from "../common/searchable-select.js";

const isUserAdmin = isAdmin();
const isUserQuanLy = isQuanLy();
const canWrite = isUserAdmin || isUserQuanLy;
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "contractId";
let sortDir = "asc";

let searchContractId = "";
let searchStudentName = "";
let searchStudentId = "";
let searchRoomId = "";
let searchFromDate = "";
let searchToDate = "";
let filterStatus = "";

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

async function updateDepositByRoom() {
    const roomId = document.getElementById("selectRoom").value;
    if (!roomId) return;

    try {
        const room = await api.get(`/rooms/${roomId}`);
        const price = room.price || 0;
        document.getElementById("deposit").value = price * 2;
    } catch (err) {
        console.error("Lỗi lấy giá phòng:", err);
    }
}

window.updateDepositByRoom = updateDepositByRoom;

function initEvents() {
    if (canWrite) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "block";
            btnAdd.onclick = openAddPanel;
        }
    }

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) searchBtn.onclick = performSearch;

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) btnClearFilter.onclick = clearFilter;

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };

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
    if (btnClosePanel) btnClosePanel.onclick = closePanel;

    const btnCancelPanel = document.getElementById("btnCancelPanel");
    if (btnCancelPanel) btnCancelPanel.onclick = closePanel;

    const form = document.getElementById("hopdongForm");
    if (form) form.onsubmit = saveHopDong;
}

function openAddPanel() {
    if (!canWrite) { showError("Bạn không có quyền thêm hợp đồng"); return; }
    currentHopDong = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm hợp đồng mới";
    document.getElementById("hopdongForm").reset();
    document.getElementById("contractIdGroup").style.display = "none"; // ID tự động tăng
    document.getElementById("deposit").readOnly = true;
    document.getElementById("hopdongPanel").style.display = "block";
    loadSelectOptions();

    const roomSelect = document.getElementById("selectRoom");
    roomSelect.onchange = updateDepositByRoom;

    document.getElementById("hopdongPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openEditPanel(hopdong) {
    if (!canWrite) { showError("Bạn không có quyền sửa hợp đồng"); return; }
    currentHopDong = hopdong;
    document.getElementById("panelTitle").innerText = `✏️ Sửa hợp đồng #${hopdong.contractId}`;
    document.getElementById("contractIdGroup").style.display = "block";
    document.getElementById("contractId").value = hopdong.contractId;
    document.getElementById("contractId").disabled = true;
    document.getElementById("startDate").value = hopdong.startDate;
    document.getElementById("endDate").value = hopdong.endDate;
    document.getElementById("deposit").value = hopdong.deposit;
    document.getElementById("deposit").readOnly = true;
    document.getElementById("status").value = hopdong.status;
    document.getElementById("hopdongPanel").style.display = "block";

    const currentStudent = hopdong.student ? {
        studentId: hopdong.student.studentId,
        fullName: hopdong.student.fullName
    } : (hopdong.studentId ? {
        studentId: hopdong.studentId,
        fullName: hopdong.studentName
    } : null);

    let currentRoom = null;
    if (hopdong.room) {
        currentRoom = {
            roomId: hopdong.room.roomId,
            roomName: hopdong.room.roomName,
            currentStudentCount: hopdong.room.currentStudentCount || 0,
            capacity: hopdong.room.capacity || 0
        };
    } else if (hopdong.roomId) {
        currentRoom = {
            roomId: hopdong.roomId,
            roomName: hopdong.roomName || 'Phòng ' + hopdong.roomId,
            currentStudentCount: 0,
            capacity: 0
        };
    }

    loadSelectOptions(hopdong.studentId, hopdong.roomId, currentStudent, currentRoom);

    const roomSelect = document.getElementById("selectRoom");
    roomSelect.onchange = updateDepositByRoom;

    document.getElementById("hopdongPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closePanel() {
    document.getElementById("hopdongPanel").style.display = "none";
    currentHopDong = null;
}

async function loadSelectOptions(selectedUserId = null, selectedRoomId = null, currentUser = null, currentRoom = null) {
    if (!canWrite) return;
    try {
        let availableStudents = await api.get("/students/availableRooms/list");

        let allStudents = [...availableStudents];
        if (currentUser) {
            const exists = allStudents.some(s => s.studentId === currentUser.studentId);
            if (!exists) {
                allStudents.unshift(currentUser);
            }
        }

        const roomsResponse = await api.getWithParams("/rooms/search", { page: 0, size: 100 });
        const rooms = roomsResponse.content || [];

        const userSelect = document.getElementById("selectUser");
        const roomSelect = document.getElementById("selectRoom");

        let userOptions = '';
        if (currentUser) {
            userOptions += `<option value="${escapeHtml(currentUser.studentId)}" selected style="background:#e8f4fd; font-weight:bold;">⭐ ${escapeHtml(currentUser.fullName)} (MSSV: ${escapeHtml(currentUser.studentId)}) - Hiện tại</option>`;
        }

        const otherStudents = allStudents.filter(s => !currentUser || s.studentId !== currentUser.studentId);
        userOptions += otherStudents.map(u => `<option value="${escapeHtml(u.studentId)}">${escapeHtml(u.fullName)} (MSSV: ${escapeHtml(u.studentId)})</option>`).join('');

        let roomOptions = '';

        let currentRoomData = currentRoom;
        if (currentRoom && currentRoom.roomId) {
            const foundRoom = rooms.find(r => r.roomId === currentRoom.roomId);
            if (foundRoom) {
                currentRoomData = foundRoom;
            }
        }

        if (currentRoomData && currentRoomData.roomId) {
            const cur = currentRoomData.currentStudentCount || 0;
            const cap = currentRoomData.capacity || 0;
            roomOptions += `<option value="${currentRoomData.roomId}" selected style="background:#e8f4fd; font-weight:bold;">🏠 ${escapeHtml(currentRoomData.roomName)} (ID: ${currentRoomData.roomId}) (Số lượng: ${cur}/${cap}) - Hiện tại</option>`;
        }

        const otherRooms = rooms.filter(r => !currentRoomData || r.roomId !== currentRoomData.roomId);
        roomOptions += otherRooms.map(r => {
            const cur = r.currentStudentCount || 0;
            const cap = r.capacity || 0;
            const isFull = cur >= cap;
            const statusText = isFull ? '🔴 Đã đầy' : `🟢 Còn ${cap - cur} chỗ`;
            return `<option value="${r.roomId}" ${isFull ? 'disabled style="color:#999; background:#f0f0f0"' : ''}>${escapeHtml(r.roomName)} (ID: ${r.roomId}) (Số lượng: ${cur}/${cap}) - ${statusText}</option>`;
        }).join('');

        userSelect.innerHTML = '<option value="">-- Chọn sinh viên --</option>' + userOptions;
        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + roomOptions;

        if (selectedUserId && !currentUser) userSelect.value = selectedUserId;
        if (selectedRoomId && !currentRoomData) roomSelect.value = selectedRoomId;

        // Combobox có tìm kiếm cho ô chọn sinh viên + phòng
        makeSearchable(userSelect, { placeholder: "-- Tìm / chọn sinh viên --" });
        makeSearchable(roomSelect, { placeholder: "-- Tìm / chọn phòng --" });
        if (userSelect._ssRefresh) userSelect._ssRefresh();
        if (roomSelect._ssRefresh) roomSelect._ssRefresh();

    } catch (err) {
        console.error("Lỗi load options:", err);
    }
}

async function saveHopDong(e) {
    e.preventDefault();

    const formData = {
        startDate: document.getElementById("startDate").value,
        endDate: document.getElementById("endDate").value,
        deposit: Number(document.getElementById("deposit").value),
        status: document.getElementById("status").value,
        studentId: document.getElementById("selectUser").value,
        roomId: Number(document.getElementById("selectRoom").value)
    };

    if (!formData.studentId || !formData.roomId || !formData.startDate || !formData.endDate) {
        showError("Vui lòng điền đầy đủ thông tin");
        return;
    }

    try {
        showLoading();
        if (currentHopDong) {
            await api.put(`/hop-dong/${currentHopDong.contractId}`, formData);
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
        searchContractId = document.getElementById("searchContractId")?.value || "";
        searchStudentName = document.getElementById("searchStudentName")?.value || "";
        searchStudentId = document.getElementById("searchStudentId")?.value || "";
        searchRoomId = document.getElementById("searchRoomId")?.value || "";
        searchFromDate = document.getElementById("searchFromDate")?.value || "";
        searchToDate = document.getElementById("searchToDate")?.value || "";
        filterStatus = document.getElementById("filterStatus")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchContractId) params.searchContractId = parseInt(searchContractId);
        if (searchStudentName) params.searchStudentName = searchStudentName;
        if (searchStudentId) params.searchStudentId = searchStudentId;
        if (searchRoomId) params.searchRoomId = parseInt(searchRoomId);
        if (searchFromDate) params.searchStartDate = searchFromDate;
        if (searchToDate) params.searchEndDate = searchToDate;
        if (filterStatus) params.status = filterStatus;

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
            row.querySelector(".hd-contractid").textContent = hd.contractId;
            row.querySelector(".hd-studentname").textContent = escapeHtml(hd.studentName || 'N/A');
            row.querySelector(".hd-studentid").textContent = escapeHtml(hd.studentId || 'N/A');
            row.querySelector(".hd-roomid").textContent = hd.roomId || 'N/A';
            row.querySelector(".hd-startdate").textContent = hd.startDate || '';
            row.querySelector(".hd-enddate").textContent = hd.endDate || '';
            row.querySelector(".hd-deposit").textContent = (hd.deposit || 0).toLocaleString('vi-VN') + ' VNĐ';
            const isActive = hd.status === 'ACTIVE' || hd.status === 'Hiệu lực' || hd.status === 'Đã duyệt';
            const statusText = isActive ? 'Hiệu lực' : (hd.status || 'Chưa rõ');
            row.querySelector(".hd-status").innerHTML = `<span style="background:${isActive ? '#28a745' : '#ffc107'}; color:white; padding:4px 8px; border-radius:4px">${escapeHtml(statusText)}</span>`;

            const btnEdit = row.querySelector(".btn-edit-hd");
            const btnDelete = row.querySelector(".btn-delete-hd");
            btnEdit.onclick = () => openEditPanel(hd);
            if (canWrite) {
                btnDelete.style.display = "inline-block";
                btnDelete.onclick = () => deleteHopDong(hd.contractId);
            }

            // HĐ "Chờ duyệt" -> hiện nút Duyệt / Từ chối (admin + quản lý)
            const isPending = hd.status === 'Chờ duyệt' || hd.status === 'PENDING' || hd.status === 'Chờ xử lý';
            if (isPending && canWrite) {
                const cell = btnEdit.parentElement;

                const btnApprove = document.createElement("button");
                btnApprove.textContent = "✅ Duyệt";
                btnApprove.style.cssText = "background:#27ae60;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;margin-right:5px";
                btnApprove.onclick = () => approveHopDong(hd.contractId);

                const btnReject = document.createElement("button");
                btnReject.textContent = "✖️ Từ chối";
                btnReject.style.cssText = "background:#e74c3c;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;margin-right:5px";
                btnReject.onclick = () => rejectHopDong(hd.contractId);

                cell.insertBefore(btnReject, cell.firstChild);
                cell.insertBefore(btnApprove, cell.firstChild);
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
    document.getElementById("searchContractId").value = "";
    document.getElementById("searchStudentName").value = "";
    document.getElementById("searchStudentId").value = "";
    document.getElementById("searchRoomId").value = "";
    document.getElementById("searchFromDate").value = "";
    document.getElementById("searchToDate").value = "";
    document.getElementById("filterStatus").value = "";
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

async function approveHopDong(id) {
    if (!confirm(`Duyệt hợp đồng #${id}? Sinh viên sẽ được xếp vào phòng.`)) return;
    try {
        showLoading();
        await api.put(`/hop-dong/${id}/approve`);
        showSuccess("Đã duyệt hợp đồng!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function rejectHopDong(id) {
    if (!confirm(`Từ chối / hủy hợp đồng #${id}?`)) return;
    try {
        showLoading();
        await api.put(`/hop-dong/${id}/cancel`);
        showSuccess("Đã từ chối hợp đồng!");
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
