import re

with open('myweb/myweb/src/main/resources/static/js/layout.js', 'r', encoding='utf-8') as f:
    content = f.read()

start_marker = '<header style=\"position: relative; z-index: 9999; p'
end_marker = 'id=\"app-content\"'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    correct_header = '''<header style=\"position: relative; z-index: 9999; padding: 15px 40px; background: #b80f14; box-shadow: 0 2px 8px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center; border-bottom: none;\">
                    <div style=\"display: flex; align-items: center; gap: 16px;\">
                        <h3 style=\"margin:0; color: white;\">${title}</h3>
                        <button onclick=\"window.toggleDarkMode()\" id=\"theme-toggle-btn\" class=\"theme-toggle-btn\" type=\"button\">🌙 Light Mode</button>
                    </div>
                    <div style=\"display: flex; align-items: center; gap: 20px;\">
                        <!-- Notification Bell -->
                        <div class=\"notification-wrapper\" style=\"position: relative;\">
                            <button id=\"bell-btn\" style=\"background: transparent; border: none; font-size: 24px; cursor: pointer; color: #FFD700; padding: 0;\">
                                🔔
                            </button>
                            <div id=\"notification-panel\" class=\"notification-panel\" style=\"display: none; position: absolute; top: 40px; right: 0; width: 420px; background: white; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.25); z-index: 2000; overflow: hidden;\">
                                <div style=\"padding: 16px; border-bottom: 1px solid #eee; display: flex; align-items: center; justify-content: space-between;\">
                                    <div style=\"display: flex; align-items: center; gap: 12px;\">
                                        <button id=\"close-notif-btn\" style=\"background:none; border:none; font-size:18px; cursor:pointer; color: #555;\">✕</button>
                                        <h4 style=\"margin: 0; color: #111; font-size: 18px; font-weight: 700;\">Thông báo</h4>
                                    </div>
                                    ${isAdmin() ? '<button id=\"add-notif-btn\" style=\"background:none;border:none;cursor:pointer;font-size:22px;color:#b80f14;\" title=\"Quản lý thông báo\">⚙️</button>' : ''}
                                </div>
                                <div style=\"padding: 12px 16px; border-bottom: 1px solid #eee; background: white;\">
                                    <span style=\"color: #b80f14; font-weight: 600; font-size: 15px; border-bottom: 2px solid #b80f14; padding-bottom: 12px; cursor: pointer;\">
                                        Mới <span id=\"notif-count-badge\" style=\"background: #b80f14; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px; margin-left: 6px;\">0</span>
                                    </span>
                                </div>
                                <div id=\"notification-list\" style=\"max-height: 480px; overflow-y: auto; padding: 0;\">
                                    <div style=\"padding: 30px; text-align: center; color: #aaa;\">Đang tải...</div>
                                </div>
                            </div>
                        </div>
                        <div class=\"user-info\" style=\"display: flex; align-items: center; gap: 15px;\">
                            <span style=\"color: #fce4e4;\">Xin chào,</span>
                            <b id=\"header-user-name\" style=\"color: #b80f14; background: white; padding: 5px 12px; border-radius: 20px;\">${fullName}</b>
                            <button onclick=\"window.handleLogout()\" class=\"header-logout-btn\">
                                <span class=\"logout-icon\">↪️</span>
                                <span>Đăng xuất</span>
                            </button>
                        </div>
                    </div>
                </header>
                <div '''

    new_content = content[:start_idx] + correct_header + content[end_idx:]
    with open('myweb/myweb/src/main/resources/static/js/layout.js', 'w', encoding='utf-8') as f:
        f.write(new_content)
    print('Fixed layout.js')
else:
    print('Failed to find markers')
