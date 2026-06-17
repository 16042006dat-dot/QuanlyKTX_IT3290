import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, isBaoDuong } from "../layout.js";

let currentPage = 0, pageSize = 10, totalPages = 0;
let currentEditId = null;
let currentThietBi = null;
const admin = isAdmin();
const canUpdateStatus = admin || isBaoDuong();

async function init() {
    const tpl = document.getElementById('tb-template');
    if (!tpl) return console.error('Template missing');
    const html = tpl.innerHTML;
    checkAuth();
    renderLayout('Thiết bị');
    const container = document.getElementById('app-content');
    container.innerHTML = html;

    initEvents();
    await loadRoomOptions();
    await load();
}

function initEvents() {
    document.getElementById('btnOpenAdd').onclick = () => openAddPanel('add');
    document.getElementById('btnCloseAddPanel').onclick = closeAddPanel;
    document.getElementById('btnCancelAdd').onclick = closeAddPanel;
    document.getElementById('addForm').onsubmit = saveThietBi;
    document.getElementById('btnSearch').onclick = () => { currentPage = 0; load(); };
    document.getElementById('btnClearFilter').onclick = () => {
        document.getElementById('searchName').value = '';
        document.getElementById('searchRoom').value = '';
        const checkMaintenance = document.getElementById('searchMaintenanceDue');
        if (checkMaintenance) checkMaintenance.checked = false;
        currentPage = 0;
        load();
    };

    const btnPrevPage = document.getElementById('btnPrevPage');
    const btnNextPage = document.getElementById('btnNextPage');
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; load(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; load(); } };
}

async function load() {
    try {
        showLoading();
        const searchName = document.getElementById('searchName')?.value || '';
        const searchRoom = document.getElementById('searchRoom')?.value || '';
        const searchMaintenanceDue = document.getElementById('searchMaintenanceDue')?.checked || false;

        const params = { page: currentPage, size: pageSize, maintenanceDue: searchMaintenanceDue };

        const res = await api.getWithParams('/thiet-bi', params);
        let list = res.content || [];
        totalPages = res.totalPages || 0;

        if (searchName) {
            list = list.filter(item => item.equipmentName?.toLowerCase().includes(searchName.toLowerCase()));
        }
        if (searchRoom) {
            list = list.filter(item => item.roomId == searchRoom);
        }

        const tbody = document.getElementById('tb-list-body');
        const pageInfo = document.getElementById('pageInfo');

        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${list.length} bản ghi)`;

        tbody.innerHTML = '';
        if (!list.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Không có dữ liệu</td></tr>';
            return;
        }

        list.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding:12px"><b>${item.equipmentId}</b></td>
                <td style="padding:12px">${escapeHtml(item.equipmentName || '')}</td>
                <td style="padding:12px">${escapeHtml(item.status || '')}</td>
                <td style="padding:12px">${item.roomName ? escapeHtml(item.roomName) + ' (Mã ' + item.roomId + ')' : '<i>Chưa gán</i>'}</td>
                <td style="padding:12px; color: ${item.nextMaintenanceDate && new Date(item.nextMaintenanceDate) <= new Date() ? '#e74c3c; font-weight:bold;' : 'inherit'};">${item.nextMaintenanceDate ? escapeHtml(item.nextMaintenanceDate.substring(0, 10)) : '<i>Chưa có</i>'}</td>
                <td style="padding:12px; text-align:center">
                    ${admin ? `<button onclick="window.editTb(${item.equipmentId})" class="btn-edit">✏️</button>
                    <button onclick="window.deleteTb(${item.equipmentId})" class="btn-delete">🗑️</button>` : ''}
                    ${canUpdateStatus && !admin ? `<select onchange="window.updateTbStatus(${item.equipmentId}, this.value)" style="padding:4px 8px;border:1px solid #ddd;border-radius:6px;font-size:13px">
                        ${["Hoạt động","Hỏng","Đang sửa"].map(s => `<option value="${s}" ${s===item.status?"selected":""}>${s}</option>`).join("")}
                    </select>` : ''}
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

async function loadRoomOptions(selectedRoomId = null) {
    try {
        const res = await api.getWithParams('/rooms/search', { page: 0, size: 200 });
        const rooms = res.content || [];
        const sel = document.getElementById('addRoomId');
        if (!sel) return;
        sel.innerHTML = '<option value="">-- Chọn phòng --</option>' +
            rooms.map(p => `<option value="${p.roomId}">${escapeHtml(p.roomName)} (Mã ${p.roomId}) - ${p.currentStudentCount || 0}/${p.capacity} người</option>`).join('');
        if (selectedRoomId) sel.value = selectedRoomId;
    } catch (err) {
        console.warn('Không thể tải phòng', err.message);
    }
}

function openAddPanel(mode = 'add') {
    const panel = document.getElementById('addPanel');
    if (!panel) return;

    if (mode === 'add') {
        currentEditId = null;
        currentThietBi = null;
        document.querySelector('#addPanel .detail-header h3').innerText = '➕ Thêm thiết bị';
        document.getElementById('addForm').reset();
        document.getElementById('addStatus').value = 'Hoạt động';
        document.getElementById('addDate').value = new Date().toISOString().slice(0, 10);
        document.getElementById('addNextMaintenanceDate').value = '';
        loadRoomOptions();
    }
    panel.style.display = 'block';
}

function closeAddPanel() {
    document.getElementById('addPanel').style.display = 'none';
    currentEditId = null;
    currentThietBi = null;
}

async function saveThietBi(e) {
    e.preventDefault();

    const dto = {
        equipmentName: document.getElementById('addName').value,
        providedDate: document.getElementById('addDate').value || null,
        status: document.getElementById('addStatus').value || null,
        nextMaintenanceDate: document.getElementById('addNextMaintenanceDate').value || null,
        roomId: null
    };

    const roomId = document.getElementById('addRoomId').value;
    if (roomId && roomId !== '') dto.roomId = Number(roomId);

    if (!dto.equipmentName) {
        showError('Vui lòng nhập tên thiết bị');
        return;
    }

    try {
        showLoading();
        if (currentEditId) {
            await api.put(`/thiet-bi/${currentEditId}`, dto);
            showSuccess('Cập nhật thiết bị thành công');
        } else {
            await api.post('/thiet-bi', dto);
            showSuccess('Đã thêm thiết bị');
        }
        closeAddPanel();
        await load();
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

window.updateTbStatus = async function(id, status) {
    try {
        showLoading();
        await api.patch(`/thiet-bi/${id}/status`, { status });
        showSuccess("Đã cập nhật trạng thái");
        await load();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.deleteTb = async function(id) {
    if (!confirm('Xóa thiết bị này?')) return;
    try {
        showLoading();
        await api.delete(`/thiet-bi/${id}`);
        showSuccess('Đã xóa thiết bị');
        await load();
    } catch(e) {
        showError(e.message);
    } finally {
        hideLoading();
    }
};

window.editTb = async function(id) {
    try {
        showLoading();
        const item = await api.get(`/thiet-bi/${id}`);
        currentEditId = id;
        currentThietBi = item;

        document.getElementById('addName').value = item.equipmentName || '';
        document.getElementById('addDate').value = item.providedDate ? item.providedDate.substring(0,10) : '';
        document.getElementById('addNextMaintenanceDate').value = item.nextMaintenanceDate ? item.nextMaintenanceDate.substring(0,10) : '';
        document.getElementById('addStatus').value = item.status || 'Hoạt động';

        await loadRoomOptions(item.roomId || null);

        openAddPanel('edit');
        document.querySelector('#addPanel .detail-header h3').innerText = '✏️ Cập nhật thiết bị';

    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
};

function escapeHtml(t) {
    if (!t) return '';
    return String(t).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'})[m]);
}

init();
