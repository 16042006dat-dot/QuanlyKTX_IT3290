import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";
import { makeSearchable } from "../common/searchable-select.js";

let feedbacks = [];

async function init() {
    const template = document.getElementById("cskh-template");
    if (!template) return;
    checkAuth();
    renderLayout("Quản lý phản hồi - CSKH");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        await loadFeedbacks();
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
                <div class="assign-wrap" data-id="${it.feedbackId}">
                    <select class="cskh-staff-select" data-id="${it.feedbackId}" data-loaded="false">
                        <option value="">-- Chọn nhân viên --</option>
                    </select>
                    <span class="cskh-hint"></span>
                    <button class="btn-assign" data-id="${it.feedbackId}">Giao</button>
                </div>
            </td>
        </tr>
    `).join("");

    // Cập nhật trạng thái
    tbody.querySelectorAll(".cskh-status-select").forEach(sel =>
        sel.onchange = () => updateStatus(sel.dataset.id, sel.value));

    // Combobox có tìm kiếm + lazy-load nhân viên đủ điều kiện khi mở dropdown
    tbody.querySelectorAll(".cskh-staff-select").forEach(sel => {
        makeSearchable(sel, {
            placeholder: "-- Tìm / chọn NV --",
            onOpen: () => loadEligibleStaff(sel)
        });
    });

    // Giao việc
    tbody.querySelectorAll(".btn-assign").forEach(btn =>
        btn.onclick = () => {
            const wrap = tbody.querySelector(`.assign-wrap[data-id="${btn.dataset.id}"]`);
            const sel = wrap?.querySelector(".cskh-staff-select");
            if (sel?.value) {
                assignStaff(btn.dataset.id, sel.value);
            } else {
                const hint = wrap?.querySelector(".cskh-hint");
                if (hint?.dataset.cskhHandles === "true") {
                    // Sinh viên không ở tòa → CSKH tự đảm nhận (không cần giao)
                    showError("Sinh viên chưa ở tòa nào. CSKH đảm nhận trực tiếp.");
                } else {
                    showError("Vui lòng chọn nhân viên");
                }
            }
        });
}

async function loadEligibleStaff(sel) {
    if (sel.dataset.loaded === "true") return;
    sel.dataset.loaded = "true";

    const feedbackId = sel.dataset.id;
    const wrap = sel.closest(".assign-wrap");
    const hint = wrap?.querySelector(".cskh-hint");

    try {
        const result = await api.get(`/phan-hoi/${feedbackId}/eligible-staff`);

        if (result.cskhHandles) {
            sel.innerHTML = '<option value="">-- CSKH đảm nhận --</option>';
            sel.disabled = true;
            if (hint) {
                hint.textContent = "SV chưa ở tòa → CSKH đảm nhận";
                hint.style.color = "#e67e22";
                hint.dataset.cskhHandles = "true";
            }
        } else {
            const opts = (result.eligibleStaff || []).map(s =>
                `<option value="${s.staffId}">${escapeHtml(s.fullName)} — ${escapeHtml(s.position)}</option>`
            ).join("");
            sel.innerHTML = opts
                ? `<option value="">-- Chọn NV --</option>${opts}`
                : `<option value="">Không có nhân viên ở tòa này</option>`;
            if (hint && result.buildingName) {
                hint.textContent = `Tòa: ${result.buildingName}`;
                hint.style.color = "#27ae60";
            }
        }
        if (sel._ssRefresh) sel._ssRefresh();
    } catch (err) {
        sel.innerHTML = '<option value="">Lỗi tải danh sách</option>';
        sel.dataset.loaded = "false"; // cho phép thử lại
        if (sel._ssRefresh) sel._ssRefresh();
    }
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
