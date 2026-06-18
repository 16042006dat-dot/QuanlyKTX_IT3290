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
        initChatEvents();
        await loadMyFeedbacks();
    }
}

let currentChatFeedbackId = null;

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

window.openChat = async function(feedbackId) {
    currentChatFeedbackId = feedbackId;
    document.getElementById("chatModal").style.display = "block";
    await loadChat(feedbackId);
};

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
            const isMe = c.senderType === 'STUDENT';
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
            <div style="margin-top: 10px;">
                <button onclick="window.openChat(${it.feedbackId})" style="padding:6px 12px; background:#3498db; color:#fff; border:none; border-radius:6px; font-size:13px; cursor:pointer;">💬 Thảo luận</button>
            </div>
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
