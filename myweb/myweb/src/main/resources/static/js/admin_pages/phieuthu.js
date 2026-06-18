import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin, isThuNgan, getUsername } from "../layout.js";

const isUserAdmin = isAdmin();
const isUserThuNgan = isThuNgan();
const canWrite = isUserAdmin || isUserThuNgan;
const currentUsername = getUsername();

let currentPage = 0;
let pageSize = 10;
let totalPages = 0;
let sortBy = "receiptId";
let sortDir = "asc";

let currentPhieuThu = null;

async function init() {
    const template = document.getElementById("phieuthu-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phieuthu-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout("Quản lý Phiếu thu");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initEvents();
        await loadData();
    }
}

function initEvents() {
    const roleBadge = document.getElementById("userRoleBadge");
    if (roleBadge) {
        roleBadge.innerText = isUserAdmin ? "👑 ADMIN" : isUserThuNgan ? "💰 THU NGÂN" : "👤 USER";
    }

    const btnPrevPage = document.getElementById("btnPrevPage");
    const btnNextPage = document.getElementById("btnNextPage");
    if (btnPrevPage) btnPrevPage.onclick = () => { if (currentPage > 0) { currentPage--; loadData(); } };
    if (btnNextPage) btnNextPage.onclick = () => { if (currentPage < totalPages - 1) { currentPage++; loadData(); } };

    const searchBtn = document.getElementById("searchBtn");
    if (searchBtn) {
        searchBtn.onclick = () => {
            currentPage = 0;
            loadData();
        };
    }

    const btnClearFilter = document.getElementById("btnClearFilter");
    if (btnClearFilter) btnClearFilter.onclick = clearFilter;

    const btnExportCSV = document.getElementById("btnExportCSV");
    if (btnExportCSV) btnExportCSV.onclick = exportCSV;

    document.querySelectorAll(".sortable").forEach(th => {
        th.onclick = () => {
            const field = th.getAttribute("data-sort");
            if (sortBy === field) sortDir = sortDir === "asc" ? "desc" : "asc";
            else { sortBy = field; sortDir = "asc"; }
            currentPage = 0;
            loadData();
        };
    });

    const btnCloseDetailPanel = document.getElementById("btnCloseDetailPanel");
    if (btnCloseDetailPanel) btnCloseDetailPanel.onclick = closeDetailPanel;
}

function closeDetailPanel() {
    document.getElementById("detailPanel").style.display = "none";
    currentPhieuThu = null;
}

function clearFilter() {
    const fields = ["searchReceiptId", "searchStudentName", "searchStudentId", "searchInvoiceId", "searchPaymentDate", "filterStatus"];
    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    currentPage = 0;
    loadData();
}

async function loadData() {
    try {
        showLoading();

        const receiptId = document.getElementById("searchReceiptId")?.value || "";
        const studentName = document.getElementById("searchStudentName")?.value || "";
        const studentId = document.getElementById("searchStudentId")?.value || "";
        const invoiceId = document.getElementById("searchInvoiceId")?.value || "";
        const paymentDate = document.getElementById("searchPaymentDate")?.value || "";
        const status = document.getElementById("filterStatus")?.value || "";

        const params = { page: currentPage, size: pageSize, sortBy, sortDir };

        if (receiptId && receiptId.trim() !== "") params.receiptId = parseInt(receiptId);
        if (studentName && studentName.trim() !== "") params.studentName = studentName;
        if (studentId && studentId.trim() !== "") params.studentId = studentId;
        if (invoiceId && invoiceId.trim() !== "") params.invoiceId = parseInt(invoiceId);
        if (status && status.trim() !== "") params.status = status;
        if (paymentDate && paymentDate.trim() !== "") params.paymentDate = paymentDate;

        const response = await api.getWithParams("/phieu-thu/search", params);
        const data = response.content || [];
        totalPages = response.totalPages || 0;

        const tbody = document.getElementById("phieuthu-list-body");
        const pageInfo = document.getElementById("pageInfo");
        const rowTemplate = document.getElementById("phieuthu-row-template");

        if (!tbody) return;
        if (pageInfo) pageInfo.textContent = `Trang ${currentPage + 1} / ${totalPages || 1} (${data.length} bản ghi)`;

        if (!data || data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px">Không có phiếu thu nào</td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        data.forEach(pt => {
            const row = rowTemplate.content.cloneNode(true);
            row.querySelector(".pt-receiptid").textContent = pt.receiptId;
            row.querySelector(".pt-studentid").textContent = escapeHtml(pt.studentId || 'N/A');
            row.querySelector(".pt-studentname").textContent = escapeHtml(pt.studentName || 'N/A');
            row.querySelector(".pt-invoiceid").textContent = pt.invoiceId || 'N/A';
            row.querySelector(".pt-amount").textContent = (pt.amountDue || 0).toLocaleString() + ' VNĐ';

            const getStatusClass = (status) => {
                if (status === 'PAID') return 'status-paid';
                if (status === 'OVERDUE') return 'status-overdue';
                if (status === 'PENDING_CONFIRM') return 'status-confirming';
                return 'status-pending';
            };
            const getStatusText = (status) => {
                if (status === 'PAID') return 'Đã thanh toán';
                if (status === 'OVERDUE') return 'Quá hạn';
                if (status === 'PENDING_CONFIRM') return 'Chờ xác nhận';
                return 'Chờ thanh toán';
            };
            row.querySelector(".pt-status").innerHTML = `<span class="${getStatusClass(pt.status)}">${getStatusText(pt.status)}</span>`;
            row.querySelector(".pt-paymentdate").textContent = pt.paymentDate || 'Chưa đóng';

            const btnView = row.querySelector(".btn-view-pt");
            const btnPay = row.querySelector(".btn-pay-pt");
            const btnConfirm = row.querySelector(".btn-confirm-pt");
            const btnDelete = row.querySelector(".btn-delete-pt");

            btnView.onclick = () => viewDetail(pt.receiptId);

            const canPay = !isUserAdmin && !isUserThuNgan && pt.status === 'PENDING' && pt.studentId === currentUsername;
            if (canPay) {
                btnPay.style.display = "inline-block";
                btnPay.onclick = () => payPhieuThu(pt.receiptId);
            }
            const canConfirm = canWrite && pt.status === 'PENDING_CONFIRM';
            if (canConfirm && btnConfirm) {
                btnConfirm.style.display = "inline-block";
                btnConfirm.onclick = () => confirmPhieuThu(pt.receiptId);
            }
            if (canWrite) {
                btnDelete.style.display = "inline-block";
                btnDelete.onclick = () => deletePhieuThu(pt.receiptId);
            }
            tbody.appendChild(row);
        });
    } catch (err) {
        showError("Lỗi tải: " + err.message);
    } finally {
        hideLoading();
    }
}

window.viewDetail = async (id) => {
    try {
        showLoading();
        const pt = await api.get(`/phieu-thu/${id}`);
        currentPhieuThu = pt;

        const detailTitle = document.getElementById("detailPanelTitle");
        detailTitle.innerText = `📋 Chi tiết phiếu thu #${pt.receiptId}`;

        const contentTemplate = document.getElementById("detailContentTemplate");
        const clone = contentTemplate.content.cloneNode(true);

        clone.querySelector('.detail-receiptid').textContent = pt.receiptId;
        clone.querySelector('.detail-studentid').textContent = escapeHtml(pt.student?.studentId || 'N/A');
        clone.querySelector('.detail-studentname').textContent = escapeHtml(pt.student?.fullName || 'N/A');
        clone.querySelector('.detail-class').textContent = escapeHtml(pt.student?.className || 'N/A');
        clone.querySelector('.detail-invoiceid').textContent = pt.invoice?.invoiceId || 'N/A';
        clone.querySelector('.detail-roomid').textContent = escapeHtml(pt.invoice?.roomId || 'N/A');
        clone.querySelector('.detail-amount').textContent = (pt.amountDue || 0).toLocaleString() + ' VNĐ';

        const getStatusClass = (status) => {
            if (status === 'PAID') return 'status-paid';
            if (status === 'OVERDUE') return 'status-overdue';
            if (status === 'PENDING_CONFIRM') return 'status-confirming';
            return 'status-pending';
        };
        const getStatusText = (status) => {
            if (status === 'PAID') return 'Đã thanh toán';
            if (status === 'OVERDUE') return 'Quá hạn';
            if (status === 'PENDING_CONFIRM') return 'Chờ xác nhận';
            return 'Chờ thanh toán';
        };
        clone.querySelector('.detail-status').innerHTML = `<span class="${getStatusClass(pt.status)}">${getStatusText(pt.status)}</span>`;
        clone.querySelector('.detail-paymentdate').textContent = pt.paymentDate || 'Chưa đóng';

        const detailContent = document.getElementById("detailContent");
        detailContent.innerHTML = '';
        detailContent.appendChild(clone);

        const canPay = !isUserAdmin && !isUserThuNgan && pt.status === 'PENDING' && pt.student?.studentId === currentUsername;
        const canConfirm = canWrite && pt.status === 'PENDING_CONFIRM';
        const detailActions = document.getElementById("detailActions");
        const btnPayInDetail = document.getElementById("btnPayInDetail");
        const btnConfirmInDetail = document.getElementById("btnConfirmInDetail");

        if (canPay) {
            detailActions.style.display = "block";
            if (btnPayInDetail) btnPayInDetail.style.display = "inline-block";
            if (btnPayInDetail) btnPayInDetail.onclick = () => payPhieuThu(pt.receiptId);
        } else if (canConfirm) {
            detailActions.style.display = "block";
            if (btnPayInDetail) btnPayInDetail.style.display = "none";
            if (btnConfirmInDetail) {
                btnConfirmInDetail.style.display = "inline-block";
                btnConfirmInDetail.onclick = () => confirmPhieuThu(pt.receiptId);
            }
        } else {
            detailActions.style.display = "none";
        }

        document.getElementById("detailPanel").style.display = "block";
        document.getElementById("detailPanel").scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        showError("Lỗi tải chi tiết: " + err.message);
    } finally {
        hideLoading();
    }
};

window.payPhieuThu = async (id) => {
    if (!confirm("Xác nhận gửi thanh toán? Thu ngân sẽ xác nhận lại.")) return;
    try {
        showLoading();
        await api.post(`/phieu-thu/${id}/pay`, {});
        showSuccess("Đã gửi thanh toán! Đang chờ thu ngân xác nhận.");
        closeDetailPanel();
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.confirmPhieuThu = async (id) => {
    if (!confirm("Xác nhận đã nhận thanh toán phiếu thu này?")) return;
    try {
        showLoading();
        await api.post(`/phieu-thu/${id}/confirm`, {});
        showSuccess("Đã xác nhận thanh toán!");
        closeDetailPanel();
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

window.deletePhieuThu = async (id) => {
    if (!canWrite) return;
    if (!confirm("Xóa phiếu thu này?")) return;
    try {
        showLoading();
        await api.delete(`/phieu-thu/${id}`);
        showSuccess("Đã xóa!");
        await loadData();
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
};

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

window.exportCSV = async () => {
    try {
        showLoading();
        const receiptId = document.getElementById("searchReceiptId")?.value || "";
        const studentName = document.getElementById("searchStudentName")?.value || "";
        const studentId = document.getElementById("searchStudentId")?.value || "";
        const invoiceId = document.getElementById("searchInvoiceId")?.value || "";
        const paymentDate = document.getElementById("searchPaymentDate")?.value || "";
        const status = document.getElementById("filterStatus")?.value || "";

        const params = { page: 0, size: 10000, sortBy, sortDir };

        if (receiptId && receiptId.trim() !== "") params.receiptId = parseInt(receiptId);
        if (studentName && studentName.trim() !== "") params.studentName = studentName;
        if (studentId && studentId.trim() !== "") params.studentId = studentId;
        if (invoiceId && invoiceId.trim() !== "") params.invoiceId = parseInt(invoiceId);
        if (status && status.trim() !== "") params.status = status;
        if (paymentDate && paymentDate.trim() !== "") params.paymentDate = paymentDate;

        const response = await api.getWithParams("/phieu-thu/search", params);
        const data = response.content || [];
        
        if (!data.length) {
            showError("Không có dữ liệu để xuất");
            return;
        }

        let csvContent = "Mã phiếu,MSSV,Sinh viên,Mã HĐ,Số tiền,Trạng thái,Ngày đóng\n";
        data.forEach(pt => {
            const statusMap = {
                'PAID': 'Đã thanh toán',
                'OVERDUE': 'Quá hạn',
                'PENDING_CONFIRM': 'Chờ xác nhận',
                'PENDING': 'Chờ thanh toán'
            };
            const row = [
                pt.receiptId,
                pt.studentId || '',
                pt.studentName ? `"${pt.studentName}"` : '',
                pt.invoiceId || '',
                pt.amountDue || 0,
                statusMap[pt.status] || pt.status,
                pt.paymentDate || 'Chưa đóng'
            ];
            csvContent += row.join(",") + "\n";
        });

        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `phieu_thu_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showSuccess("Đã xuất Excel");
    } catch (err) {
        showError("Lỗi xuất Excel: " + err.message);
    } finally {
        hideLoading();
    }
};

init();
