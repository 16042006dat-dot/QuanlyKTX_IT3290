import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess, formatDate } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";

async function init() {
    const template = document.getElementById("phanhoi-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phanhoi-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Phản hồi của tôi");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        document.getElementById("phanhoiForm").onsubmit = handleSubmit;
        await loadMyFeedbacks();
    }
}

async function handleSubmit(e) {
    e.preventDefault();
    const category = document.getElementById("phCategory").value;
    const content = document.getElementById("phContent").value.trim();

    if (!category) { showError("Vui lòng chọn loại phản hồi"); return; }
    if (!content) { showError("Vui lòng nhập nội dung phản hồi"); return; }

    try {
        showLoading();
        await api.post("/phan-hoi", { category, content });
        showSuccess("Gửi phản hồi thành công!");
        document.getElementById("phanhoiForm").reset();
        await loadMyFeedbacks();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadMyFeedbacks() {
    const listEl = document.getElementById("phanhoiList");
    try {
        showLoading();
        const data = await api.get("/phan-hoi/my");
        renderList(data || []);
    } catch (err) {
        if (listEl) listEl.innerHTML = `<div class="phanhoi-empty">Lỗi tải phản hồi: ${escapeHtml(err.message)}</div>`;
    } finally {
        hideLoading();
    }
}

function statusBadge(status) {
    const map = {
        "Chưa xử lý": "badge-status-new",
        "Đang xử lý": "badge-status-progress",
        "Đã xử lý": "badge-status-done"
    };
    const cls = map[status] || "badge-status-new";
    return `<span class="badge ${cls}">${escapeHtml(status || "Chưa xử lý")}</span>`;
}

function renderList(items) {
    const listEl = document.getElementById("phanhoiList");
    if (!listEl) return;

    if (!items.length) {
        listEl.innerHTML = `<div class="phanhoi-empty">Bạn chưa gửi phản hồi nào.</div>`;
        return;
    }

    listEl.innerHTML = items.map(it => `
        <div class="phanhoi-card">
            <div class="phanhoi-card-head">
                <span class="badge badge-cat">${escapeHtml(it.category)}</span>
                ${statusBadge(it.status)}
            </div>
            <div class="phanhoi-content">${escapeHtml(it.content)}</div>
            <div class="phanhoi-time">🕒 ${formatDateTime(it.createdAt)}</div>
        </div>
    `).join("");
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
