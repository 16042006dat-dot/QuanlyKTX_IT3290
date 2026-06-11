import { checkAuth, logout, getRole, getRoleLabel, isAdmin, isQuanLy, isThuNgan, isFeedbackStaff, isCskh, isPhuHuynh, isBaove, isBaoDuong, getUsername } from "./common/auth.js";

// Tạo 1 mục menu (chỉ hiện icon, tooltip khi hover)
const navItem = (href, icon, label) => `
        <a href="${href}" class="nav-link" data-tooltip="${label}">
            <div class="nav-icon-wrapper">
                <span class="nav-icon">${icon}</span>
            </div>
            <span class="tooltip-bubble">${label}</span>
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
                + navItem("/admin_pages/room/room.html", "🚪", "Phòng của tòa")
                + navItem("/admin_pages/hopdong/hopdong.html", "📄", "Hợp đồng")
                + navItem("/admin_pages/hoadon/hoadon.html", "🧾", "Hóa đơn")
                + navItem("/admin_pages/phieuthu/phieuthu.html", "💰", "Phiếu thu")
                + navItem("/admin_pages/nhanvien/nhanvien.html", "👥", "Nhân viên của tôi")
                + navItem("/staff_pages/phanhoi/phanhoi_staff.html", "📢", "Phản hồi khác");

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
    const username = getUsername();

    // XÂY DỰNG MENU - CHỈ HIỆN ICON
    let menuItems = buildMenu(role);

    const layoutHTML = `
        <div class="app-container" style="display: flex; min-height: 100vh; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
            <div class="sidebar" style="width: 90px; background: white; padding: 20px 0; flex-shrink: 0; box-shadow: 2px 0 10px rgba(0,0,0,0.05); display: flex; flex-direction: column; align-items: center;">
                <div style="font-size: 32px; margin-bottom: 10px;">🏢</div>
                <p style="font-size: 0.65em; text-align:center; color: #7f8c8d; margin-bottom: 20px;">
                    <span style="color: #3498db; font-weight: bold;">${getRoleLabel()}</span>
                </p>
                <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-bottom: 20px; width: 50px;">
                
                <nav style="display: flex; flex-direction: column; gap: 15px; align-items: center; width: 100%;">
                    ${menuItems}
                </nav>
            </div>

            <div class="main-content" style="flex: 1; background: #f4f7fc; display: flex; flex-direction: column;">
                <header style="padding: 15px 40px; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.04); display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #edf2f7;">
                    <h3 style="margin:0; color: #34495e;">${title}</h3>
                    <div class="user-info" style="display: flex; align-items: center; gap: 15px;">
                        <span style="color: #7f8c8d;">Xin chào,</span>
                        <b style="color: #2980b9; background: #e1f0fa; padding: 5px 12px; border-radius: 20px;">${username}</b>
                        <button onclick="window.handleLogout()" class="header-logout-btn">
                            <span class="logout-icon">↪️</span>
                            <span>Đăng xuất</span>
                        </button>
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
            .nav-link { 
                text-decoration: none; 
                padding: 8px; 
                border-radius: 12px; 
                transition: all 0.3s; 
                display: flex;
                align-items: center;
                justify-content: center;
                position: relative;
                cursor: pointer;
                background: transparent;
                width: auto;
            }
            
            .nav-icon-wrapper {
                width: 52px;
                height: 52px;
                background: #f5f7fa;
                border-radius: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s;
                box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                border: 1px solid #eef2f6;
            }
            
            .nav-icon {
                font-size: 1.6rem;
                line-height: 1;
            }
            
            /* ===== TOOLTIP HIỆN BÊN DƯỚI ICON ===== */
            .tooltip-bubble {
                position: absolute;
                top: 100%;
                left: 50%;
                transform: translateX(-50%);
                margin-top: 8px;
                background: #1e293b;
                color: white;
                font-size: 12px;
                font-weight: 500;
                padding: 6px 12px;
                border-radius: 8px;
                white-space: nowrap;
                opacity: 0;
                visibility: hidden;
                transition: all 0.2s ease;
                pointer-events: none;
                z-index: 999999;
                box-shadow: 0 4px 12px rgba(0,0,0,0.25);
            }
            
            /* Mũi tên phía trên tooltip */
            .tooltip-bubble::before {
                content: '';
                position: absolute;
                bottom: 100%;
                left: 50%;
                transform: translateX(-50%);
                border-width: 6px;
                border-style: solid;
                border-color: transparent transparent #1e293b transparent;
            }
            
            /* Hiển thị tooltip khi hover */
            .nav-link:hover .tooltip-bubble {
                opacity: 1;
                visibility: visible;
                margin-top: 10px;
            }
            
            /* Hiệu ứng hover cho icon */
            .nav-link:hover { 
                transform: translateY(-2px);
            }
            
            .nav-link:hover .nav-icon-wrapper {
                transform: scale(1.05);
                box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                background: #ffffff;
                border-color: #ddd;
            }
            
            .nav-link.active .nav-icon-wrapper {
                background: #3498db;
                border-color: #3498db;
            }
            
            .nav-link.active .nav-icon {
                color: white;
            }
            
            .header-logout-btn {
                background: #e74c3c;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 20px;
                cursor: pointer;
                font-weight: 500;
                font-size: 13px;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: all 0.3s;
                margin-left: 10px;
            }
            
            .header-logout-btn:hover {
                background: #c0392b;
                transform: translateY(-1px);
                box-shadow: 0 2px 8px rgba(231,76,60,0.3);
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
                background: #3498db;
                border-radius: 10px;
            }
        `;
        document.head.appendChild(style);
    }
};

export { checkAuth, logout, isAdmin, isThuNgan, isQuanLy, isCskh, isPhuHuynh, isBaove, isBaoDuong, getRole, getUsername };

window.handleLogout = logout;
window.checkAuth = checkAuth;
window.renderLayout = renderLayout;