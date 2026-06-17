import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, isThuNgan } from "../layout.js";

const isUserAdmin = isAdmin();
const isUserThuNgan = isThuNgan();
// THUNGAN có cùng quyền thêm/sửa/xóa như admin
const canWrite = isUserAdmin || isUserThuNgan;
let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "invoiceId";
let sortDir = "asc";

let searchInvoiceId = "";
let searchRoomId = "";
let filterStatus = "";
let filterFromDate = "";
let filterToDate = "";

let currentHoaDon = null;

async function init() {
    const template = document.getElementById("hoadon-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #hoadon-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Hóa đơn");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
        await loadRoomOptions();
    }
}

function initEvents() {
    if (canWrite) {
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) {
            btnAdd.style.display = "inline-block";
            btnAdd.onclick = openAddPanel;
        }
        
        const btnBulkGenerate = document.getElementById("btnBulkGenerate");
        if (btnBulkGenerate) {
            btnBulkGenerate.style.display = "inline-block";
            btnBulkGenerate.onclick = async () => {
                if (!confirm("Bạn có chắc chắn muốn tạo hóa đơn tự động cho TẤT CẢ các phòng có sinh viên trong tháng này không? (Những phòng đã có hóa đơn trong tháng sẽ bị bỏ qua)")) return;
                try {
                    showLoading();
                    const res = await api.post("/hoa-don/bulk", {});
                    showSuccess(res.message || "Tạo hóa đơn thành công!");
                    await loadData();
                } catch(e) {
                    showError("Lỗi: " + e.message);
                } finally {
                    hideLoading();
                }
            };
        }
    } else {
        const btnBulkGenerate = document.getElementById("btnBulkGenerate");
        if (btnBulkGenerate) btnBulkGenerate.style.display = "none";
        const btnAdd = document.getElementById("btnOpenAdd");
        if (btnAdd) btnAdd.style.display = "none";
    }

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) searchBtn.onclick = performSearch;

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) btnClearFilter.onclick = clearFilter;

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };

    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadData();
        };
    });

    const btnClosePanel = document.getElementById("btnClosePanel");
    if (btnClosePanel) btnClosePanel.onclick = closeAllPanels;

    const btnCancelPanel = document.getElementById("btnCancelPanel");
    if (btnCancelPanel) btnCancelPanel.onclick = closeAllPanels;

    const form = document.getElementById("hoadonForm");
    if (form) form.onsubmit = saveHoaDon;

    const btnCloseDetailPanel = document.getElementById("btnCloseDetailPanel");
    if (btnCloseDetailPanel) btnCloseDetailPanel.onclick = closeAllPanels;
}

function closeAllPanels() {
    document.getElementById("hoadonPanel").style.display = "none";
    document.getElementById("detailPanel").style.display = "none";
    currentHoaDon = null;
}

function openAddPanel() {
    if (!canWrite) { showError("Bạn không có quyền thêm hóa đơn"); return; }
    closeAllPanels();
    currentHoaDon = null;
    document.getElementById("panelTitle").innerText = "➕ Thêm hóa đơn mới";
    document.getElementById("hoadonForm").reset();
    document.getElementById("hoadonPanel").style.display = "block";
    loadRoomOptions();
    document.getElementById("hoadonPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function openEditPanel(hoadon) {
    if (!canWrite) { showError("Bạn không có quyền sửa hóa đơn"); return; }

    if (hoadon.status === 'PAID') {
        showError("Hóa đơn đã được thanh toán, không thể sửa!");
        return;
    }

    closeAllPanels();
    currentHoaDon = hoadon;
    document.getElementById("panelTitle").innerText = `✏️ Sửa hóa đơn #${hoadon.invoiceId}`;
    document.getElementById("selectRoom").value = hoadon.roomId || "";
    document.getElementById("issueDate").value = hoadon.issueDate;
    document.getElementById("waterUsage").value = hoadon.waterUsage;
    document.getElementById("electricityUsage").value = hoadon.electricityUsage;
    document.getElementById("status").value = hoadon.status;
    document.getElementById("hoadonPanel").style.display = "block";
    loadRoomOptions(hoadon.roomId);
    document.getElementById("hoadonPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function viewDetail(id) {
    try {
        showLoading();
        const hd = await api.get(`/hoa-don/${id}`);

        closeAllPanels();

        const detailTitle = document.getElementById("detailPanelTitle");
        detailTitle.innerText = `📋 Chi tiết hóa đơn #${hd.invoiceId}`;

        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);

        clone.querySelector('.detail-invoiceid').textContent = hd.invoiceId;
        clone.querySelector('.detail-roomname').textContent = escapeHtml(hd.room?.roomName || 'N/A');
        clone.querySelector('.detail-roomid').textContent = hd.room?.roomId || 'N/A';
        clone.querySelector('.detail-issuedate').textContent = hd.issueDate || 'N/A';
        clone.querySelector('.detail-waterusage').textContent = hd.waterUsage || 0;
        clone.querySelector('.detail-electricityusage').textContent = hd.electricityUsage || 0;
        const totalAmount = ((hd.waterUsage || 0) * 15000 + (hd.electricityUsage || 0) * 3000).toLocaleString();
        clone.querySelector('.detail-totalamount').textContent = totalAmount;

        const getStatusText = (status) => {
            if (status === 'PAID') return 'Đã thanh toán';
            if (status === 'CANCELLED') return 'Đã hủy';
            return 'Chờ thanh toán';
        };
        const getStatusClass = (status) => {
            if (status === 'PAID') return 'status-paid';
            if (status === 'CANCELLED') return 'status-cancelled';
            return 'status-pending';
        };
        clone.querySelector('.detail-status').innerHTML = `<span class="${getStatusClass(hd.status)}">${getStatusText(hd.status)}</span>`;

        const receiptListContent = clone.querySelector('.receipt-list-content');
        const receiptRowTemplate = document.getElementById("receipt-row-template");

        if (hd.receipts && hd.receipts.length > 0) {
            const table = document.createElement('table');
            table.style.width = '100%';
            table.style.borderCollapse = 'collapse';
            table.innerHTML = `
                <thead>
                    <tr>
                        <th style="padding:8px; text-align:left">Mã phiếu</th>
                        <th style="padding:8px; text-align:left">MSSV</th>
                        <th style="padding:8px; text-align:left">Sinh viên</th>
                        <th style="padding:8px; text-align:left">Số tiền</th>
                        <th style="padding:8px; text-align:left">Trạng thái</th>
                        <th style="padding:8px; text-align:left">Ngày đóng</th>
                    </tr>
                </thead>
                <tbody id="receipt-tbody"></tbody>
            `;
            const tbody = table.querySelector('#receipt-tbody');

            hd.receipts.forEach(p => {
                const row = receiptRowTemplate.content.cloneNode(true);
                row.querySelector('.receipt-id').textContent = `#${p.receiptId}`;
                row.querySelector('.receipt-studentid').textContent = escapeHtml(p.studentId || 'N/A');
                row.querySelector('.receipt-studentname').textContent = escapeHtml(p.studentName || 'N/A');
                row.querySelector('.receipt-amount').textContent = (p.amountDue || 0).toLocaleString() + ' VNĐ';
                const statusClass = p.status === 'PAID' ? 'status-paid' : 'status-pending';
                const statusText = p.status === 'PAID' ? 'Đã đóng' : 'Chưa đóng';
                row.querySelector('.receipt-status').innerHTML = `<span class="${statusClass}">${statusText}</span>`;
                row.querySelector('.receipt-paymentdate').textContent = p.paymentDate || 'Chưa đóng';
                tbody.appendChild(row);
            });
            receiptListContent.innerHTML = '';
            receiptListContent.appendChild(table);
        } else {
            receiptListContent.innerHTML = '<p>Chưa có phiếu thu nào</p>';
        }

        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);

        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("detailPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadRoomOptions(selectedRoomId = null) {
    if (!canWrite) return;
    try {
        const roomsResponse = await api.getWithParams("/rooms/search", { page: 0, size: 100 });
        const rooms = roomsResponse.content || [];
        const roomSelect = document.getElementById("selectRoom");

        let roomOptions = (rooms || []).map(r => {
            const cur = r.currentStudentCount || 0;
            const cap = r.capacity || 0;
            return `<option value="${r.roomId}">${escapeHtml(r.roomName)} (ID: ${r.roomId}) - ${cur}/${cap} người</option>`;
        }).join('');

        roomSelect.innerHTML = '<option value="">-- Chọn phòng --</option>' + roomOptions;

        if (selectedRoomId) roomSelect.value = selectedRoomId;
    } catch (err) {
        console.error("Lỗi load rooms:", err);
    }
}

async function saveHoaDon(e) {
    e.preventDefault();
    if (!canWrite) return;

    const formData = {
        roomId: Number(document.getElementById("selectRoom").value),
        issueDate: document.getElementById("issueDate").value,
        waterUsage: Number(document.getElementById("waterUsage").value),
        electricityUsage: Number(document.getElementById("electricityUsage").value),
        status: document.getElementById("status").value
    };

    if (!formData.roomId) {
        showError("Vui lòng chọn phòng");
        return;
    }

    try {
        showLoading();
        if (currentHoaDon) {
            await api.put(`/hoa-don/${currentHoaDon.invoiceId}`, formData);
            showSuccess("Cập nhật hóa đơn thành công!");
        } else {
            await api.post("/hoa-don", formData);
            showSuccess("Thêm hóa đơn thành công!");
        }
        closeAllPanels();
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
        searchInvoiceId = document.getElementById("searchInvoiceId")?.value || "";
        searchRoomId = document.getElementById("searchRoomId")?.value || "";
        filterStatus = document.getElementById("filterStatus")?.value || "";
        filterFromDate = document.getElementById("filterFromDate")?.value || "";
        filterToDate = document.getElementById("filterToDate")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };
        if (searchInvoiceId) params.invoiceId = parseInt(searchInvoiceId);
        if (searchRoomId) params.roomId = parseInt(searchRoomId);
        if (filterStatus) params.status = filterStatus;
        if (filterFromDate) params.fromDate = filterFromDate;
        if (filterToDate) params.toDate = filterToDate;

        const response = await api.getWithParams("/hoa-don/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("hoadon-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("hoadon-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px">Không có hóa đơn nào</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(hd => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".hd-invoiceid").textContent = hd.invoiceId;
            row.querySelector(".hd-roomid").textContent = hd.roomId || 'N/A';
            row.querySelector(".hd-issuedate").textContent = hd.issueDate || '';
            row.querySelector(".hd-waterusage").textContent = hd.waterUsage || 0;
            row.querySelector(".hd-electricityusage").textContent = hd.electricityUsage || 0;
            const totalAmount = ((hd.waterUsage || 0) * 15000 + (hd.electricityUsage || 0) * 3000).toLocaleString();
            row.querySelector(".hd-totalamount").textContent = totalAmount + ' VNĐ';

            const getStatusText = (status) => {
                if (status === 'PAID') return 'Đã thanh toán';
                if (status === 'CANCELLED') return 'Đã hủy';
                return 'Chờ thanh toán';
            };
            const getStatusClass = (status) => {
                if (status === 'PAID') return 'status-paid';
                if (status === 'CANCELLED') return 'status-cancelled';
                return 'status-pending';
            };
            row.querySelector(".hd-status").innerHTML = `<span class="${getStatusClass(hd.status)}">${getStatusText(hd.status)}</span>`;

            const btnView = row.querySelector(".btn-view-hd");
            const btnEdit = row.querySelector(".btn-edit-hd");
            const btnDelete = row.querySelector(".btn-delete-hd");

            btnView.onclick = () => viewDetail(hd.invoiceId);
            if (canWrite) {
                btnEdit.style.display = "inline-block";
                btnDelete.style.display = "inline-block";
                btnEdit.onclick = () => openEditPanel(hd);
                btnDelete.onclick = () => deleteHoaDon(hd.invoiceId);
            }
            tbody.appendChild(row);
        });
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

async function performSearch() { currentPage = 0; await loadData(); }

function clearFilter() {
    document.getElementById("filterStatus").value = "";
    document.getElementById("filterFromDate").value = "";
    document.getElementById("filterToDate").value = "";
    currentPage = 0;
    loadData();
}

async function deleteHoaDon(id) {
    if (!confirm(`Xóa hóa đơn #${id}? Sẽ xóa tất cả phiếu thu liên quan!`)) return;
    try {
        showLoading();
        await api.delete(`/hoa-don/${id}`);
        showSuccess("Đã xóa hóa đơn!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();
