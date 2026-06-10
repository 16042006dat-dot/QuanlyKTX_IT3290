import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";

let feedbacks = [];
let staffList = [];

async function init() {
    const template = document.getElementById("cskh-template");
    if (!template) return;
    checkAuth();
    renderLayout("Quản lý phản hồi - CSKH");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        await Promise.all([loadFeedbacks(), loadStaff()]);
        document.getElementById("filterCategory").onchange = render;
        document.getElementById("filterStatus").onchange = render;
    }
}

async function loadFeedbacks() {
    try {
        showLoading();
        feedbacks = await api.get("/phan-hoi/assigned") || [];
        render();
    } catch (err) {
        showError("Lỗi tải phản hồi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadStaff() {
    try {
        const data = await api.get("/nhan-vien?size=200");
        staffList = data?.content || [];
    } catch (_) {}
}

function render() {
    const catFilter = document.getElementById("filterCategory")?.value || "";
    const statusFilter = document.getElementById("filterStatus")?.value || "";
    const tbody = document.getElementById("cskhTableBody");
    if (!tbody) return;

    let list = feedbacks;
    if (catFilter) list = list.filter(f => f.category === catFilter);
    if (statusFilter) list = list.filter(f => f.status === statusFilter);

    if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="ph-empty">Không có phản hồi nào.</td></tr>`;
        return;
    }

    const catBadge = cat => {
        const map = { "An ninh": "badge-anninh", "Vệ sinh": "badge-vesinh", "CSVC": "badge-csvc" };
        return `<span class="badge ${map[cat] || "badge-other"}">${escapeHtml(cat)}</span>`;
    };

    const staffOptions = staffList.map(s =>
        `<option value="${s.staffId}">${escapeHtml(s.fullName)}</option>`
    ).join("");

    tbody.innerHTML = list.map(it => `
        <tr>
            <td>${escapeHtml(it.studentName || "")}<br><small style="color:#95a5a6">${escapeHtml(it.studentId || "")}</small></td>
            <td>${catBadge(it.category)}</td>
            <td class="cskh-content">${escapeHtml(it.content)}</td>
            <td class="ph-time">${formatDateTime(it.createdAt)}</td>
            <td>${it.assignedStaffName ? escapeHtml(it.assignedStaffName) : '<span style="color:#bdc3c7">Chưa giao</span>'}</td>
            <td>
                <select class="cskh-status-select" data-id="${it.feedbackId}">
                    ${["Chưa xử lý","Đang xử lý","Đã xử lý"].map(s =>
                        `<option value="${s}" ${s === it.status ? "selected" : ""}>${s}</option>`).join("")}
                </select>
            </td>
            <td>
                <select class="cskh-staff-select" data-id="${it.feedbackId}">
                    <option value="">-- Chọn NV --</option>
                    ${staffOptions}
                </select>
                <button class="btn-assign" data-id="${it.feedbackId}">Giao</button>
            </td>
        </tr>
    `).join("");

    tbody.querySelectorAll(".cskh-status-select").forEach(sel =>
        sel.onchange = () => updateStatus(sel.dataset.id, sel.value));
    tbody.querySelectorAll(".btn-assign").forEach(btn =>
        btn.onclick = () => {
            const staffSel = tbody.querySelector(`.cskh-staff-select[data-id="${btn.dataset.id}"]`);
            if (staffSel?.value) assignStaff(btn.dataset.id, staffSel.value);
            else showError("Vui lòng chọn nhân viên");
        });
}

async function updateStatus(feedbackId, status) {
    try {
        showLoading();
        await api.put(`/phan-hoi/${feedbackId}/status`, { status });
        const item = feedbacks.find(f => String(f.feedbackId) === String(feedbackId));
        if (item) item.status = status;
        showSuccess("Đã cập nhật trạng thái");
        render();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function assignStaff(feedbackId, staffId) {
    try {
        showLoading();
        const updated = await api.put(`/phan-hoi/${feedbackId}/assign/${staffId}`);
        const idx = feedbacks.findIndex(f => String(f.feedbackId) === String(feedbackId));
        if (idx >= 0) feedbacks[idx] = updated;
        showSuccess("Đã giao việc cho nhân viên");
        render();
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
