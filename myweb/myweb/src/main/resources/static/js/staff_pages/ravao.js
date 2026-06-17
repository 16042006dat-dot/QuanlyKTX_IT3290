import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout, isAdmin } from "../layout.js";

let records = [];

async function init() {
    const template = document.getElementById("ravao-template");
    if (!template) return;
    checkAuth();
    renderLayout("Quản lý Ra Vào Tòa");
    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = template.innerHTML;
        await Promise.all([loadRecords(), loadBuildings()]);
        document.getElementById("btnAdd").onclick = () => openModal();
        document.getElementById("btnCancelModal").onclick = closeModal;
        document.getElementById("btnSave").onclick = save;

        const btnSearch = document.getElementById("btnSearchSv");
        if (btnSearch) {
            btnSearch.onclick = searchStudent;
            document.getElementById("searchSvInput").addEventListener("keypress", (e) => {
                if (e.key === "Enter") searchStudent();
            });
        }
    }
}

async function loadRecords() {
    try {
        showLoading();
        records = await api.get("/ra-vao") || [];
        render();
    } catch (err) {
        showError("Lỗi tải dữ liệu: " + err.message);
    } finally {
        hideLoading();
    }
}

async function loadBuildings() {
    try {
        const data = await api.get("/toa-nha?size=100");
        const buildings = data?.content || data || [];
        const sel = document.getElementById("fBuilding");
        if (!sel) return;
        buildings.forEach(b => {
            const opt = document.createElement("option");
            opt.value = b.buildingId;
            opt.textContent = b.buildingName;
            sel.appendChild(opt);
        });
    } catch (_) {}
}

function render() {
    const tbody = document.getElementById("ravaoTableBody");
    if (!tbody) return;
    if (!records.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="rv-empty">Chưa có bản ghi nào.</td></tr>`;
        return;
    }
    const isAdminUser = isAdmin();
    tbody.innerHTML = records.map(r => `
        <tr>
            <td><span class="${r.type === "Ra" ? "badge-ra" : "badge-vao"}">${escapeHtml(r.type)}</span></td>
            <td>${escapeHtml(r.personName)}</td>
            <td>${escapeHtml(r.vehiclePlate || "—")}</td>
            <td>${escapeHtml(r.reason || "—")}</td>
            <td>${escapeHtml(r.buildingName || "—")}</td>
            <td class="rv-time">${formatDateTime(r.recordTime)}</td>
            <td>${isAdminUser ? `<button class="btn-danger" data-id="${r.recordId}">Xóa</button>` : ""}</td>
        </tr>
    `).join("");

    tbody.querySelectorAll(".btn-danger").forEach(btn =>
        btn.onclick = () => deleteRecord(btn.dataset.id));
}

function openModal() {
    document.getElementById("fPersonName").value = "";
    document.getElementById("fPlate").value = "";
    document.getElementById("fReason").value = "";
    document.getElementById("fType").value = "Vào";
    document.getElementById("modalOverlay").classList.add("show");
}

function closeModal() {
    document.getElementById("modalOverlay").classList.remove("show");
}

async function save() {
    const personName = document.getElementById("fPersonName").value.trim();
    if (!personName) { showError("Vui lòng nhập họ tên"); return; }
    const body = {
        type: document.getElementById("fType").value,
        personName,
        vehiclePlate: document.getElementById("fPlate").value.trim() || null,
        reason: document.getElementById("fReason").value.trim() || null,
        buildingId: document.getElementById("fBuilding").value || null
    };
    try {
        showLoading();
        const created = await api.post("/ra-vao", body);
        records.unshift(created);
        render();
        closeModal();
        showSuccess("Đã ghi nhận");
    } catch (err) {
        showError("Lỗi: " + err.message);
    } finally {
        hideLoading();
    }
}

async function deleteRecord(id) {
    if (!confirm("Xóa bản ghi này?")) return;
    try {
        showLoading();
        await api.delete(`/ra-vao/${id}`);
        records = records.filter(r => String(r.recordId) !== String(id));
        render();
        showSuccess("Đã xóa");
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

async function searchStudent() {
    const query = document.getElementById("searchSvInput").value.trim();
    const resultDiv = document.getElementById("searchSvResult");
    const tbody = document.getElementById("studentSearchBody");
    
    if (!query) {
        resultDiv.style.display = "none";
        return;
    }
    
    try {
        showLoading();
        const [resName, resId] = await Promise.all([
            api.getWithParams("/students/search", { searchName: query, size: 5 }),
            api.getWithParams("/students/search", { searchStudentId: query, size: 5 })
        ]);
        
        let all = [...(resName.content || []), ...(resId.content || [])];
        const map = new Map();
        all.forEach(s => map.set(s.studentId, s));
        all = Array.from(map.values());
        
        if (all.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#95a5a6;">Không tìm thấy sinh viên nào khớp</td></tr>';
        } else {
            tbody.innerHTML = all.map(s => `
                <tr>
                    <td>${escapeHtml(s.studentId)}</td>
                    <td>${escapeHtml(s.fullName)}</td>
                    <td>${escapeHtml(s.roomName || 'Chưa có phòng')}</td>
                    <td>
                        <button class="btn-danger" style="background:#e67e22;" onclick="sendWarning('${s.studentId}', '${escapeHtml(s.fullName)}')">🚨 Gửi Nhắc nhở</button>
                    </td>
                </tr>
            `).join("");
        }
        resultDiv.style.display = "block";
    } catch(err) {
        showError("Lỗi tra cứu: " + err.message);
    } finally {
        hideLoading();
    }
}

window.sendWarning = async function(studentId, fullName) {
    const reason = prompt(`Nhập nội dung nhắc nhở/vi phạm khẩn cấp cho sinh viên ${fullName} (MSSV: ${studentId}):`);
    if (!reason || !reason.trim()) return;
    
    try {
        showLoading();
        const title = `[Khẩn cấp] Nhắc nhở/Vi phạm - SV: ${fullName} (${studentId})`;
        
        const formData = new FormData();
        formData.append("title", title);
        formData.append("content", reason.trim());
        
        const response = await fetch("http://localhost:8080/api/notifications", {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + localStorage.getItem("token")
            },
            body: formData
        });
        if (!response.ok) {
            throw new Error(await response.text());
        }
        showSuccess("Đã gửi thông báo nhắc nhở thành công!");
    } catch(err) {
        showError("Lỗi gửi nhắc nhở: " + err.message);
    } finally {
        hideLoading();
    }
}

init();
