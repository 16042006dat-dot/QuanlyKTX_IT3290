import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

let currentPage = 0, pageSize = 10, totalPages = 0;
let currentEditId = null;
const admin = isAdmin();

async function init() {
    const tpl = document.getElementById('tb-template');
    if (!tpl) return console.error('Template missing');
    const html = tpl.innerHTML;
    checkAuth();
    renderLayout('Thiết bị - Phụ huynh');
    const container = document.getElementById('app-content');
    container.innerHTML = html;
    document.getElementById('btnOpenAdd').onclick = openAddPanel;
    document.getElementById('btnCloseAddPanel').onclick = closeAddPanel;
    document.getElementById('btnCancelAdd').onclick = closeAddPanel;
    document.getElementById('addForm').onsubmit = saveNew;
    document.getElementById('btnSearch').onclick = () => { currentPage = 0; load(); };
    document.getElementById('btnClearFilter').onclick = () => { document.getElementById('searchName').value=''; document.getElementById('searchPhong').value=''; currentPage=0; load(); };
    await loadRoomOptions();
    await load();
}

async function load() {
    try {
        showLoading();
        const params = { page: currentPage, size: pageSize };
        const res = await api.getWithParams('/thiet-bi', params);
        const list = res.content || res.content || [];
        const tbody = document.getElementById('tb-list-body');
        tbody.innerHTML = '';
        if (!list.length) { tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Không có dữ liệu</td></tr>'; return; }
        list.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.maTb}</td>
                <td>${escapeHtml(item.tenTb || '')}</td>
                <td>${escapeHtml(item.tinhTrang || '')}</td>
                <td>${item.tenPhong ? escapeHtml(item.tenPhong) + ' (Mã '+item.maPhong+')' : '<i>Chưa gán</i>'}</td>
                <td>${admin ? `<button onclick="window.editTb(${item.maTb})">✏️</button> <button onclick="window.deleteTb(${item.maTb})">🗑️</button>` : ''}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) { showError(err.message); } finally { hideLoading(); }
}

async function loadRoomOptions() {
    try {
        const res = await api.getWithParams('/rooms', { page:0, size:200 });
        const opts = res.content || [];
        const sel = document.getElementById('addMaPhong');
        if (!sel) return;
        sel.innerHTML = '<option value="">-- Không gán --</option>' + opts.map(p => `<option value="${p.maPhong}">${escapeHtml(p.tenPhong)} (Mã ${p.maPhong})</option>`).join('');
    } catch (err) { console.warn('Không thể tải phòng', err.message); }
}

async function openAddPanel(mode = 'add') {
    const panel = document.getElementById('addPanel');
    if (!panel) return;
    await loadRoomOptions();
    if (mode === 'add') {
        currentEditId = null;
        document.querySelector('#addPanel .detail-header h3').innerText = '➕ Thêm thiết bị';
        document.getElementById('addForm').reset();
        document.getElementById('addTinhTrang').value = 'Hoạt động';
    } else {
        document.querySelector('#addPanel .detail-header h3').innerText = '✏️ Cập nhật thiết bị';
    }
    panel.style.display = 'block';
}
function closeAddPanel() { document.getElementById('addPanel').style.display='none'; currentEditId = null; }

async function saveNew(e) {
    e.preventDefault();
    const dto = {
        tenTb: document.getElementById('addTen').value,
        ngayTrangBi: document.getElementById('addNgay').value || null,
        tinhTrang: document.getElementById('addTinhTrang').value || null,
        maPhong: null };
    if(document.getElementById('addMaPhong')) dto.maPhong = document.getElementById('addMaPhong').value ? Number(document.getElementById('addMaPhong').value) : null;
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
    } catch (err) { showError(err.message); } finally { hideLoading(); }
}

window.deleteTb = async function(id){ if(!confirm('Xóa thiết bị?')) return; try{ showLoading(); await api.delete(`/thiet-bi/${id}`); showSuccess('Đã xóa'); await load(); } catch(e){ showError(e.message);} finally{ hideLoading(); }}
window.editTb = async function(id){
    try {
        showLoading();
        const item = await api.get(`/thiet-bi/${id}`);
        document.getElementById('addTen').value = item.tenTb || '';
        document.getElementById('addNgay').value = item.ngayTrangBi ? item.ngayTrangBi.substring(0,10) : '';
        document.getElementById('addTinhTrang').value = item.tinhTrang || 'Hoạt động';
        document.getElementById('addMaPhong').value = item.maPhong || '';
        currentEditId = id;
        openAddPanel('edit');
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

function escapeHtml(t){ if(!t) return ''; return String(t).replace(/[&<>"]+/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]); }

init();
