import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";

let allFeedbacks = [];

async function init() {
    const template = document.getElementById("phanhoi-admin-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phanhoi-admin-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Phản hồi");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        document.getElementById("filterCategory").onchange = render;
        document.getElementById("filterStatus").onchange = render;
        await loadData();
    }
}

async function loadData() {
    try {
        showLoading();
        allFeedbacks = await api.get("/phan-hoi") || [];
        render();
    } catch (err) {
        showError("Lỗi tải phản hồi: " + err.message);
    } finally {
        hideLoading();
    }
}

function render() {
    const tbody = document.getElementById("phanhoiTableBody");
    if (!tbody) return;

    const cat = document.getElementById("filterCategory").value;
    const status = document.getElementById("filterStatus").value;

    const items = allFeedbacks.filter(it =>
        (!cat || it.category === cat) && (!status || it.status === status));

    if (!items.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="ph-empty">Không có phản hồi nào.</td></tr>`;
        return;
    }

    const statusOptions = ["Chưa xử lý", "Đang xử lý", "Đã xử lý"];

    tbody.innerHTML = items.map(it => `
        <tr>
            <td><span class="badge badge-cat">${escapeHtml(it.category)}</span></td>
            <td>${escapeHtml(it.studentName || "")}<br><small style="color:#95a5a6">${escapeHtml(it.studentId || "")}</small></td>
            <td class="ph-content">${escapeHtml(it.content)}</td>
            <td class="ph-time">${formatDateTime(it.createdAt)}</td>
            <td>
                <select class="ph-status-select" data-id="${it.feedbackId}">
                    ${statusOptions.map(s => `<option value="${s}" ${s === it.status ? "selected" : ""}>${s}</option>`).join("")}
                </select>
            </td>
        </tr>
    `).join("");

    tbody.querySelectorAll(".ph-status-select").forEach(sel => {
        sel.onchange = () => updateStatus(sel.getAttribute("data-id"), sel.value);
    });
}

async function updateStatus(feedbackId, status) {
    try {
        showLoading();
        await api.put(`/phan-hoi/${feedbackId}/status`, { status });
        const item = allFeedbacks.find(f => String(f.feedbackId) === String(feedbackId));
        if (item) item.status = status;
        showSuccess("Đã cập nhật trạng thái");
        render();
    } catch (err) {
        showError("Lỗi: " + err.message);
        await loadData();
    } finally {
        hideLoading();
    }
}

function formatDateTime(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString("vi-VN");
}

function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();
