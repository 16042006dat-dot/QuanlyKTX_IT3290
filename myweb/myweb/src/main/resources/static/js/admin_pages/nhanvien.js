import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

const isUserAdmin = isAdmin();
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "staffId";
let sortDir = "asc";

let currentNhanVien = null;
let currentSubordinates = [];
let currentBuildings = [];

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
        await loadSupervisorOptions();
        await loadSubordinateOptions();
        await loadBuildingOptions();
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
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            currentPage = 0;
            loadData();
        };
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) btnClearFilter.onclick = clearFilter;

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
    currentBuildings = [];
}

function clearFilter() {
    document.getElementById("searchStaffId").value = "";
    document.getElementById("searchName").value = "";
    document.getElementById("filterPosition").value = "";
    currentPage = 0;
    loadData();
}

async function loadSupervisorOptions(selectedId = null, excludeId = null) {
    try {
        const response = await api.getWithParams("/nhan-vien/search", { page: 0, size: 100 });
        let nhanViens = response.content || [];

        if (excludeId) {
            nhanViens = nhanViens.filter(nv => nv.staffId !== excludeId);
        }

        const select = document.getElementById("supervisorId");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn cấp trên (không bắt buộc) --</option>' +
                nhanViens.map(nv => `<option value="${nv.staffId}">${escapeHtml(nv.fullName)} (${escapeHtml(nv.position)})</option>`).join('');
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
            if (excludeId && nv.staffId === excludeId) return false;
            return !nv.supervisorName || nv.supervisorName === '---';
        });

        const select = document.getElementById("selectSubordinate");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn nhân viên để thêm làm cấp dưới --</option>' +
                nhanViens.map(nv => `<option value="${nv.staffId}">${escapeHtml(nv.fullName)} (${escapeHtml(nv.position)}) - Mã: ${nv.staffId}</option>`).join('');
        }
    } catch (err) {
        console.error("Lỗi load cấp dưới:", err);
    }
}

async function loadBuildingOptions(excludeIds = []) {
    try {
        const response = await api.getWithParams("/toa-nha/search", { page: 0, size: 100 });
        let buildings = response.content || [];

        buildings = buildings.filter(tn => {
            if (excludeIds.includes(tn.buildingId)) return false;
            return !tn.managerName || tn.managerName === '---';
        });

        const select = document.getElementById("selectBuilding");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn tòa nhà để quản lý --</option>' +
                buildings.map(tn => `<option value="${tn.buildingId}">${escapeHtml(tn.buildingName)} (Mã: ${tn.buildingId})</option>`).join('');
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

    const template = document.getElementById("subordinate-row-template");
    container.innerHTML = '';

    currentSubordinates.forEach(sub => {
        const row = template.content.cloneNode(true);
        row.querySelector(".sub-staffid").textContent = sub.staffId;
        row.querySelector(".sub-fullname").textContent = escapeHtml(sub.fullName);
        row.querySelector(".sub-position").textContent = escapeHtml(sub.position);
        const removeBtn = row.querySelector(".btn-remove-subordinate");
        removeBtn.dataset.id = sub.staffId;
        removeBtn.onclick = () => removeSubordinate(sub.staffId);
        container.appendChild(row);
    });
}

function renderBuildingsList() {
    const container = document.querySelector(".building-list-content");
    if (!container) return;

    if (!currentBuildings || currentBuildings.length === 0) {
        container.innerHTML = '<em>Chưa có tòa nhà quản lý</em>';
        return;
    }

    const template = document.getElementById("building-row-template");
    container.innerHTML = '';

    currentBuildings.forEach(tn => {
        const row = template.content.cloneNode(true);
        row.querySelector(".bld-buildingid").textContent = tn.buildingId;
        row.querySelector(".bld-buildingname").textContent = escapeHtml(tn.buildingName);
        const removeBtn = row.querySelector(".btn-remove-building");
        removeBtn.dataset.id = tn.buildingId;
        removeBtn.onclick = () => removeBuilding(tn.buildingId);
        container.appendChild(row);
    });
}

function openAddPanel() {
    if (!isUserAdmin) { showError("Bạn không có quyền thêm nhân viên"); return; }
    closeAllPanels();
    currentNhanVien = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm nhân viên mới";
    document.getElementById("nhanvienForm").reset();
    // Hiện ô tạo tài khoản khi thêm mới
    const accSection = document.getElementById("accountSection");
    if (accSection) accSection.style.display = "block";
    document.getElementById("nhanvienPanel").style.display = "block";
    loadSupervisorOptions();
    document.getElementById("nhanvienPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openEditPanel(nv) {
    if (!isUserAdmin) { showError("Bạn không có quyền sửa nhân viên"); return; }
    closeAllPanels();
    currentNhanVien = nv;
    document.getElementById("panelTitle").innerText = `✏️ Sửa nhân viên #${nv.staffId}`;
    document.getElementById("fullName").value = nv.fullName || "";
    document.getElementById("position").value = nv.position || "";
    document.getElementById("phoneNumbers").value = (nv.phoneNumbers || []).join(", ");
    // Ẩn ô tạo tài khoản khi sửa (đã có tài khoản riêng trong chi tiết)
    const accSection = document.getElementById("accountSection");
    if (accSection) accSection.style.display = "none";
    document.getElementById("nhanvienPanel").style.display = "block";
    loadSupervisorOptions(nv.supervisor?.staffId, nv.staffId);
    document.getElementById("nhanvienPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function saveNhanVien(e) {
    e.preventDefault();
    if (!isUserAdmin) return;

    const formData = {
        fullName: document.getElementById("fullName").value,
        position: document.getElementById("position").value,
        supervisorId: document.getElementById("supervisorId").value ? Number(document.getElementById("supervisorId").value) : null,
        phoneNumbers: document.getElementById("phoneNumbers").value.split(",").map(s => s.trim()).filter(s => s)
    };

    // Khi thêm mới: gắn thêm username + password nếu có điền
    if (!currentNhanVien) {
        const username = document.getElementById("newUsername")?.value?.trim();
        const password = document.getElementById("newPassword")?.value;
        if (username) formData.username = username;
        if (password) formData.password = password;
    }

    if (!formData.fullName || !formData.position) {
        showError("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
    }

    try {
        showLoading();
        if (currentNhanVien) {
            await api.put(`/nhan-vien/${currentNhanVien.staffId}`, formData);
            showSuccess("Cập nhật nhân viên thành công!");
        } else {
            await api.post("/nhan-vien", formData);
            const hasAccount = formData.username && formData.password;
            showSuccess("Thêm nhân viên thành công!" + (hasAccount ? " Tài khoản đã được tạo." : ""));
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

        const staffId = document.getElementById("searchStaffId")?.value || "";
        const name = document.getElementById("searchName")?.value || "";
        const position = document.getElementById("filterPosition")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (staffId && staffId.trim() !== "") params.searchStaffId = parseInt(staffId);
        if (name && name.trim() !== "") params.searchName = name;
        if (position && position.trim() !== "") params.position = position;

        const response = await api.getWithParams("/nhan-vien/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("nhanvien-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("nhanvien-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px">Không có nhân viên nào</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(nv => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".nv-staffid").textContent = nv.staffId;
            row.querySelector(".nv-fullname").textContent = escapeHtml(nv.fullName);
            row.querySelector(".nv-position").textContent = escapeHtml(nv.position);
            row.querySelector(".nv-subordinatecount").textContent = nv.subordinateCount || 0;
            row.querySelector(".nv-buildingcount").textContent = nv.managedBuildingCount || 0;

            const btnView = row.querySelector(".btn-view-nv");
            const btnEdit = row.querySelector(".btn-edit-nv");
            const btnDelete = row.querySelector(".btn-delete-nv");

            btnView.onclick = () => viewDetail(nv.staffId);
            if (isUserAdmin) {
                btnEdit.style.display = "inline-block";
                btnDelete.style.display = "inline-block";
                btnEdit.onclick = () => openEditPanel(nv);
                btnDelete.onclick = () => deleteNhanVien(nv.staffId);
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
        currentSubordinates = nv.subordinates || [];
        currentBuildings = nv.buildings || [];

        const detailTitle = document.getElementById("detailPanelTitle");
        if (detailTitle) detailTitle.innerText = `📋 Chi tiết nhân viên #${nv.staffId}`;

        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);

        clone.querySelector('.detail-staffid').textContent = nv.staffId;
        clone.querySelector('.detail-fullname').textContent = escapeHtml(nv.fullName);
        clone.querySelector('.detail-position').textContent = escapeHtml(nv.position);
        clone.querySelector('.detail-supervisor').textContent = escapeHtml(nv.supervisor?.fullName || '---');
        clone.querySelector('.detail-phones').textContent = (nv.phoneNumbers || []).join(", ") || '---';
        clone.querySelector('.detail-subordinatecount').textContent = nv.subordinateCount || 0;
        clone.querySelector('.detail-buildingcount').textContent = nv.managedBuildingCount || 0;

        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);

        renderSubordinatesList();
        renderBuildingsList();

        await loadSubordinateOptions(nv.staffId);
        await loadBuildingOptions(currentBuildings.map(t => t.buildingId));

        const btnAddSubordinate = document.getElementById("btnAddSubordinate");
        const btnAddBuilding = document.getElementById("btnAddBuilding");

        if (btnAddSubordinate) btnAddSubordinate.onclick = addSubordinate;
        if (btnAddBuilding) btnAddBuilding.onclick = addBuilding;

        // Gắn tòa nhà trực thuộc
        await loadAssignedBuildingOptions();
        const assignedLabel = document.getElementById("assignedBuildingLabel");
        if (assignedLabel) {
            assignedLabel.textContent = nv.assignedBuildingName
                ? `${nv.assignedBuildingName} (ID: ${nv.assignedBuildingId})`
                : "Chưa gắn tòa";
        }
        const btnSet = document.getElementById("btnSetBuilding");
        const btnRemove = document.getElementById("btnRemoveBuilding");
        if (btnSet) btnSet.onclick = setAssignedBuilding;
        if (btnRemove) btnRemove.onclick = removeAssignedBuilding;

        const btnCreateAccount = document.getElementById("btnCreateAccount");
        if (btnCreateAccount) btnCreateAccount.onclick = createAccount;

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
        await api.post(`/nhan-vien/${currentNhanVien.staffId}/add-subordinate/${subordinateId}`);
        showSuccess("Đã thêm cấp dưới!");
        await viewDetail(currentNhanVien.staffId);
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
        await api.delete(`/nhan-vien/${currentNhanVien.staffId}/remove-subordinate/${subordinateId}`);
        showSuccess("Đã gỡ cấp dưới!");
        await viewDetail(currentNhanVien.staffId);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function addBuilding() {
    const select = document.getElementById("selectBuilding");
    const buildingId = select.value;
    if (!buildingId) {
        showError("Vui lòng chọn tòa nhà để quản lý");
        return;
    }

    try {
        showLoading();
        await api.post(`/nhan-vien/${currentNhanVien.staffId}/add-building/${buildingId}`);
        showSuccess("Đã thêm tòa nhà quản lý!");
        await viewDetail(currentNhanVien.staffId);
        select.value = "";
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function createAccount() {
    if (!currentNhanVien) return;
    const username = document.getElementById("accUsername").value.trim();
    const password = document.getElementById("accPassword").value;
    if (!username) { showError("Vui lòng nhập tên đăng nhập"); return; }
    if (!password || password.length < 6) { showError("Mật khẩu phải có ít nhất 6 ký tự"); return; }

    try {
        showLoading();
        await api.post(`/nhan-vien/${currentNhanVien.staffId}/account`, { username, password });
        showSuccess("Đã tạo tài khoản đăng nhập cho nhân viên!");
        document.getElementById("accUsername").value = "";
        document.getElementById("accPassword").value = "";
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function removeBuilding(buildingId) {
    if (!confirm("Xóa tòa nhà này khỏi danh sách quản lý?")) return;

    try {
        showLoading();
        await api.delete(`/nhan-vien/${currentNhanVien.staffId}/remove-building/${buildingId}`);
        showSuccess("Đã gỡ tòa nhà!");
        await viewDetail(currentNhanVien.staffId);
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadAssignedBuildingOptions() {
    try {
        const response = await api.getWithParams("/toa-nha/search", { page: 0, size: 100 });
        const buildings = response.content || [];
        const select = document.getElementById("selectAssignedBuilding");
        if (select) {
            select.innerHTML = '<option value="">-- Chọn tòa nhà --</option>' +
                buildings.map(tn => `<option value="${tn.buildingId}">${escapeHtml(tn.buildingName)} (ID: ${tn.buildingId})</option>`).join('');
        }
    } catch (err) {
        console.error("Lỗi load tòa nhà:", err);
    }
}

async function setAssignedBuilding() {
    const select = document.getElementById("selectAssignedBuilding");
    const buildingId = select.value;
    if (!buildingId) { showError("Vui lòng chọn tòa nhà"); return; }
    try {
        showLoading();
        const nv = await api.put(`/nhan-vien/${currentNhanVien.staffId}/set-building/${buildingId}`);
        const label = document.getElementById("assignedBuildingLabel");
        if (label) label.textContent = nv.assignedBuildingName
            ? `${nv.assignedBuildingName} (ID: ${nv.assignedBuildingId})`
            : "Chưa gắn tòa";
        showSuccess("Đã gắn tòa nhà trực thuộc!");
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function removeAssignedBuilding() {
    if (!confirm("Bỏ gắn tòa nhà trực thuộc cho nhân viên này?")) return;
    try {
        showLoading();
        await api.delete(`/nhan-vien/${currentNhanVien.staffId}/set-building`);
        const label = document.getElementById("assignedBuildingLabel");
        if (label) label.textContent = "Chưa gắn tòa";
        showSuccess("Đã bỏ gắn tòa nhà!");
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
