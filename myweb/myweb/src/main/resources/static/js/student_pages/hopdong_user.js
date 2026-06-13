import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";
import { makeSearchable } from "../common/searchable-select.js";

async function init() {
    const template = document.getElementById("hopdong-user-template");
    if (!template) return;
    checkAuth();
    renderLayout("Hợp đồng của tôi");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        initEvents();
        await loadData();
        await loadRoomOptions();
    }
}

function initEvents() {
    const btnOpenRequest = document.getElementById("btnOpenRequest");
    if (btnOpenRequest) btnOpenRequest.onclick = openRequestPanel;

    const btnClosePanel = document.getElementById("btnCloseRequestPanel");
    if (btnClosePanel) btnClosePanel.onclick = closeRequestPanel;

    const form = document.getElementById("requestForm");
    if (form) form.onsubmit = submitRequest;

    // Chọn phòng -> tự điền tiền cọc (= giá phòng x 2), khóa không cho sửa
    const roomSel = document.getElementById("requestRoomId");
    if (roomSel) roomSel.onchange = updateDepositByRoom;
    const depositInput = document.getElementById("requestDeposit");
    if (depositInput) depositInput.readOnly = true;
}

async function updateDepositByRoom() {
    const roomId = document.getElementById("requestRoomId").value;
    const depositInput = document.getElementById("requestDeposit");
    if (!depositInput) return;
    if (!roomId) { depositInput.value = 0; return; }
    try {
        const room = await api.get(`/rooms/${roomId}`);
        depositInput.value = (room.price || 0) * 2;
    } catch (err) {
        console.error("Lỗi lấy giá phòng:", err);
    }
}

function openRequestPanel() {
    const panel = document.getElementById("requestPanel");
    if (panel) {
        panel.style.display = "block";
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function closeRequestPanel() {
    const panel = document.getElementById("requestPanel");
    if (panel) panel.style.display = "none";
}

async function loadRoomOptions() {
    try {
        const resp = await api.getWithParams("/rooms/search", { page: 0, size: 200 });
        const rooms = (resp.content || []).filter(r => r.status !== 'FULL');
        const sel = document.getElementById("requestRoomId");
        if (!sel) return;
        sel.innerHTML = '<option value="">-- Chọn phòng --</option>' +
            rooms.map(r => `<option value="${r.roomId}">${e(r.roomName)} (ID: ${r.roomId}) - ${r.currentStudentCount || 0}/${r.capacity || 0} người</option>`).join('');
        makeSearchable(sel, { placeholder: "-- Tìm / chọn phòng --" });
    } catch (err) {
        console.error("Lỗi load phòng:", err);
    }
}

async function submitRequest(ev) {
    ev.preventDefault();
    const roomId = Number(document.getElementById("requestRoomId").value);
    const startDate = document.getElementById("requestStartDate").value;
    const endDate = document.getElementById("requestEndDate").value;
    const deposit = Number(document.getElementById("requestDeposit").value) || 0;

    if (!roomId) { showError("Vui lòng chọn phòng"); return; }
    if (!startDate || !endDate) { showError("Vui lòng nhập ngày"); return; }

    try {
        showLoading();
        await api.post("/hop-dong/request", { roomId, startDate, endDate, deposit });
        showSuccess("Đã gửi yêu cầu hợp đồng! Quản lý tòa sẽ xem xét và phê duyệt.");
        closeRequestPanel();
        document.getElementById("requestForm").reset();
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
    const isActive = status => status === "Đã duyệt" || status === "Đang hiệu lực"
        || status === "Hiệu lực" || status === "ACTIVE";
    const badgeClass = status => {
        if (isActive(status)) return "badge-active";
        if (status === "Đã hủy") return "badge-cancelled";
        return "badge-pending";
    };
    const statusLabel = status => isActive(status) ? "Hiệu lực" : status;
    tbody.innerHTML = contracts.map(c => `
        <tr>
            <td>${c.contractId}</td>
            <td>${e(c.roomName || c.roomId || "—")}</td>
            <td>${c.startDate || "—"}</td>
            <td>${c.endDate || "—"}</td>
            <td>${c.deposit != null ? Number(c.deposit).toLocaleString("vi-VN") + " ₫" : "—"}</td>
            <td><span class="badge ${badgeClass(c.status)}">${e(statusLabel(c.status))}</span></td>
        </tr>
    `).join("");
}

const e = text => {
    if (text === null || text === undefined) return '';
    return String(text).replace(/[&<>"']/g, m =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
};

init();
