import { api } from "../common/api.js";
import { showLoading, hideLoading, showError } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";

async function init() {
    const template = document.getElementById("portal-template");
    if (!template) return;
    checkAuth();
    renderLayout("Cổng thông tin Phụ huynh");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        await loadData();
    }
}

async function loadData() {
    try {
        showLoading();
        const [parent, contracts] = await Promise.all([
            api.get("/phu-huynh/me"),
            api.get("/hop-dong/my").catch(() => [])
        ]);
        renderParentInfo(parent);
        renderStudents(parent.students || []);
        renderContracts(contracts || []);
    } catch (err) {
        showError("Lỗi tải dữ liệu: " + err.message);
    } finally {
        hideLoading();
    }
}

function renderParentInfo(ph) {
    const el = document.getElementById("parentInfoContent");
    if (!el) return;
    el.innerHTML = `
        <div class="info-row"><span class="info-label">Họ tên:</span><span class="info-value">${e(ph.fullName)}</span></div>
        <div class="info-row"><span class="info-label">Địa chỉ:</span><span class="info-value">${e(ph.address || "—")}</span></div>
        <div class="info-row"><span class="info-label">Nghề nghiệp:</span><span class="info-value">${e(ph.occupation || "—")}</span></div>
        <div class="info-row"><span class="info-label">Số điện thoại:</span><span class="info-value">${(ph.phoneNumbers || []).join(", ") || "—"}</span></div>
    `;
}

function renderStudents(students) {
    const tbody = document.getElementById("studentTable");
    if (!tbody) return;
    if (!students.length) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#95a5a6;padding:20px">Chưa có sinh viên nào</td></tr>`;
        return;
    }
    tbody.innerHTML = students.map(s => `
        <tr>
            <td>${e(s.studentId)}</td>
            <td>${e(s.fullName)}</td>
            <td>${e(s.className || "—")}</td>
            <td>${e(s.roomName || "Chưa có phòng")}</td>
        </tr>
    `).join("");
}

function renderContracts(contracts) {
    const tbody = document.getElementById("contractTable");
    if (!tbody) return;
    if (!contracts.length) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#95a5a6;padding:20px">Chưa có hợp đồng nào</td></tr>`;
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
            <td>${e(c.studentName || c.studentId)}</td>
            <td>${e(c.roomName || c.roomId || "—")}</td>
            <td>${c.startDate || "—"}</td>
            <td>${c.endDate || "—"}</td>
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
