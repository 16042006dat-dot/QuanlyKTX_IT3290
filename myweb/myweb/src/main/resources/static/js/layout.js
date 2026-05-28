import { checkAuth, logout, getRole, isAdmin, getUsername } from "./common/auth.js";

export const renderLayout = (title) => {
    const role = getRole();
    const isUserAdmin = isAdmin();
    const username = getUsername();

    // ⭐ XÂY DỰNG MENU THEO QUYỀN
    let menuItems = `
        <a href="/index.html" class="nav-link">🏠 Trang chủ</a>
    `;
    
    if (isUserAdmin) {
        // MENU DÀNH CHO ADMIN
        menuItems += `
            <a href="/admin_pages/student/student.html" class="nav-link">🎓 Sinh viên</a>
            <a href="/admin_pages/room/room.html" class="nav-link">🏠 Quản lý phòng</a>
            <a href="/admin_pages/hopdong/hopdong.html" class="nav-link">📜 Hợp đồng</a>
            <a href="/admin_pages/hoadon/hoadon.html" class="nav-link">🧾 Hóa đơn</a>
            <a href="/admin_pages/phieuthu/phieuthu.html" class="nav-link">💰 Phiếu thu</a>
            <a href="/admin_pages/nhanvien/nhanvien.html" class="nav-link">👥 Nhân viên</a>
            <a href="/admin_pages/toanha/toanha.html" class="nav-link">🏢 Tòa nhà</a>
            <a href="/admin_pages/thietbi/thietbi.html" class="nav-link">🔌 Thiết bị</a>
            <a href="/admin_pages/phuhuynh/phuhuynh.html" class="nav-link">👪 Phụ huynh</a>
        `;
    } else {
        // MENU DÀNH CHO USER (SINH VIÊN)
        menuItems += `
            <a href="/student_pages/student/student_user.html" class="nav-link">👤 Thông tin của tôi</a>
            <a href="/admin_pages/phieuthu/phieuthu.html" class="nav-link">💰 Phiếu thu của tôi</a>
        `;
    }

    const layoutHTML = `
        <div class="app-container" style="display: flex; min-height: 100vh; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
            <div class="sidebar" style="width: 260px; background: #2c3e50; color: white; padding: 20px; flex-shrink: 0; box-shadow: 2px 0 5px rgba(0,0,0,0.1);">
                <h2 style="text-align:center; color: #3498db; margin-bottom: 5px;">KTX MANAGER</h2>
                <p style="font-size: 0.85em; text-align:center; color: #bdc3c7; margin-bottom: 20px;">
                    Quyền: <span style="color: #f1c40f">${role}</span>
                </p>
                <hr style="border: 0; border-top: 1px solid #3e4f5f; margin-bottom: 20px;">
                
                <nav style="display: flex; flex-direction: column; gap: 8px;">
                    ${menuItems}
                    <button onclick="window.handleLogout()" style="margin-top: 40px; background: #e74c3c; color: white; border: none; padding: 12px; cursor: pointer; border-radius: 6px; font-weight: bold; transition: 0.3s;">
                        🚪 Đăng xuất
                    </button>
                </nav>
            </div>

            <div class="main-content" style="flex: 1; background: #f0f2f5; display: flex; flex-direction: column;">
                <header style="padding: 15px 40px; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.06); display: flex; justify-content: space-between; align-items: center; z-index: 10;">
                    <h3 style="margin:0; color: #34495e;">${title}</h3>
                    <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
                        <span style="color: #7f8c8d;">Xin chào,</span>
                        <b style="color: #2980b9; background: #e1f0fa; padding: 5px 12px; border-radius: 20px;">${username}</b>
                    </div>
                </header>
                <div id="app-content" style="padding: 30px; flex: 1; overflow-y: auto;"></div>
            </div>
        </div>
    `;

    document.body.innerHTML = layoutHTML;

    if (!document.getElementById('layout-styles')) {
        const style = document.createElement('style');
        style.id = 'layout-styles';
        style.innerHTML = `
            .nav-link { color: #ecf0f1; text-decoration: none; padding: 12px 15px; border-radius: 6px; transition: all 0.3s; display: block; }
            .nav-link:hover { background: #34495e; color: #3498db; transform: translateX(5px); }
            .nav-link.active { background: #3498db; color: white; }
            button:hover { filter: brightness(1.1); }
        `;
        document.head.appendChild(style);
    }
};

export { checkAuth, logout, isAdmin, getRole, getUsername };

window.handleLogout = logout;
window.checkAuth = checkAuth;
window.renderLayout = renderLayout;