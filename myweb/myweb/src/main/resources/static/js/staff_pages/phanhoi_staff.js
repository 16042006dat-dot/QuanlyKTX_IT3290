import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";
import { getRole } from "../common/auth.js";

let feedbacks = [];

async function init() {
    const template = document.getElementById("phanhoi-staff-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phanhoi-staff-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Phản hồi phụ trách");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        await loadData();
    }
}

async function loadData() {
    try {
        showLoading();
        feedbacks = await api.get("/phan-hoi/assigned") || [];
        const catEl = document.getElementById("myCategory");
        if (catEl) {
            if (getRole() === "QUANLY") {
                catEl.textContent = "Tất cả (tòa quản lý)";
            } else {
                catEl.textContent = feedbacks.length ? feedbacks[0].category : "Loại của bạn";
            }
        }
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

    if (!feedbacks.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="ph-empty">Chưa có phản hồi nào cần xử lý.</td></tr>`;
        return;
    }

    const statusOptions = ["Chưa xử lý", "Đang xử lý", "Đã xử lý"];

    tbody.innerHTML = feedbacks.map(it => `
        <tr>
            <td>${escapeHtml(it.studentName || "")}<br><small style="color:#95a5a6">${escapeHtml(it.studentId || "")}</small></td>
            <td><span style="font-size:12px;background:#e1f0fa;color:#2980b9;padding:3px 8px;border-radius:12px;">${escapeHtml(it.category || "")}</span></td>
            <td class="ph-content">${escapeHtml(it.content)}</td>
            <td style="font-size:13px;">${it.assignedStaffName ? escapeHtml(it.assignedStaffName) : '<span style="color:#bdc3c7">Chưa giao</span>'}</td>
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
        const item = feedbacks.find(f => String(f.feedbackId) === String(feedbackId));
        if (item) item.status = status;
        showSuccess("Đã cập nhật trạng thái");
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
