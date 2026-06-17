import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

if (!isAdmin()) {
    window.location.href = "/index.html";
}

let currentPage = 0;
const pageSize = 15;
let totalPages = 0;
let allData = [];

async function init() {
    const template = document.getElementById("taikhoan-template");
    if (!template) return;
    checkAuth();
    renderLayout("Quản lý Tài khoản");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        initEvents();
        await loadData();
    }
}

function initEvents() {
    document.getElementById("searchBtn").onclick = () => { currentPage = 0; renderTable(); };
    document.getElementById("btnPrevPage").onclick = () => { if (currentPage > 0) { currentPage--; renderTable(); } };
    document.getElementById("btnNextPage").onclick = () => { if (currentPage < totalPages - 1) { currentPage++; renderTable(); } };
    document.getElementById("filterAccountStatus").onchange = () => { currentPage = 0; renderTable(); };
}

async function loadData() {
    try {
        showLoading();
        const resp = await api.getWithParams("/nhan-vien/search", { page: 0, size: 500, sortBy: "staffId", sortDir: "asc" });
        allData = resp.content || [];
        currentPage = 0;
        renderTable();
    } catch (err) {
        showError("Lỗi tải dữ liệu: " + err.message);
    } finally {
        hideLoading();
    }
}

function renderTable() {
    const staffId = (document.getElementById("searchStaffId")?.value || "").trim();
    const name = document.getElementById("searchName").value.trim().toLowerCase();
    const position = document.getElementById("filterPosition").value;
    const accStatus = document.getElementById("filterAccountStatus").value;

    let filtered = allData.filter(nv => {
        if (staffId && String(nv.staffId) !== staffId) return false;
        if (name && !nv.fullName.toLowerCase().includes(name)) return false;
        if (position && nv.position !== position) return false;
        if (accStatus === "active" && !(nv.accountUsername && nv.accountActive === true)) return false;
        if (accStatus === "inactive" && !(nv.accountUsername && nv.accountActive === false)) return false;
        if (accStatus === "none" && nv.accountUsername) return false;
        return true;
    });

    totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage >= totalPages) currentPage = totalPages - 1;

    const start = currentPage * pageSize;
    const page = filtered.slice(start, start + pageSize);

    const tbody = document.getElementById("tk-list-body");
    const rowTemplate = document.getElementById("tk-row-template");
    const pageInfo = document.getElementById("pageInfo");

    if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages} (${filtered.length} nhân viên)`;

    if (!page.length) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;color:#888">Không có dữ liệu</td></tr>`;
        return;
    }

    tbody.innerHTML = "";
    page.forEach(nv => {
        const row = rowTemplate.content.cloneNode(true);
        row.querySelector(".tk-staffid").textContent = nv.staffId;
        row.querySelector(".tk-fullname").textContent = e(nv.fullName);
        row.querySelector(".tk-position").textContent = e(nv.position);
        row.querySelector(".tk-username").textContent = nv.accountUsername ? e(nv.accountUsername) : "—";

        const statusEl = row.querySelector(".tk-status");
        if (!nv.accountUsername) {
            statusEl.innerHTML = '<span class="badge-none">Chưa có tài khoản</span>';
        } else if (nv.accountActive) {
            statusEl.innerHTML = '<span class="badge-active">Đang hoạt động</span>';
        } else {
            statusEl.innerHTML = '<span class="badge-inactive">Tạm dừng</span>';
        }

        const btnActivate = row.querySelector(".btn-activate");
        const btnDeactivate = row.querySelector(".btn-deactivate");

        if (nv.accountUsername) {
            if (nv.accountActive === false) {
                btnActivate.style.display = "inline-block";
                btnActivate.onclick = () => activateAccount(nv.staffId, nv.fullName);
            } else {
                btnDeactivate.style.display = "inline-block";
                btnDeactivate.onclick = () => deactivateAccount(nv.staffId, nv.fullName);
            }
        }

        tbody.appendChild(row);
    });
}

async function activateAccount(staffId, name) {
    if (!confirm(`Kích hoạt tài khoản cho nhân viên "${name}"?`)) return;
    try {
        showLoading();
        await api.patch(`/nhan-vien/${staffId}/enable-account`, {});
        showSuccess(`Đã kích hoạt tài khoản nhân viên ${name}!`);
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function deactivateAccount(staffId, name) {
    if (!confirm(`Tạm dừng tài khoản nhân viên "${name}"? Người dùng sẽ bị đăng xuất ngay.`)) return;
    try {
        showLoading();
        await api.patch(`/nhan-vien/${staffId}/disable-account`, {});
        showSuccess(`Đã tạm dừng tài khoản nhân viên ${name}!`);
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

const e = text => {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
};

init();
