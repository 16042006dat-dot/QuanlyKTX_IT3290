import { api } from "../common/api.js";
import { showLoading, hideLoading, showError } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";

async function init() {
    const template = document.getElementById("hopdong-user-template");
    if (!template) return;
    checkAuth();
    renderLayout("Hợp đồng của tôi");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        await loadData();
    }
}

async function loadData() {
    try {
        showLoading();
        const contracts = await api.get("/hop-dong/my") || [];
        render(contracts);
    } catch (err) {
        showError("Lỗi tải dữ liệu: " + err.message);
    } finally {
        hideLoading();
    }
}

function render(contracts) {
    const tbody = document.getElementById("hopdongTableBody");
    if (!tbody) return;
    if (!contracts.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="hd-empty">Bạn chưa có hợp đồng nào.</td></tr>`;
        return;
    }
    const badgeClass = status => {
        if (status === "Đã duyệt" || status === "Đang hiệu lực") return "badge-active";
        if (status === "Đã hủy") return "badge-cancelled";
        return "badge-pending";
    };
    tbody.innerHTML = contracts.map(c => `
        <tr>
            <td>${c.contractId}</td>
            <td>${e(c.roomName || c.roomId || "—")}</td>
            <td>${c.startDate || "—"}</td>
            <td>${c.endDate || "—"}</td>
            <td>${c.deposit != null ? Number(c.deposit).toLocaleString("vi-VN") + " ₫" : "—"}</td>
            <td><span class="badge ${badgeClass(c.status)}">${e(c.status)}</span></td>
        </tr>
    `).join("");
}

const e = text => {
    if (text === null || text === undefined) return '';
    return String(text).replace(/[&<>"']/g, m =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
};

init();
