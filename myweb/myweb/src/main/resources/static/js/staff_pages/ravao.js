import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

let records = [];

async function init() {
    const template = document.getElementById("ravao-template");
    if (!template) return;
    checkAuth();
    renderLayout("Quản lý Ra Vào Tòa");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        await Promise.all([loadRecords(), loadBuildings()]);
        document.getElementById("btnAdd").onclick = () => openModal();
        document.getElementById("btnCancelModal").onclick = closeModal;
        document.getElementById("btnSave").onclick = save;
    }
}

async function loadRecords() {
    try {
        showLoading();
        records = await api.get("/ra-vao") || [];
        render();
    } catch (err) {
        showError("Lỗi tải dữ liệu: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadBuildings() {
    try {
        const data = await api.get("/toa-nha?size=100");
        const buildings = data?.content || data || [];
        const sel = document.getElementById("fBuilding");
        if (!sel) return;
        buildings.forEach(b => {
            const opt = document.createElement("option");
            opt.value = b.buildingId;
            opt.textContent = b.buildingName;
            sel.appendChild(opt);
        });
    } catch (_) {}
}

function render() {
    const tbody = document.getElementById("ravaoTableBody");
    if (!tbody) return;
    if (!records.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="rv-empty">Chưa có bản ghi nào.</td></tr>`;
        return;
    }
    const isAdminUser = isAdmin();
    tbody.innerHTML = records.map(r => `
        <tr>
            <td><span class="${r.type === "Ra" ? "badge-ra" : "badge-vao"}">${escapeHtml(r.type)}</span></td>
            <td>${escapeHtml(r.personName)}</td>
            <td>${escapeHtml(r.vehiclePlate || "—")}</td>
            <td>${escapeHtml(r.reason || "—")}</td>
            <td>${escapeHtml(r.buildingName || "—")}</td>
            <td class="rv-time">${formatDateTime(r.recordTime)}</td>
            <td>${isAdminUser ? `<button class="btn-danger" data-id="${r.recordId}">Xóa</button>` : ""}</td>
        </tr>
    `).join("");

    tbody.querySelectorAll(".btn-danger").forEach(btn =>
        btn.onclick = () => deleteRecord(btn.dataset.id));
}

function openModal() {
    document.getElementById("fPersonName").value = "";
    document.getElementById("fPlate").value = "";
    document.getElementById("fReason").value = "";
    document.getElementById("fType").value = "Vào";
    document.getElementById("modalOverlay").classList.add("show");
}

function closeModal() {
    document.getElementById("modalOverlay").classList.remove("show");
}

async function save() {
    const personName = document.getElementById("fPersonName").value.trim();
    if (!personName) { showError("Vui lòng nhập họ tên"); return; }
    const body = {
        type: document.getElementById("fType").value,
        personName,
        vehiclePlate: document.getElementById("fPlate").value.trim() || null,
        reason: document.getElementById("fReason").value.trim() || null,
        buildingId: document.getElementById("fBuilding").value || null
    };
    try {
        showLoading();
        const created = await api.post("/ra-vao", body);
        records.unshift(created);
        render();
        closeModal();
        showSuccess("Đã ghi nhận");
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function deleteRecord(id) {
    if (!confirm("Xóa bản ghi này?")) return;
    try {
        showLoading();
        await api.delete(`/ra-vao/${id}`);
        records = records.filter(r => String(r.recordId) !== String(id));
        render();
        showSuccess("Đã xóa");
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

function formatDateTime(dateStr) {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleString("vi-VN");
}

function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text).replace(/[&<>"']/g, m =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();
