import { api } from "../../js/common/api.js?v=4";

export function initNotification() {
    const appContent = document.getElementById("app-content");
    if (!appContent) return;

    appContent.innerHTML = `
        <div class="page-header">
            <h1 class="page-title">📢 Quản lý Thông báo</h1>
            <button class="btn-add" id="btn-open-create-modal">
                <span style="font-size: 18px; line-height: 1;">+</span> Tạo thông báo mới
            </button>
        </div>
        
        <div id="notification-list-container">
            <div style="text-align: center; padding: 40px; color: #64748b;">Đang tải dữ liệu...</div>
        </div>

        <div class="modal-overlay" id="create-modal">
            <div class="modal-content">
                <div class="modal-header">Tạo thông báo mới</div>
                <form id="create-notif-form">
                    <div class="form-group">
                        <label>Tiêu đề <span style="color:red">*</span></label>
                        <input type="text" id="notif-title" class="form-control" required placeholder="Nhập tiêu đề...">
                    </div>
                    <div class="form-group">
                        <label>Nội dung <span style="color:red">*</span></label>
                        <textarea id="notif-content" class="form-control" rows="5" required placeholder="Nhập nội dung..."></textarea>
                    </div>
                    <div class="form-group">
                        <label>Ảnh minh họa (không bắt buộc)</label>
                        <input type="file" id="notif-image" class="form-control" accept="image/*">
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn-cancel" id="btn-close-modal">Hủy</button>
                        <button type="submit" class="btn-submit">Đăng thông báo</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const loadNotifications = async () => {
        try {
            const notifs = await api.get('/api/notifications');
            
            const container = document.getElementById("notification-list-container");
            if (!notifs || notifs.length === 0) {
                container.innerHTML = '<div style="text-align: center; padding: 40px; color: #64748b; background: white; border-radius: 12px; margin-top: 20px;">Chưa có thông báo nào.</div>';
                return;
            }

            container.innerHTML = notifs.map(n => {
                const dateStr = new Date(n.createdAt).toLocaleString('vi-VN');
                const imgHtml = n.imageUrl 
                    ? `<img src="http://localhost:8080${n.imageUrl}" alt="Image" class="notif-img">` 
                    : `<div class="notif-img">📄</div>`;
                
                return `
                    <div class="notif-card" style="position: relative; cursor: pointer;" onclick="window.location.href='/user_pages/notification/notification_detail.html?id=${n.id}'">
                        ${imgHtml}
                        <div class="notif-content">
                            <h3 class="notif-title">${n.title}</h3>
                            <p class="notif-text">${n.content}</p>
                            <p class="notif-time">⏳ ${dateStr}</p>
                        </div>
                        <button class="btn-delete-notif" data-id="${n.id}" style="position: absolute; top: 16px; right: 16px; background: #fee2e2; color: #dc2626; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500;">🗑 Xóa</button>
                    </div>
                `;
            }).join('');

            // Gán sự kiện xóa
            document.querySelectorAll('.btn-delete-notif').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    if (!confirm('Bạn có chắc chắn muốn xóa thông báo này?')) return;
                    const id = e.target.getAttribute('data-id');
                    try {
                        const token = localStorage.getItem("token");
                        const res = await fetch("http://localhost:8080/api/notifications/" + id, {
                            method: "DELETE",
                            headers: { "Authorization": "Bearer " + token }
                        });
                        if (res.ok) {
                            alert('Đã xóa thông báo thành công!');
                            loadNotifications();
                        } else {
                            alert('Lỗi khi xóa: ' + await res.text());
                        }
                    } catch (err) {
                        alert('Lỗi kết nối khi xóa.');
                    }
                });
            });
        } catch (error) {
            console.error(error);
            document.getElementById("notification-list-container").innerHTML = 
                '<div style="text-align: center; padding: 40px; color: #e74c3c;">Lỗi tải thông báo</div>';
        }
    };

    loadNotifications();

    const modal = document.getElementById("create-modal");
    document.getElementById("btn-open-create-modal").addEventListener("click", () => {
        modal.classList.add("active");
    });
    
    document.getElementById("btn-close-modal").addEventListener("click", () => {
        modal.classList.remove("active");
        document.getElementById("create-notif-form").reset();
    });

    document.getElementById("create-notif-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const title = document.getElementById("notif-title").value.trim();
        const content = document.getElementById("notif-content").value.trim();
        const imageFile = document.getElementById("notif-image").files[0];

        const formData = new FormData();
        formData.append("title", title);
        formData.append("content", content);
        if (imageFile) {
            formData.append("image", imageFile);
        }

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:8080/api/notifications", {
                method: "POST",
                headers: { "Authorization": "Bearer " + token },
                body: formData
            });

            if (res.ok) {
                alert("Đăng thông báo thành công!");
                modal.classList.remove("active");
                document.getElementById("create-notif-form").reset();
                loadNotifications();
            } else {
                const err = await res.text();
                alert("Lỗi: " + err);
            }
        } catch (error) {
            console.error(error);
            alert("Lỗi kết nối khi gửi thông báo.");
        }
    });
}
