import { checkAuth, logout, getRole, getRoleLabel, isAdmin, isQuanLy, isThuNgan, isFeedbackStaff, isCskh, isBaove, isBaoDuong, getUsername, getFullName } from "./common/auth.js";

// Tạo 1 mục menu (chỉ hiện icon, tooltip khi hover)
const navItem = (href, icon, label) => `
        <a href="${href}" class="nav-link" data-tooltip="${label}">
            <div class="nav-icon-wrapper">
                <span class="nav-icon">${icon}</span>
            </div>
            <span class="nav-label">${label}</span>
        </a>
`;

// Menu theo từng vai trò
const buildMenu = (role) => {
    const home = navItem("/index.html", "🏠", "Trang chủ");

    switch (role) {
        case "ADMIN":
            return home
                + navItem("/admin_pages/student/student.html", "👨‍🎓", "Sinh viên")
                + navItem("/admin_pages/room/room.html", "🚪", "Quản lý phòng")
                + navItem("/admin_pages/hopdong/hopdong.html", "📄", "Hợp đồng")
                + navItem("/admin_pages/hoadon/hoadon.html", "🧾", "Hóa đơn")
                + navItem("/admin_pages/phieuthu/phieuthu.html", "💰", "Phiếu thu")
                + navItem("/admin_pages/nhanvien/nhanvien.html", "👥", "Nhân viên")
                + navItem("/admin_pages/toanha/toanha.html", "🏢", "Tòa nhà")
                + navItem("/admin_pages/thietbi/thietbi.html", "🔧", "Thiết bị")
                + navItem("/admin_pages/phuhuynh/phuhuynh.html", "👪", "Phụ huynh")
                + navItem("/admin_pages/phanhoi/phanhoi.html", "📢", "Phản hồi")
                + navItem("/admin_pages/taikhoan/taikhoan.html", "🔑", "Tài khoản");

        case "QUANLY":
            return home
                + navItem("/admin_pages/student/student.html", "👨‍🎓", "Sinh viên")
                + navItem("/admin_pages/room/room.html", "🚪", "Phòng của tòa")
                + navItem("/admin_pages/hopdong/hopdong.html", "📄", "Hợp đồng")
                + navItem("/admin_pages/hoadon/hoadon.html", "🧾", "Hóa đơn")
                + navItem("/admin_pages/phieuthu/phieuthu.html", "💰", "Phiếu thu")
                + navItem("/admin_pages/nhanvien/nhanvien.html", "👥", "Nhân viên của tôi")
                + navItem("/staff_pages/phanhoi/phanhoi_staff.html", "📢", "Phản hồi tòa");

        case "THUNGAN":
            return home
                + navItem("/admin_pages/hoadon/hoadon.html", "🧾", "Hóa đơn")
                + navItem("/admin_pages/phieuthu/phieuthu.html", "💰", "Phiếu thu");

        case "BAOVE":
            return home
                + navItem("/staff_pages/phanhoi/phanhoi_staff.html", "📢", "Phản hồi")
                + navItem("/staff_pages/ravao/ravao.html", "🚧", "Ra vào tòa");

        case "VESINH":
            return navItem("/staff_pages/phanhoi/phanhoi_staff.html", "📢", "Phản hồi");

        case "BAODUONG":
            return home
                + navItem("/staff_pages/phanhoi/phanhoi_staff.html", "📢", "Phản hồi")
                + navItem("/admin_pages/thietbi/thietbi.html", "🔧", "Thiết bị");

        case "CSKH":
            return home
                + navItem("/staff_pages/cskh/cskh.html", "🎧", "Phản hồi CSKH");

        case "PHUHUYNH":
            return home
                + navItem("/phuhuynh_pages/portal.html", "👪", "Thông tin con");

        case "USER":
        default:
            return home
                + navItem("/student_pages/student/student_user.html", "👤", "Thông tin của tôi")
                + navItem("/student_pages/hopdong/hopdong_user.html", "📄", "Hợp đồng của tôi")
                + navItem("/admin_pages/phieuthu/phieuthu.html", "💰", "Phiếu thu của tôi")
                + navItem("/student_pages/phanhoi/phanhoi_user.html", "📢", "Phản hồi");
    }
};

export const renderLayout = (title) => {
    const role = getRole();
    const fullName = getFullName();

    // XÂY DỰNG MENU - CHỈ HIỆN ICON
    let menuItems = buildMenu(role);

    const layoutHTML = `
        <div class="app-container" style="display: flex; min-height: 100vh; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
            <div class="sidebar">
                <div class="sidebar-logo-container">
                    <img src="/img/Home/logo-dhbk.png" alt="Logo ĐHBK" style="width: 50px; height: auto;" />
                </div>
                <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.2); margin-bottom: 20px; width: 50px; transition: width 0.3s ease;" class="sidebar-hr">
                
                <nav style="display: flex; flex-direction: column; gap: 15px; align-items: flex-start; width: 100%;">
                    ${menuItems}
                </nav>
            </div>

            <div class="main-content" style="margin-left: 90px; flex: 1; background: #f4f7fc; display: flex; flex-direction: column; width: calc(100% - 90px);">
                <header style="padding: 15px 40px; background: #b80f14; box-shadow: 0 2px 8px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center; border-bottom: none;">
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <h3 style="margin:0; color: white;">${title}</h3>
                        <button onclick="window.toggleDarkMode()" id="theme-toggle-btn" class="theme-toggle-btn" type="button">🌙 Light Mode</button>
                    </div>
                    <div style="display: flex; align-items: center; gap: 20px;">
                        <!-- Notification Bell -->
                        <div class="notification-wrapper" style="position: relative;">
                            <button id="bell-btn" style="background: transparent; border: none; font-size: 24px; cursor: pointer; color: #FFD700; padding: 0;">
                                🔔
                            </button>
                            <div id="notification-panel" class="notification-panel" style="display: none; position: absolute; top: 40px; right: 0; width: 380px; background: white; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.25); z-index: 2000; overflow: hidden;">
                                <div style="padding: 14px 16px; background: #f8f9fa; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                                    <h4 style="margin: 0; color: #333; font-size: 15px;">Thông báo</h4>
                                    ${isAdmin() ? '<button id="add-notif-btn" style="display:flex;align-items:center;justify-content:center;background:#b80f14;color:white;border:none;border-radius:50%;width:26px;height:26px;cursor:pointer;font-size:18px;line-height:1;">+</button>' : ''}
                                </div>
                                <div id="notification-list" style="max-height: 420px; overflow-y: auto; padding: 0;">
                                    <div style="padding: 30px; text-align: center; color: #aaa;">Đang tải...</div>
                                </div>
                            </div>
                        </div>
                        <div class="user-info" style="display: flex; align-items: center; gap: 15px;">
                            <span style="color: #fce4e4;">Xin chào,</span>
                            <b id="header-user-name" style="color: #b80f14; background: white; padding: 5px 12px; border-radius: 20px;">${fullName}</b>
                            <button onclick="window.handleLogout()" class="header-logout-btn">
                                <span class="logout-icon">↪️</span>
                                <span>Đăng xuất</span>
                            </button>
                        </div>
                    </div>
                </header>
                <div id="app-content" style="padding: 30px; flex: 1; overflow-y: auto;"></div>
            </div>
        </div>
    `;

    document.body.innerHTML = layoutHTML;

    // Thêm style nếu chưa có
    if (!document.getElementById('layout-styles')) {
        const style = document.createElement('style');
        style.id = 'layout-styles';
        style.innerHTML = `
            body { margin: 0; padding: 0; background-color: #f4f7fc; color: #2c3e50; }
            
            .main-content {
                position: relative;
            }
            .main-content::before {
                content: '';
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: url('/img/Home/toanha-c1.jpg') no-repeat bottom center;
                background-size: cover;
                opacity: 0.12;
                filter: blur(2px);
                pointer-events: none;
                z-index: 0;
            }
            .main-content > header, .main-content > #app-content {
                position: relative;
                z-index: 1;
            }
            
            .sidebar {
                position: fixed;
                top: 0;
                left: 0;
                height: 100vh;
                width: 90px;
                background: #b80f14;
                padding: 20px 10px;
                flex-shrink: 0;
                box-shadow: 2px 0 10px rgba(0,0,0,0.1);
                display: flex;
                flex-direction: column;
                align-items: center;
                transition: width 0.3s ease;
                overflow-x: hidden;
                overflow-y: hidden;
                z-index: 1000;
            }
            .sidebar:hover {
                width: 260px;
                align-items: flex-start;
                padding: 20px 20px;
            }
            .sidebar:hover .sidebar-hr {
                width: 220px !important;
            }
            .sidebar-logo-container {
                width: 100%;
                display: flex;
                justify-content: center;
                margin-bottom: 10px;
                transition: all 0.3s ease;
            }
            .sidebar:hover .sidebar-logo-container {
                justify-content: flex-start;
                padding-left: 10px;
            }
            
            .sidebar .nav-link { 
                text-decoration: none; 
                padding: 8px; 
                border-radius: 12px; 
                transition: all 0.3s; 
                display: flex !important;
                align-items: center;
                position: relative;
                cursor: pointer;
                background: transparent;
                width: 100%;
                box-sizing: border-box;
                color: rgba(255, 255, 255, 0.7);
            }
            
            .nav-icon-wrapper {
                width: 52px;
                height: 52px;
                min-width: 52px;
                background: rgba(255, 255, 255, 0.15);
                border-radius: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s;
                border: 1px solid rgba(255, 255, 255, 0.3);
                box-shadow: 0 2px 5px rgba(0,0,0,0.1);
            }
            
            .nav-icon {
                font-size: 1.6rem;
                line-height: 1;
                transition: transform 0.3s ease;
            }
            
            .nav-label {
                color: white;
                font-size: 15px;
                font-weight: 500;
                white-space: nowrap;
                opacity: 0;
                width: 0;
                overflow: hidden;
                transition: all 0.3s ease;
                margin-left: 0;
            }
            
            .sidebar:hover .nav-label {
                opacity: 1;
                width: auto;
                margin-left: 15px;
            }

            .sidebar nav:hover .nav-link:not(:hover) {
                opacity: 0.5;
                filter: grayscale(40%);
            }

            .nav-link:hover {
                background: rgba(255, 255, 255, 0.1);
            }

            .nav-link:hover .nav-icon-wrapper {
                background: rgba(255, 255, 255, 0.3);
                border-color: white;
                transform: scale(1.05);
            }

            .nav-link:hover .nav-icon {
                transform: scale(1.1);
            }
            
            .nav-link.active .nav-icon-wrapper {
                background: white;
                border-color: white;
            }
            
            .nav-link.active .nav-label {
                font-weight: 600;
                color: #f1c40f;
            }
            
            .theme-toggle-btn {
                background: rgba(255, 255, 255, 0.15);
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.3);
                padding: 6px 14px;
                border-radius: 20px;
                cursor: pointer;
                font-weight: 500;
                font-size: 13px;
                transition: all 0.3s;
            }
            
            .theme-toggle-btn:hover {
                background: rgba(255, 255, 255, 0.25);
                transform: translateY(-2px);
            }
            
            .header-logout-btn {
                background: rgba(255, 255, 255, 0.15);
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.3);
                padding: 8px 16px;
                border-radius: 20px;
                cursor: pointer;
                font-weight: 500;
                font-size: 13px;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: all 0.3s;
            }
            
            .header-logout-btn:hover {
                background: rgba(255, 255, 255, 0.25);
                transform: translateY(-2px);
            }
            
            .logout-icon {
                font-size: 14px;
            }
            
            .sidebar nav {
                max-height: calc(100vh - 180px);
                overflow-y: auto;
            }
            
            .sidebar nav::-webkit-scrollbar {
                width: 3px;
            }
            
            .sidebar nav::-webkit-scrollbar-track {
                background: #e0e0e0;
                border-radius: 10px;
            }
            
            .sidebar nav::-webkit-scrollbar-thumb {
                background: #b80f14;
                border-radius: 10px;
            }

            /* ===== Combobox có tìm kiếm (searchable-select) ===== */
            .ss-wrap { position: relative; display: inline-block; min-width: 180px; }
            .ss-input {
                width: 100%; box-sizing: border-box; padding: 7px 12px;
                border: 1px solid #cbd5e0; border-radius: 8px; font-size: 13px;
                background: #fff; cursor: pointer;
            }
            .ss-input:focus { outline: none; border-color: #b80f14; box-shadow: 0 0 0 3px rgba(184,15,20,0.12); }
            .ss-panel {
                position: absolute; top: calc(100% + 4px); left: 0; right: 0; z-index: 99999;
                background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;
                box-shadow: 0 8px 24px rgba(0,0,0,0.12); max-height: 240px; overflow-y: auto; padding: 4px;
            }
            .ss-item {
                padding: 8px 12px; border-radius: 7px; font-size: 13px; cursor: pointer; color: #1e293b;
            }
            .ss-item:hover { background: #eef2fb; }
            .ss-item.ss-active { background: #b80f14; color: #fff; }
            .ss-empty { padding: 10px 12px; font-size: 13px; color: #94a3b8; text-align: center; }

            /* Dark mode */
            body.dark-mode .ss-input { background: #1f2733; border-color: #3a4556; color: #e2e8f0; }
            body.dark-mode .ss-panel { background: #2d3748; border-color: #3a4556; box-shadow: 0 8px 24px rgba(0,0,0,0.45); }
            body.dark-mode .ss-item { color: #e2e8f0; }
            body.dark-mode .ss-item:hover { background: #374357; }
            body.dark-mode .ss-item.ss-active { background: #b80f14; color: #fff; }
        `;
        document.head.appendChild(style);
    }

    // ===== DARK MODE: inject stylesheet (1 lần) =====
    if (!document.getElementById('dark-mode-styles')) {
        const darkStyle = document.createElement('style');
        darkStyle.id = 'dark-mode-styles';
        darkStyle.innerHTML = DARK_MODE_CSS;
        document.head.appendChild(darkStyle);
    }

    // Áp dụng theme đã lưu (body.innerHTML bị thay mỗi lần render nên phải set lại)
    applyTheme(localStorage.getItem('theme') === 'dark');

    // Click outside để đóng panel thông báo
    document.addEventListener('click', (e) => {
        const panel = document.getElementById('notification-panel');
        const wrapper = e.target.closest('.notification-wrapper');
        if (panel && panel.style.display === 'block' && !wrapper) {
            panel.style.display = 'none';
        }
    });

    // Gán sự kiện cho nút chuông
    const bellBtn = document.getElementById('bell-btn');
    if (bellBtn) {
        bellBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const panel = document.getElementById('notification-panel');
            if (panel.style.display === 'none') {
                panel.style.display = 'block';
                window.loadNotifications();
            } else {
                panel.style.display = 'none';
            }
        });
    }

    // Gán sự kiện cho nút + (tạo thông báo)
    const addNotifBtn = document.getElementById('add-notif-btn');
    if (addNotifBtn) {
        addNotifBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            // Đóng panel thông báo
            const panel = document.getElementById('notification-panel');
            if (panel) panel.style.display = 'none';
            // Hiện form tạo thông báo ở vùng nội dung chính
            window.showCreateNotificationPage();
        });
    }

    // Load danh sách thông báo
    window.loadNotifications();
};

// ====================================================================
// ===              HỆ THỐNG THÔNG BÁO (NOTIFICATION)              ===
// ====================================================================

// === Hiển thị form tạo thông báo ở vùng nội dung chính (app-content) ===
window.showCreateNotificationPage = () => {
    const contentDiv = document.getElementById('app-content');
    if (!contentDiv) { alert('Lỗi: Không tìm thấy vùng nội dung'); return; }

    contentDiv.innerHTML = `
        <div style="max-width: 600px; margin: 0 auto;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
                <button id="back-to-prev-btn" style="background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 14px; cursor: pointer; font-size: 14px; color: #555;">← Quay lại</button>
                <h2 style="margin: 0; font-size: 22px; font-weight: 600; color: #1a1a2e;">📢 Tạo thông báo mới</h2>
            </div>
            <div style="background: white; border-radius: 16px; padding: 30px; box-shadow: 0 2px 12px rgba(0,0,0,0.06);">
                <div style="margin-bottom: 18px;">
                    <label style="display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px; color: #333;">Tiêu đề</label>
                    <input type="text" id="notif-title" placeholder="Nhập tiêu đề thông báo..." style="width: 100%; padding: 10px 14px; border: 1px solid #ddd; border-radius: 8px; box-sizing: border-box; font-size: 14px; transition: border 0.2s;" onfocus="this.style.borderColor='#b80f14'" onblur="this.style.borderColor='#ddd'">
                </div>
                <div style="margin-bottom: 18px;">
                    <label style="display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px; color: #333;">Nội dung</label>
                    <textarea id="notif-content" placeholder="Nhập nội dung thông báo..." rows="5" style="width: 100%; padding: 10px 14px; border: 1px solid #ddd; border-radius: 8px; box-sizing: border-box; font-size: 14px; resize: vertical; transition: border 0.2s;" onfocus="this.style.borderColor='#b80f14'" onblur="this.style.borderColor='#ddd'"></textarea>
                </div>
                <div style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px; color: #333;">Ảnh minh họa (không bắt buộc)</label>
                    <input type="file" id="notif-image" accept="image/*" style="width: 100%; font-size: 13px;">
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 12px;">
                    <button id="notif-cancel-btn" type="button" style="padding: 10px 22px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 8px; cursor: pointer; color: #555; font-size: 14px; font-weight: 500;">Hủy</button>
                    <button id="notif-submit-btn" type="button" style="padding: 10px 22px; background: #b80f14; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 14px; box-shadow: 0 2px 8px rgba(184,15,20,0.3);">📤 Đăng thông báo</button>
                </div>
            </div>
        </div>
    `;

    // Gán sự kiện nút Quay lại
    document.getElementById('back-to-prev-btn').addEventListener('click', () => {
        location.reload(); // Reload để quay về trang trước
    });

    // Gán sự kiện nút Hủy
    document.getElementById('notif-cancel-btn').addEventListener('click', () => {
        location.reload();
    });

    // Gán sự kiện nút Đăng
    document.getElementById('notif-submit-btn').addEventListener('click', () => {
        window.submitNotification();
    });
};

// === Load danh sách thông báo (trong dropdown panel) ===
window.loadNotifications = async () => {
    const listDiv = document.getElementById('notification-list');
    if (!listDiv) return;
    
    try {
        const response = await fetch('http://localhost:8080/api/notifications', {
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('token')
            }
        });
        if (!response.ok) throw new Error('Failed to load');
        const notifs = await response.json();
        
        if (notifs.length === 0) {
            listDiv.innerHTML = '<div style="padding: 30px; text-align: center; color: #aaa;">Chưa có thông báo nào</div>';
            return;
        }

        listDiv.innerHTML = notifs.map(n => {
            const dateStr = new Date(n.createdAt).toLocaleString('vi-VN');
            const imgHtml = n.imageUrl ? `<img src="http://localhost:8080${n.imageUrl}" alt="img">` : `<div style="color:#ccc; font-size: 24px;">📄</div>`;
            return `
                <div class="notification-item">
                    <div class="notif-content-wrapper">
                        <h5 class="notif-title" title="${n.title}">${n.title}</h5>
                        <p class="notif-desc">${n.content}</p>
                        <p class="notif-time">${dateStr}</p>
                    </div>
                    <div class="notif-image-wrapper">
                        ${imgHtml}
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error(err);
        listDiv.innerHTML = '<div style="padding: 30px; text-align: center; color: #e74c3c;">Lỗi tải thông báo</div>';
    }
};

// === Gửi thông báo mới ===
window.submitNotification = async () => {
    const titleEl = document.getElementById('notif-title');
    const contentEl = document.getElementById('notif-content');
    const imageEl = document.getElementById('notif-image');

    if (!titleEl || !contentEl) {
        alert('Lỗi: Không tìm thấy form nhập liệu.');
        return;
    }

    if (!titleEl.value.trim() || !contentEl.value.trim()) {
        alert('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
        return;
    }

    const formData = new FormData();
    formData.append('title', titleEl.value.trim());
    formData.append('content', contentEl.value.trim());
    
    if (imageEl && imageEl.files[0]) {
        formData.append('image', imageEl.files[0]);
    }

    try {
        const response = await fetch('http://localhost:8080/api/notifications', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + localStorage.getItem('token')
            },
            body: formData
        });

        if (response.ok) {
            alert('Đăng thông báo thành công!');
            location.reload(); // Quay về trang chính
        } else {
            const errText = await response.text();
            alert('Lỗi: ' + errText);
        }
    } catch (err) {
        console.error(err);
        alert('Có lỗi xảy ra khi kết nối server');
    }
};

// CSS dark mode - dùng !important + selector bắt cả inline-style để phủ toàn bộ trang
const DARK_MODE_CSS = `
    /* ===== Light mode: header bảng đồng bộ tông đỏ HUST (chỉ khi KHÔNG dark mode) ===== */
    body:not(.dark-mode) thead,
    body:not(.dark-mode) thead tr,
    body:not(.dark-mode) thead th {
        background: #b80f14 !important; color: #fff !important; border-color: #a00d12 !important;
    }

    /* Nút chuyển theme */

    body.dark-mode .theme-toggle-btn { background: #f0c674; color: #1a202c; }

    /* Nền & chữ gốc */
    body.dark-mode { background: #1a202c !important; color: #e2e8f0 !important; }

    /* ----- Bắt inline-style chung (đặt TRƯỚC để rule cấu trúc ghi đè) ----- */
    /* nền trắng / xám nhạt -> bề mặt tối */
    body.dark-mode [style*="background: white"],
    body.dark-mode [style*="background:white"],
    body.dark-mode [style*="background: #fff"],
    body.dark-mode [style*="background:#fff"],
    body.dark-mode [style*="background: #f8f9fa"],
    body.dark-mode [style*="background: #f6f9fc"],
    body.dark-mode [style*="background: #f1f5f9"],
    body.dark-mode [style*="background: #f5f7fa"],
    body.dark-mode [style*="background:#f0f0f0"],
    body.dark-mode [style*="background: #f0f0f0"],
    body.dark-mode [style*="background: #eef2ff"] { background-color: #2d3748 !important; }
    /* chữ tối -> chữ sáng */
    body.dark-mode [style*="color: #1a1a2e"],
    body.dark-mode [style*="color: #34495e"],
    body.dark-mode [style*="color: #1e293b"],
    body.dark-mode [style*="color: #2c3e50"],
    body.dark-mode [style*="color: #1a202c"],
    body.dark-mode [style*="color: #333"],
    body.dark-mode [style*="color:#333"],
    body.dark-mode [style*="color: #495057"],
    body.dark-mode [style*="color: #6c7a91"],
    body.dark-mode [style*="color: #7f8c8d"] { color: #e2e8f0 !important; }
    /* badge username (đỏ nhạt) -> đỏ đậm tông HUST */
    body.dark-mode [style*="background: #fbe3e4"] { background-color: #4a1416 !important; color: #f0a8ab !important; }

    /* ----- Cấu trúc layout ----- */
    body.dark-mode .main-content { background: #1a202c !important; }
    body.dark-mode .sidebar { background: #232b38 !important; box-shadow: 2px 0 10px rgba(0,0,0,0.4) !important; }
    body.dark-mode .sidebar hr { border-top-color: #3a4556 !important; }
    body.dark-mode header { background: #232b38 !important; border-bottom-color: #3a4556 !important; box-shadow: 0 2px 8px rgba(0,0,0,0.3) !important; }
    body.dark-mode .nav-icon-wrapper { background: #323e50 !important; border-color: #45526b !important; box-shadow: 0 1px 4px rgba(0,0,0,0.4) !important; }
    body.dark-mode .nav-link:hover .nav-icon-wrapper {
        background: #3d4d63 !important;
        border-color: #d4151b !important;
        box-shadow: 0 10px 28px rgba(184,15,20,0.55) !important;
    }
    body.dark-mode .nav-link.active .nav-icon-wrapper { background: #8a0c10 !important; border-color: #d4151b !important; }

    /* =========================================================
       GENERIC: nhắm theo ELEMENT trong vùng nội dung -> phủ MỌI trang
       (các trang dùng tên class bảng khác nhau: .ph-table/.hd-table/.nv-table...)
       ========================================================= */

    /* ----- Card / bề mặt / container (tên class chung các trang) ----- */
    body.dark-mode .stat-card,
    body.dark-mode .table-container,
    body.dark-mode .detail-panel,
    body.dark-mode .modal-content,
    body.dark-mode .modal-box,
    body.dark-mode .filter-section,
    body.dark-mode .filter-bar,
    body.dark-mode .member-list-container {
        background: #2d3748 !important; color: #e2e8f0 !important;
        border-color: #3a4556 !important; box-shadow: 0 2px 10px rgba(0,0,0,0.3) !important;
    }

    /* ----- Bảng (generic - mọi <table> bất kể tên class) ----- */
    /* ĐẢO MÀU so với light mode:
       - Hàng tiêu đề: nền SÁNG + chữ TỐI
       - Hàng dữ liệu: nền TỐI + chữ SÁNG */
    body.dark-mode table { background: transparent !important; }
    body.dark-mode thead tr,
    body.dark-mode thead th { background: #eef2f7 !important; color: #1a202c !important; border-color: #cbd5e0 !important; }
    body.dark-mode tbody tr { background: transparent !important; border-color: #3a4556 !important; }
    body.dark-mode tbody tr td { color: #e2e8f0 !important; border-color: #3a4556 !important; }
    /* hover: phủ cả tr lẫn td (nhiều trang set nền hover sáng thẳng lên td -> làm mờ chữ) */
    body.dark-mode tbody tr:hover,
    body.dark-mode tbody tr:hover td { background-color: #323c4d !important; }
    body.dark-mode .pagination { background: #252d3a !important; border-color: #3a4556 !important; }
    body.dark-mode .sortable:hover { background-color: #d6dee8 !important; }

    /* ----- Tiêu đề / nhãn / chữ trong nội dung (generic) ----- */
    body.dark-mode .main-content h1,
    body.dark-mode .main-content h2,
    body.dark-mode .main-content h3,
    body.dark-mode .main-content h4,
    body.dark-mode .main-content h5,
    body.dark-mode .main-content label,
    body.dark-mode .main-content p,
    body.dark-mode .page-info,
    body.dark-mode .filter-group label,
    body.dark-mode .tab-btn { color: #e2e8f0 !important; }

    /* Dashboard số liệu */
    body.dark-mode .stat-number { color: #ffffff !important; }
    body.dark-mode .stat-label { color: #f1f5f9 !important; }       /* tiêu đề card -> trắng */
    body.dark-mode .revenue-stat-label { color: #cbd5e0 !important; } /* nhãn nhỏ -> sáng lên một xíu */

    /* ----- Ô nhập liệu ----- */
    body.dark-mode input,
    body.dark-mode select,
    body.dark-mode textarea,
    body.dark-mode .input-field,
    body.dark-mode .filter-group input,
    body.dark-mode .filter-group select {
        background: #1f2733 !important; color: #e2e8f0 !important; border-color: #3a4556 !important;
    }
    body.dark-mode input::placeholder,
    body.dark-mode textarea::placeholder { color: #8a97a8 !important; }

    /* ----- Nút trung tính sáng -> tối (giữ nguyên nút có màu: xanh/lục/đỏ/cam) ----- */
    body.dark-mode .btn-cancel,
    body.dark-mode .page-btn { background: #374357 !important; color: #e2e8f0 !important; border-color: #4a5568 !important; }

    /* ----- Viền phụ ----- */
    body.dark-mode .tab-bar { border-bottom-color: #3a4556 !important; }
    body.dark-mode .detail-info p { border-bottom-color: #3a4556 !important; }

    /* ----- Trang Tài khoản nhân viên (.tk-*) dùng class riêng ----- */
    body.dark-mode .tk-card {
        background: #2d3748 !important; color: #e2e8f0 !important;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3) !important;
    }
    body.dark-mode .tk-table td { color: #e2e8f0 !important; border-bottom-color: #3a4556 !important; }
    body.dark-mode .tk-table tr:hover td { background: #323c4d !important; }
    body.dark-mode .filter-bar label,
    body.dark-mode .tk-card label { color: #e2e8f0 !important; }

    /* Bắt thêm các màu chữ tối inline khác (xanh đậm tiêu đề, v.v.) */
    body.dark-mode [style*="color:#b80f14"],
    body.dark-mode [style*="color: #b80f14"],
    body.dark-mode [style*="color: #8a0c10"],
    body.dark-mode [style*="color: #2c3e50"] { color: #f1f5f9 !important; }
`;

// Áp theme: thêm/bỏ class dark-mode trên body, cập nhật nhãn nút
function applyTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.textContent = isDark ? '🌙 Dark Mode' : '☀️ Light Mode';
}

window.toggleDarkMode = () => {
    const isDark = !document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    applyTheme(isDark);
    // Báo cho các thành phần vẽ trên canvas (vd biểu đồ Chart.js) cập nhật màu theo theme
    window.dispatchEvent(new CustomEvent('themechange', { detail: { dark: isDark } }));
};

export { checkAuth, logout, isAdmin, isThuNgan, isQuanLy, isCskh, isBaove, isBaoDuong, getRole, getUsername };

window.handleLogout = logout;
window.checkAuth = checkAuth;
window.renderLayout = renderLayout;