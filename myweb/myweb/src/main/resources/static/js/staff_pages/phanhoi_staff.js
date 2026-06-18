import { api } from "../common/api.js";
import { showLoading, hideLoading, showError, showSuccess } from "../common/ui.js";
import { checkAuth, renderLayout } from "../layout.js";
import { getRole } from "../common/auth.js";
import { makeSearchable } from "../common/searchable-select.js";

let feedbacks = [];
let currentChatFeedbackId = null;

async function init() {
    const template = document.getElementById("phanhoi-staff-template");
    if (!template) {
        console.error("Lỗi: Không tìm thấy #phanhoi-staff-template");
        return;
    }
    const cachedHTML = template.innerHTML;

    checkAuth();
    renderLayout(getRole() === "ADMIN" ? "Quản lý Phản hồi" : "Phản hồi phụ trách");

    const container = document.getElementById("app-content");
    if (container) {
        container.innerHTML = cachedHTML;
        initChatEvents();
        await loadData();
    }
}

function initChatEvents() {
    const closeBtn = document.getElementById("closeChatBtn");
    const sendBtn = document.getElementById("sendChatBtn");
    const chatInput = document.getElementById("chatInput");

    if (closeBtn) {
        closeBtn.onclick = () => {
            document.getElementById("chatModal").style.display = "none";
            currentChatFeedbackId = null;
        };
    }

    const sendAction = async () => {
        const text = chatInput ? chatInput.value.trim() : "";
        if (!text || !currentChatFeedbackId) return;
        
        try {
            if (sendBtn) sendBtn.disabled = true;
            await api.post(`/phan-hoi/${currentChatFeedbackId}/comments`, { content: text });
            if (chatInput) chatInput.value = "";
            await loadChat(currentChatFeedbackId);
        } catch(e) {
            showError("Lỗi gửi tin nhắn: " + e.message);
        } finally {
            if (sendBtn) sendBtn.disabled = false;
        }
    };

    if (sendBtn) {
        sendBtn.onclick = sendAction;
    }
    
    if (chatInput) {
        chatInput.onkeypress = (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                sendAction();
            }
        };
    }
}

async function openChat(feedbackId) {
    currentChatFeedbackId = feedbackId;
    document.getElementById("chatModal").style.display = "block";
    await loadChat(feedbackId);
}

async function loadChat(feedbackId) {
    const container = document.getElementById("chatMessages");
    container.innerHTML = '<div style="text-align:center; padding:20px;">Đang tải...</div>';
    try {
        const comments = await api.get(`/phan-hoi/${feedbackId}/comments`);
        if (!comments.length) {
            container.innerHTML = '<div style="text-align:center; padding:20px; color:#7f8c8d;">Chưa có trao đổi nào.</div>';
            return;
        }
        container.innerHTML = comments.map(c => {
            const isMe = c.senderType !== 'STUDENT'; // Staff is always not STUDENT
            return `
                <div style="display:flex; flex-direction:column; align-items: ${isMe ? 'flex-end' : 'flex-start'};">
                    <span style="font-size:11px; color:#7f8c8d; margin-bottom:2px;">${escapeHtml(c.senderName)} (${c.senderType}) - ${formatDateTime(c.createdAt)}</span>
                    <div style="background:${isMe ? '#dcf8c6' : '#fff'}; padding:8px 12px; border-radius:12px; border:1px solid #eee; max-width:80%; font-size:14px; word-wrap:break-word;">
                        ${escapeHtml(c.content)}
                    </div>
                </div>
            `;
        }).join("");
        container.scrollTop = container.scrollHeight;
    } catch(e) {
        container.innerHTML = '<div style="text-align:center; padding:20px; color:red;">Lỗi tải tin nhắn.</div>';
    }
}

async function loadData() {
    try {
        showLoading();
        feedbacks = await api.get("/phan-hoi/assigned") || [];
        const catEl = document.getElementById("myCategory");
        if (catEl) {
            if (getRole() === "ADMIN" || getRole() === "CSKH") {
                catEl.textContent = "Toàn hệ thống";
            } else if (getRole() === "QUANLY") {
                catEl.textContent = "Tất cả (tòa quản lý)";
            } else {
                catEl.textContent = "Được giao xử lý";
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

    const canAssign = getRole() === "ADMIN" || getRole() === "QUANLY" || getRole() === "CSKH";
    const assignColHead = document.querySelector(".assign-col");
    if (assignColHead) {
        assignColHead.style.display = canAssign ? "table-cell" : "none";
    }

    if (!feedbacks.length) {
        tbody.innerHTML = `<tr><td colspan="${canAssign ? 7 : 6}" class="ph-empty">Chưa có phản hồi nào cần xử lý.</td></tr>`;
        return;
    }

    const statusOptions = ["Chưa xử lý", "Đang xử lý", "Đã xử lý"];

    tbody.innerHTML = feedbacks.map(it => `
        <tr>
            <td>${escapeHtml(it.studentName || "")}<br><small style="color:#95a5a6">${escapeHtml(it.studentId || "")}</small></td>
            <td><span style="font-size:12px;background:#fbe3e4;color:#8a0c10;padding:3px 8px;border-radius:12px;">${escapeHtml(it.category || "")}</span></td>
            <td class="ph-content">
                ${escapeHtml(it.content)}
                <div style="margin-top: 8px;">
                    <button class="btn-chat" data-id="${it.feedbackId}" style="padding:4px 8px; background:#3498db; color:#fff; border:none; border-radius:4px; font-size:12px; cursor:pointer;">💬 Thảo luận</button>
                </div>
                ${it.repairNote ? `<div style="margin-top:8px; padding:8px; background:#fef9e7; border-left:3px solid #f39c12; font-size:13px; border-radius: 4px;"><strong>Ghi chú sửa chữa:</strong> ${escapeHtml(it.repairNote)}<br><strong>Chi phí vật tư:</strong> ${it.materialCost ? Number(it.materialCost).toLocaleString() + ' VNĐ' : '0 VNĐ'}</div>` : ''}
            </td>
            <td style="font-size:13px;">${it.assignedStaffName ? escapeHtml(it.assignedStaffName) : '<span style="color:#bdc3c7">Chưa giao</span>'}</td>
            <td class="ph-time">${formatDateTime(it.createdAt)}</td>
            <td>
                ${getRole() === "VESINH"
                    ? `<label style="display:flex; align-items:center; gap:6px; cursor:pointer; font-weight:bold; color:${it.status === 'Đã xử lý' ? '#27ae60' : '#e67e22'}">
                        <input type="checkbox" class="ph-status-checkbox" data-id="${it.feedbackId}" ${it.status === 'Đã xử lý' ? 'checked disabled' : ''} style="width:18px;height:18px;margin:0;">
                        ${it.status === 'Đã xử lý' ? 'Đã hoàn thành' : 'Đánh dấu xong'}
                       </label>`
                    : `<select class="ph-status-select" data-id="${it.feedbackId}">
                        ${statusOptions.map(s => `<option value="${s}" ${s === it.status ? "selected" : ""}>${s}</option>`).join("")}
                       </select>`
                }
            </td>
            ${canAssign ? `
            <td>
                <div class="assign-wrap" data-id="${it.feedbackId}">
                    <select class="ph-staff-select" data-id="${it.feedbackId}" data-loaded="false" style="padding:6px; border-radius:8px; border:1px solid #d7dee8; max-width:140px;">
                        <option value="">-- Chọn NV --</option>
                    </select>
                    <button class="btn-assign" data-id="${it.feedbackId}" style="padding:6px 12px; background:#b80f14; color:#fff; border:none; border-radius:8px; cursor:pointer;">Giao</button>
                    <div class="ph-hint" style="font-size:11px; margin-top:4px;"></div>
                </div>
            </td>
            ` : ""}
        </tr>
    `).join("");

    tbody.querySelectorAll(".btn-chat").forEach(btn => {
        btn.onclick = () => openChat(btn.dataset.id);
    });

    tbody.querySelectorAll(".ph-status-select").forEach(sel => {
        sel.onchange = () => updateStatus(sel.getAttribute("data-id"), sel.value);
    });

    tbody.querySelectorAll(".ph-status-checkbox").forEach(cb => {
        cb.onchange = () => {
            if (cb.checked) {
                if (confirm("Xác nhận đã hoàn thành công việc vệ sinh này?")) {
                    updateStatus(cb.getAttribute("data-id"), "Đã xử lý");
                } else {
                    cb.checked = false;
                }
            }
        };
    });

    if (canAssign) {
        tbody.querySelectorAll(".ph-staff-select").forEach(sel => {
            makeSearchable(sel, {
                placeholder: "-- Chọn NV --",
                onOpen: () => loadEligibleStaff(sel)
            });
        });

        tbody.querySelectorAll(".btn-assign").forEach(btn => {
            btn.onclick = () => {
                const wrap = tbody.querySelector(`.assign-wrap[data-id="${btn.dataset.id}"]`);
                const sel = wrap?.querySelector(".ph-staff-select");
                if (sel?.value) {
                    assignStaff(btn.dataset.id, sel.value);
                } else {
                    showError("Vui lòng chọn nhân viên");
                }
            };
        });
    }
}

async function updateStatus(feedbackId, status) {
    let payload = { status };
    
    if (status === "Đã xử lý" && getRole() === "BAODUONG") {
        const materialCostStr = prompt("Nhập chi phí vật tư (VNĐ) nếu có (để trống nếu không tốn chi phí):");
        if (materialCostStr === null) {
            await loadData(); // revert selection
            return;
        }
        const repairNote = prompt("Nhập nội dung đã sửa chữa / vật tư thay thế (để trống nếu không có):");
        if (repairNote === null) {
            await loadData(); // revert selection
            return;
        }
        
        payload.materialCost = materialCostStr;
        payload.repairNote = repairNote;
    }

    try {
        showLoading();
        await api.put(`/phan-hoi/${feedbackId}/status`, payload);
        const item = feedbacks.find(f => String(f.feedbackId) === String(feedbackId));
        if (item) {
            item.status = status;
            if (payload.materialCost) item.materialCost = payload.materialCost;
            if (payload.repairNote) item.repairNote = payload.repairNote;
        }
        showSuccess("Đã cập nhật trạng thái");
        render();
    } catch (err) {
        showError("Lỗi: " + err.message);
        await loadData();
    } finally {
        hideLoading();
    }
}

async function loadEligibleStaff(sel) {
    if (sel.dataset.loaded === "true") return;
    sel.dataset.loaded = "true";

    const feedbackId = sel.dataset.id;
    const wrap = sel.closest(".assign-wrap");
    const hint = wrap?.querySelector(".ph-hint");

    try {
        const result = await api.get(`/phan-hoi/${feedbackId}/eligible-staff`);

        if (result.cskhHandles) {
            sel.innerHTML = '<option value="">-- CSKH đảm nhận --</option>';
            sel.disabled = true;
            if (hint) {
                hint.textContent = "SV chưa ở tòa";
                hint.style.color = "#e67e22";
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
        sel.dataset.loaded = "false";
        if (sel._ssRefresh) sel._ssRefresh();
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
    const d = new Date(dateStr);
    return d.toLocaleString("vi-VN");
}

function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m]);
}

init();
