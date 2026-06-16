import { api } from "../../js/common/api.js?v=4";

export async function initNotificationDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const container = document.getElementById("notif-detail-container");

    if (!id) {
        container.innerHTML = '<div style="text-align: center; color: #ef4444; padding: 40px;">Lỗi: Không tìm thấy ID thông báo.</div>';
        return;
    }

    try {
        const notif = await api.get('/api/notifications/' + id);
        
        const d = new Date(notif.createdAt);
        const timeStr = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        const dayStr = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][d.getDay()];
        const dateStr = `${timeStr} • ${dayStr} ${d.toLocaleDateString('vi-VN')}`;

        const imgHtml = notif.imageUrl 
            ? `<div style="margin-bottom: 24px; text-align: center;">
                   <img src="http://localhost:8080${notif.imageUrl}" style="max-width: 100%; max-height: 400px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); object-fit: contain;">
               </div>`
            : ``;

        // Check if content already contains HTML
        const isHtml = /<[a-z][\s\S]*>/i.test(notif.content);
        const contentHtml = isHtml ? notif.content : notif.content.replace(/\n/g, '<br>');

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
        `;

    } catch (error) {
        console.error(error);
        container.innerHTML = '<div style="text-align: center; color: #ef4444; padding: 40px;">Lỗi: Không thể tải nội dung thông báo. Có thể thông báo đã bị xóa.</div>';
    }
}
