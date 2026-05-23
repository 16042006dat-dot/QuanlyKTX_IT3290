import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "maNv";
let sortDir = "asc";

let currentNhanVien = null;
let currentSubordinates = [];
let currentToaNhas = [];

async function init() {
    const template = document.getElementById("nhanvien-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #nhanvien-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Nhân viên");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
        await loadSuperiorOptions();
        await loadSubordinateOptions();
        await loadToaNhaOptions();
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
    
    const form = document.getElementById("nhanvienForm");
    if (form) form.onsubmit = saveNhanVien;
    
    const btnCloseDetailPanel = document.getElementById("btnCloseDetailPanel");
    if (btnCloseDetailPanel) btnCloseDetailPanel.onclick = closeAllPanels;
}

function closeAllPanels() {
    const panel = document.getElementById("nhanvienPanel");
    const detailPanel = document.getElementById("detailPanel");
    if (panel) panel.style.display = "none";
    if (detailPanel) detailPanel.style.display = "none";
    currentNhanVien = null;
    currentSubordinates = [];
    currentToaNhas = [];
}

function clearFilter() {
    document.getElementById("searchMaNv").value = "";
    document.getElementById("searchTen").value = "";
    document.getElementById("filterChucVu").value = "";
    currentPage = 0;
    loadData();
}

async function loadSuperiorOptions(selectedId = null, excludeId = null) {
    try {
        const response = await api.getWithParams("/nhan-vien/search", { page: 0, size: 100 });
        let nhanViens = response.content || [];
        
        if (excludeId) {
            nhanViens = nhanViens.filter(nv => nv.maNv !== excludeId);
        }
        
        const select = document.getElementById("maNguoiPhuTrach");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn cấp trên (không bắt buộc) --</option>' +
                nhanViens.map(nv => `<option value="${nv.maNv}">${escapeHtml(nv.fullName)} (${escapeHtml(nv.chucVu)})</option>`).join('');
        }
        if (selectedId) select.value = selectedId;
    } catch (err) {
        console.error("Lỗi load cấp trên:", err);
    }
}

async function loadSubordinateOptions(excludeId = null) {
    try {
        const response = await api.getWithParams("/nhan-vien/search", { page: 0, size: 100 });
        let nhanViens = response.content || [];
        
        nhanViens = nhanViens.filter(nv => {
            if (excludeId && nv.maNv === excludeId) return false;
            return !nv.nguoiPhuTrachName || nv.nguoiPhuTrachName === '---';
        });
        
        const select = document.getElementById("selectSubordinate");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn nhân viên để thêm làm cấp dưới --</option>' +
                nhanViens.map(nv => `<option value="${nv.maNv}">${escapeHtml(nv.fullName)} (${escapeHtml(nv.chucVu)}) - Mã: ${nv.maNv}</option>`).join('');
        }
    } catch (err) {
        console.error("Lỗi load cấp dưới:", err);
    }
}

async function loadToaNhaOptions(excludeIds = []) {
    try {
        const response = await api.getWithParams("/toa-nha/search", { page: 0, size: 100 });
        let toaNhas = response.content || [];
        
        toaNhas = toaNhas.filter(tn => {
            if (excludeIds.includes(tn.maToa)) return false;
            return !tn.nguoiQuanLy || tn.nguoiQuanLy === '---';
        });
        
        const select = document.getElementById("selectToaNha");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn tòa nhà để quản lý --</option>' +
                toaNhas.map(tn => `<option value="${tn.maToa}">${escapeHtml(tn.tenToa)} (Mã: ${tn.maToa})</option>`).join('');
        }
    } catch (err) {
        console.error("Lỗi load tòa nhà:", err);
    }
}

function renderSubordinatesList() {
    const container = document.querySelector(".subordinate-list-content");
    if (!container) return;
    
    if (!currentSubordinates || currentSubordinates.length === 0) {
        container.innerHTML = '<em>Chưa có cấp dưới</em>';
        return;
    }
    
    const template = document.getElementById("capduoi-row-template");
    container.innerHTML = '';
    
    currentSubordinates.forEach(sub => {
        const row = template.content.cloneNode(true);
        row.querySelector(".cd-manv").textContent = sub.maNv;
        row.querySelector(".cd-fullname").textContent = escapeHtml(sub.fullName);
        row.querySelector(".cd-chucvu").textContent = escapeHtml(sub.chucVu);
        const removeBtn = row.querySelector(".btn-remove-subordinate");
        removeBtn.dataset.id = sub.maNv;
        removeBtn.onclick = () => removeSubordinate(sub.maNv);
        container.appendChild(row);
    });
}

function renderToaNhasList() {
    const container = document.querySelector(".toanha-list-content");
    if (!container) return;
    
    if (!currentToaNhas || currentToaNhas.length === 0) {
        container.innerHTML = '<em>Chưa có tòa nhà quản lý</em>';
        return;
    }
    
    const template = document.getElementById("toanha-row-template");
    container.innerHTML = '';
    
    currentToaNhas.forEach(tn => {
        const row = template.content.cloneNode(true);
        row.querySelector(".tn-matoa").textContent = tn.maToa;
        row.querySelector(".tn-tentoa").textContent = escapeHtml(tn.tenToa);
        const removeBtn = row.querySelector(".btn-remove-toanha");
        removeBtn.dataset.id = tn.maToa;
        removeBtn.onclick = () => removeToaNha(tn.maToa);
        container.appendChild(row);
    });
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm nhân viên"); return; }
    closeAllPanels();
    currentNhanVien = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm nhân viên mới";
    document.getElementById("nhanvienForm").reset();
    document.getElementById("nhanvienPanel").style.display = "block";
    loadSuperiorOptions();
    document.getElementById("nhanvienPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openEditPanel(nv) {
    if (!isUserAdmin) { showError("Bạn không có quyền sửa nhân viên"); return; }
    closeAllPanels();
    currentNhanVien = nv;
    document.getElementById("panelTitle").innerText = `✏️ Sửa nhân viên #${nv.maNv}`;
    document.getElementById("fullName").value = nv.fullName || "";
    document.getElementById("chucVu").value = nv.chucVu || "";
    document.getElementById("soDienThoais").value = (nv.soDienThoais || []).join(", ");
    document.getElementById("nhanvienPanel").style.display = "block";
    loadSuperiorOptions(nv.nguoiPhuTrach?.maNv, nv.maNv);
    document.getElementById("nhanvienPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function saveNhanVien(e) {
    e.preventDefault();
    if (!isUserAdmin) return;
    
    const formData = {
        fullName: document.getElementById("fullName").value,
        chucVu: document.getElementById("chucVu").value,
        maNguoiPhuTrach: document.getElementById("maNguoiPhuTrach").value ? Number(document.getElementById("maNguoiPhuTrach").value) : null,
        soDienThoais: document.getElementById("soDienThoais").value.split(",").map(s => s.trim()).filter(s => s)
    };
    
    if (!formData.fullName || !formData.chucVu) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }
    
    try {
        showLoading();
        if (currentNhanVien) {
            await api.put(`/nhan-vien/${currentNhanVien.maNv}`, formData);
            showSuccess("Cập nhật nhân viên thành công!");
        } else {
            await api.post("/nhan-vien", formData);
            showSuccess("Thêm nhân viên thành công!");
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
        
        const maNv = document.getElementById("searchMaNv")?.value || "";
        const ten = document.getElementById("searchTen")?.value || "";
        const chucVu = document.getElementById("filterChucVu")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (maNv && maNv.trim() !== "") params.searchMaNv = parseInt(maNv);
        if (ten && ten.trim() !== "") params.searchTen = ten;
        if (chucVu && chucVu.trim() !== "") params.chucVu = chucVu;

        const response = await api.getWithParams("/nhan-vien/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("nhanvien-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("nhanvien-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px">Không có nhân viên nào<\/td><\/tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(nv => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".nv-manv").textContent = nv.maNv;
            row.querySelector(".nv-fullname").textContent = escapeHtml(nv.fullName);
            row.querySelector(".nv-chucvu").textContent = escapeHtml(nv.chucVu);
            row.querySelector(".nv-socapduoi").textContent = nv.soNhanVienCapDuoi || 0;
            row.querySelector(".nv-sotoa").textContent = nv.soToaNhaQuanLy || 0;
            
            const btnView = row.querySelector(".btn-view-nv");
            const btnEdit = row.querySelector(".btn-edit-nv");
            const btnDelete = row.querySelector(".btn-delete-nv");
            
            btnView.onclick = () => viewDetail(nv.maNv);
            if (isUserAdmin) {
                btnEdit.style.display = "inline-block";
                btnDelete.style.display = "inline-block";
                btnEdit.onclick = () => openEditPanel(nv);
                btnDelete.onclick = () => deleteNhanVien(nv.maNv);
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
        const nv = await api.get(`/nhan-vien/${id}`);
        
        closeAllPanels();
        
        currentNhanVien = nv;
        currentSubordinates = nv.nhanVienCapDuoi || [];
        currentToaNhas = nv.toaNhas || [];
        
        const detailTitle = document.getElementById("detailPanelTitle");
        if (detailTitle) detailTitle.innerText = `📋 Chi tiết nhân viên #${nv.maNv}`;
        
        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);
        
        clone.querySelector('.detail-manv').textContent = nv.maNv;
        clone.querySelector('.detail-fullname').textContent = escapeHtml(nv.fullName);
        clone.querySelector('.detail-chucvu').textContent = escapeHtml(nv.chucVu);
        clone.querySelector('.detail-nguoiphutrach').textContent = escapeHtml(nv.nguoiPhuTrach?.fullName || '---');
        clone.querySelector('.detail-sdt').textContent = (nv.soDienThoais || []).join(", ") || '---';
        clone.querySelector('.detail-socapduoi').textContent = nv.soNhanVienCapDuoi || 0;
        clone.querySelector('.detail-sotoa').textContent = nv.soToaNhaQuanLy || 0;
        
        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);
        
        renderSubordinatesList();
        renderToaNhasList();
        
        await loadSubordinateOptions(nv.maNv);
        await loadToaNhaOptions(currentToaNhas.map(t => t.maToa));
        
        const btnAddSubordinate = document.getElementById("btnAddSubordinate");
        const btnAddToaNha = document.getElementById("btnAddToaNha");
        
        if (btnAddSubordinate) {
            btnAddSubordinate.onclick = addSubordinate;
        }
        if (btnAddToaNha) {
            btnAddToaNha.onclick = addToaNha;
        }
        
        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("detailPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
}

async function addSubordinate() {
    const select = document.getElementById("selectSubordinate");
    const subordinateId = select.value;
    if (!subordinateId) {
        showError("Vui lòng chọn nhân viên để thêm làm cấp dưới");
        return;
    }
    
    try {
        showLoading();
        await api.post(`/nhan-vien/${currentNhanVien.maNv}/add-subordinate/${subordinateId}`);
        showSuccess("Đã thêm cấp dưới!");
        await viewDetail(currentNhanVien.maNv);
        select.value = "";
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function removeSubordinate(subordinateId) {
    if (!confirm("Xóa nhân viên này khỏi danh sách cấp dưới?")) return;
    
    try {
        showLoading();
        await api.delete(`/nhan-vien/${currentNhanVien.maNv}/remove-subordinate/${subordinateId}`);
        showSuccess("Đã gỡ cấp dưới!");
        await viewDetail(currentNhanVien.maNv);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function addToaNha() {
    const select = document.getElementById("selectToaNha");
    const toaNhaId = select.value;
    if (!toaNhaId) {
        showError("Vui lòng chọn tòa nhà để quản lý");
        return;
    }
    
    try {
        showLoading();
        await api.post(`/nhan-vien/${currentNhanVien.maNv}/add-toanha/${toaNhaId}`);
        showSuccess("Đã thêm tòa nhà quản lý!");
        await viewDetail(currentNhanVien.maNv);
        select.value = "";
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function removeToaNha(toaNhaId) {
    if (!confirm("Xóa tòa nhà này khỏi danh sách quản lý?")) return;
    
    try {
        showLoading();
        await api.delete(`/nhan-vien/${currentNhanVien.maNv}/remove-toanha/${toaNhaId}`);
        showSuccess("Đã gỡ tòa nhà!");
        await viewDetail(currentNhanVien.maNv);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function deleteNhanVien(id) {
    if (!confirm(`Xóa nhân viên #${id}?`)) return;
    try {
        showLoading();
        await api.delete(`/nhan-vien/${id}`);
        showSuccess("Đã xóa nhân viên!");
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