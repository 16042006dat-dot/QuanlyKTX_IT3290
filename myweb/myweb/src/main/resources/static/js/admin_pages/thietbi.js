import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

let currentPage = 0, pageSize = 10, totalPages = 0;
let currentEditId = null;
let currentThietBi = null;
const admin = isAdmin();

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
        document.getElementById('searchPhong').value = ''; 
        currentPage = 0; 
        load(); 
    };
    
    const btnPrevPage = document.getElementById('btnPrevPage');
    const btnNextPage = document.getElementById('btnNextPage');
    if (btnPrevPage) {
        btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; load(); } };
    }
    if (btnNextPage) {
        btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; load(); } };
    }
}

async function load() {
    try {
        showLoading();
        const searchName = document.getElementById('searchName')?.value || '';
        const searchPhong = document.getElementById('searchPhong')?.value || '';
        
        const params = { page: currentPage, size: pageSize };
        
        const res = await api.getWithParams('/thiet-bi', params);
        let list = res.content || [];
        totalPages = res.totalPages || 0;
        
        // Lọc phía client nếu có searchName hoặc searchPhong
        if (searchName) {
            list = list.filter(item => item.tenTb?.toLowerCase().includes(searchName.toLowerCase()));
        }
        if (searchPhong) {
            list = list.filter(item => item.maPhong == searchPhong);
        }
        
        const tbody = document.getElementById('tb-list-body');
        const pageInfo = document.getElementById('pageInfo');
        
        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${list.length} bản ghi)`;
        }
        
        tbody.innerHTML = '';
        if (!list.length) { 
            tbody.innerHTML = '<table><td colspan="5" style="text-align:center">Không có dữ liệu</td></tr>';
            return; 
        }
        
        list.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding:12px"><b>${item.maTb}</b></td>
                <td style="padding:12px">${escapeHtml(item.tenTb || '')}</td>
                <td style="padding:12px">${escapeHtml(item.tinhTrang || '')}</td>
                <td style="padding:12px">${item.tenPhong ? escapeHtml(item.tenPhong) + ' (Mã ' + item.maPhong + ')' : '<i>Chưa gán</i>'}</td>
                <td style="padding:12px; text-align:center">
                    ${admin ? `<button onclick="window.editTb(${item.maTb})" class="btn-edit">✏️</button> 
                    <button onclick="window.deleteTb(${item.maTb})" class="btn-delete">🗑️</button>` : ''}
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
        // Dùng GET /rooms (không có /search)
        const res = await api.getWithParams('/rooms/search', { page: 0, size: 200 });
        const rooms = res.content || [];
        const sel = document.getElementById('addMaPhong');
        if (!sel) return;
        sel.innerHTML = '<option value="">-- Chọn phòng --</option>' + 
            rooms.map(p => `<option value="${p.maPhong}">${escapeHtml(p.tenPhong)} (Mã ${p.maPhong}) - ${p.soLuongSinhVienHienTai || 0}/${p.sucChua} người</option>`).join('');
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
        document.getElementById('addTinhTrang').value = 'Hoạt động';
        document.getElementById('addNgay').value = new Date().toISOString().slice(0, 10);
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
        tenTb: document.getElementById('addTen').value,
        ngayTrangBi: document.getElementById('addNgay').value || null,
        tinhTrang: document.getElementById('addTinhTrang').value || null,
        maPhong: null
    };
    
    const maPhong = document.getElementById('addMaPhong').value;
    if (maPhong && maPhong !== '') {
        dto.maPhong = Number(maPhong);
    }
    
    if (!dto.tenTb) {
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

window.deleteTb = async function(id) { 
    if (!confirm('Xóa thiết bị này?')) return; 
    try { 
        showLoading(); 
        await api.delete(`/thiet-bi/${id}`); 
        showSuccess('Đã xóa thiết bị'); 
        await load(); 
    } catch(e){ 
        showError(e.message);
    } finally{ 
        hideLoading();
    }
}

window.editTb = async function(id) {
    try {
        showLoading();
        const item = await api.get(`/thiet-bi/${id}`);
        currentEditId = id;
        currentThietBi = item;
        
        document.getElementById('addTen').value = item.tenTb || '';
        document.getElementById('addNgay').value = item.ngayTrangBi ? item.ngayTrangBi.substring(0,10) : '';
        document.getElementById('addTinhTrang').value = item.tinhTrang || 'Hoạt động';
        
        await loadRoomOptions(item.maPhong || null);
        
        openAddPanel('edit');
        document.querySelector('#addPanel .detail-header h3').innerText = '✏️ Cập nhật thiết bị';
        
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

function escapeHtml(t) { 
    if (!t) return ''; 
    return String(t).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'})[m]); 
}

init();