import { api } from "../../js/common/api.js?v=6";
import { getRole } from "../../js/common/auth.js?v=6";

export async function initNotificationDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const container = document.getElementById("notif-detail-container");

    if (!id) {
        container.innerHTML = '<div style="text-align: center; color: #ef4444; padding: 40px;">Lỗi: Không tìm thấy ID thông báo.</div>';
        return;
    }

    try {
        const role = getRole();
        if (role === 'ADMIN' || role === 'STAFF') {
            api.put('/api/notifications/' + id + '/read-admin').catch(e => console.log('Error marking as read', e));
        } else {
            api.put('/api/notifications/' + id + '/read-student').catch(e => console.log('Error marking as read', e));
        }

        let notif = await api.get('/api/notifications/' + id);
        renderFullNotif(notif, container, id);
    } catch (error) {
        console.error(error);
        container.innerHTML = '<div style="text-align: center; color: #ef4444; padding: 40px;">Lỗi: Không thể tải nội dung thông báo. Có thể thông báo đã bị xóa.</div>';
    }
}

function renderFullNotif(notif, container, id) {
    const d = new Date(notif.createdAt);
    const timeStr = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const dayStr = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][d.getDay()];
    const dateStr = `${timeStr} • ${dayStr} ${d.toLocaleDateString('vi-VN')}`;

    const imgHtml = notif.imageUrl 
        ? `<div style="margin-bottom: 24px; text-align: center;">
               <img src="http://localhost:8080${notif.imageUrl}" style="max-width: 100%; max-height: 400px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); object-fit: contain;">
           </div>`
        : ``;

    const isHtml = /<[a-z][\s\S]*>/i.test(notif.content);
    const contentHtml = isHtml ? notif.content : notif.content.replace(/\n/g, '<br>');

    // Reactions setup
    const likeClass = notif.userReaction === 'LIKE' ? 'liked' : 'unliked';
    const dislikeClass = notif.userReaction === 'DISLIKE' ? 'disliked' : 'undisliked';
    const likesText = notif.likesCount > 0 ? notif.likesCount : 'Thích';
    const dislikesText = notif.dislikesCount > 0 ? notif.dislikesCount : 'Không thích';

    // Base HTML
    container.innerHTML = `
        <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px;">
            <h2 style="font-size: 28px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0; line-height: 1.3;">${notif.title}</h2>
            <div style="display: flex; align-items: center; gap: 12px; color: #64748b; font-size: 14px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span>🕒</span> ${dateStr}
                </div>
                <div style="width: 4px; height: 4px; background: #cbd5e1; border-radius: 50%;"></div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span>👤</span> ${notif.createdBy || 'Quản trị viên'}
                </div>
            </div>
        </div>
        
        ${imgHtml}
        
        <div class="ql-snow">
            <div class="ql-editor" style="padding: 0; font-size: 16px; line-height: 1.7; color: #334155; text-align: justify; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
                ${contentHtml}
            </div>
        </div>

        <!-- Interactions -->
        <div style="display: flex; gap: 8px; margin-top: 24px; padding: 8px 0; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;">
            <button id="btn-like" class="reaction-btn ${likeClass}">
                👍 ${likesText}
            </button>
            <button id="btn-dislike" class="reaction-btn ${dislikeClass}">
                👎 ${dislikesText}
            </button>
        </div>

        <!-- Comments Section -->
        <div style="margin-top: 24px;">
            <h3 style="font-size: 18px; margin-bottom: 16px; font-weight: 600;">Bình luận</h3>
            
            <div style="display: flex; gap: 12px; margin-bottom: 24px;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: #0ea5e9; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; flex-shrink: 0; font-size: 14px;">Bạn</div>
                <div style="flex: 1; display: flex; flex-direction: column; gap: 8px;">
                    <textarea id="main-comment-input" class="comment-input" placeholder="Viết bình luận công khai..." oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'"></textarea>
                    <button id="btn-submit-comment" style="align-self: flex-end; background: #0ea5e9; color: white; border: none; padding: 6px 16px; border-radius: 16px; font-weight: 600; cursor: pointer; transition: background 0.2s;">Gửi</button>
                </div>
            </div>
            
            <div id="comments-list"></div>
        </div>
    `;

    // Setup event listeners
    document.getElementById('btn-like').addEventListener('click', () => handleReaction(id, 'LIKE', container));
    document.getElementById('btn-dislike').addEventListener('click', () => handleReaction(id, 'DISLIKE', container));
    document.getElementById('btn-submit-comment').addEventListener('click', async () => {
        const input = document.getElementById('main-comment-input');
        const content = input.value.trim();
        if (!content) return;

        try {
            document.getElementById('btn-submit-comment').disabled = true;
            await api.post(`/api/notifications/${id}/comment`, { content });
            input.value = '';
            input.style.height = '';
            // Reload notif
            const updatedNotif = await api.get('/api/notifications/' + id);
            renderFullNotif(updatedNotif, container, id);
        } catch (e) {
            console.error('Error posting comment', e);
            alert("Lỗi khi gửi bình luận");
            document.getElementById('btn-submit-comment').disabled = false;
        }
    });

    renderCommentsTree(notif.comments || [], id, container);
}

async function handleReaction(id, type, container) {
    try {
        await api.post(`/api/notifications/${id}/react`, { type });
        const updatedNotif = await api.get('/api/notifications/' + id);
        renderFullNotif(updatedNotif, container, id);
    } catch (e) {
        console.error('Error reacting', e);
    }
}

function renderCommentsTree(commentsList, notifId, container) {
    const listContainer = document.getElementById("comments-list");
    if (commentsList.length === 0) {
        listContainer.innerHTML = '<div style="color: #94a3b8; text-align: center; padding: 20px;">Chưa có bình luận nào. Hãy trở thành người đầu tiên bình luận!</div>';
        return;
    }

    // Build tree
    const map = {};
    const roots = [];
    commentsList.forEach(c => {
        c.children = [];
        map[c.id] = c;
    });
    commentsList.forEach(c => {
        if (c.parentCommentId && map[c.parentCommentId]) {
            map[c.parentCommentId].children.push(c);
        } else {
            roots.push(c);
        }
    });

    let html = '';
    roots.forEach(root => {
        html += renderCommentNode(root, 0, notifId);
    });
    listContainer.innerHTML = html;

    // Add event listeners for replies
    document.querySelectorAll('.btn-reply-text').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const pid = e.target.getAttribute('data-id');
            const form = document.getElementById(`reply-form-container-${pid}`);
            form.style.display = form.style.display === 'none' ? 'flex' : 'none';
        });
    });

    document.querySelectorAll('.submit-reply').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const pid = e.target.getAttribute('data-id');
            const input = document.getElementById(`reply-input-${pid}`);
            const content = input.value.trim();
            if (!content) return;

            try {
                btn.disabled = true;
                await api.post(`/api/notifications/${notifId}/comment`, { content, parentCommentId: pid });
                const updatedNotif = await api.get('/api/notifications/' + notifId);
                renderFullNotif(updatedNotif, container, notifId);
            } catch (error) {
                console.error(error);
                alert("Lỗi khi gửi phản hồi");
                btn.disabled = false;
            }
        });
    });
}

function renderCommentNode(node, level, notifId) {
    // Limit indentation to 3 levels visually to avoid squishing
    const visualLevel = Math.min(level, 3); 
    const marginLeft = visualLevel === 0 ? 0 : 12;
    const isRoot = level === 0;
    
    const avatarSize = isRoot ? 40 : 30;
    const avatarFont = isRoot ? 14 : 12;
    const bgClass = isRoot ? 'comment-bg' : 'comment-bg-reply';
    
    // For visual connector line if it's a child
    const connector = !isRoot ? `<div style="position: absolute; left: -12px; top: -16px; width: 16px; height: 30px; border-left: 2px solid #e2e8f0; border-bottom: 2px solid #e2e8f0; border-bottom-left-radius: 8px; z-index: 0;"></div>` : '';

    let html = `
        <div style="display: flex; gap: 10px; margin-bottom: ${isRoot ? '20px' : '12px'}; margin-left: ${marginLeft}px; position: relative;">
            ${connector}
            <div style="width: ${avatarSize}px; height: ${avatarSize}px; border-radius: 50%; background: ${isRoot ? '#94a3b8' : '#cbd5e1'}; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; flex-shrink: 0; font-size: ${avatarFont}px; z-index: 1;">${node.username.substring(0,2).toUpperCase()}</div>
            <div style="flex: 1; min-width: 0;">
                <div class="${bgClass}">
                    <div class="comment-author">${node.username}</div>
                    <div class="comment-text">${node.content}</div>
                </div>
                <div style="display: flex; gap: 16px; margin-top: 4px; margin-left: 12px; font-size: 12px; color: #64748b;">
                    <span class="btn-reply-text" data-id="${node.id}">Phản hồi</span>
                    <span>${new Date(node.createdAt).toLocaleString('vi-VN')}</span>
                </div>
                
                <!-- Reply Input Form -->
                <div id="reply-form-container-${node.id}" style="display: none; margin-top: 10px; gap: 8px; align-items: flex-start; padding-left: 12px;">
                    <div style="width: 24px; height: 24px; border-radius: 50%; background: #0ea5e9; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; flex-shrink: 0; font-size: 10px;">Bạn</div>
                    <div style="flex: 1; display: flex; flex-direction: column; gap: 6px;">
                        <textarea id="reply-input-${node.id}" class="comment-input" placeholder="Viết phản hồi cho ${node.username}..." oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'" style="min-height: 32px; border-radius: 14px; padding: 6px 12px; font-size: 13px;"></textarea>
                        <button class="submit-reply" data-id="${node.id}" style="align-self: flex-end; background: #0ea5e9; color: white; border: none; padding: 4px 12px; border-radius: 12px; font-weight: 600; cursor: pointer; font-size: 12px;">Gửi</button>
                    </div>
                </div>

                <!-- Children -->
                <div style="margin-top: 10px;">
                    ${node.children.map(child => renderCommentNode(child, level + 1, notifId)).join('')}
                </div>
            </div>
        </div>
    `;
    return html;
}


