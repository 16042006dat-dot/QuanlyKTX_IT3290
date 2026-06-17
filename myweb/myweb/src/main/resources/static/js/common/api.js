import { showError } from "./ui.js";

const API_BASE = "http://localhost:8080";

export const api = {
    getToken: () => localStorage.getItem("token"),
    
    setToken: (token, role) => {
        localStorage.setItem("token", token);
        localStorage.setItem("role", role);
    },

    logout: () => {
        localStorage.clear();
        window.location.href = "/login.html";
    },

    async fetch(url, options = {}) {
        const token = this.getToken();
        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        try {
            const res = await fetch(API_BASE + url, { ...options, headers });

            // 401: hết phiên / token không hợp lệ -> bắt đăng nhập lại
            if (res.status === 401) {
                showError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
                this.logout();
                return;
            }
            // 403 (không đủ quyền) rơi xuống nhánh dưới để hiện đúng thông báo
            // tiếng Việt backend gửi về (vd "Bạn không có quyền..."), KHÔNG đăng xuất.

            if (!res.ok) {
                // Backend trả lỗi dạng JSON { status, message, errors? }.
                // Bóc đúng trường message để form hiển thị câu thông báo, không lộ JSON thô.
                const raw = await res.text();
                let errorMsg = raw || "Lỗi kết nối server";
                try {
                    const data = JSON.parse(raw);
                    if (data && (data.message || data.error)) {
                        errorMsg = data.message || data.error;
                        // Gộp thêm lỗi validation theo từng field (nếu có)
                        if (data.errors && typeof data.errors === "object") {
                            const details = Object.values(data.errors).filter(Boolean).join(", ");
                            if (details) errorMsg += ": " + details;
                        }
                    }
                } catch (_) {
                    // body không phải JSON -> giữ nguyên text thô
                }
                throw new Error(errorMsg);
            }

            const contentType = res.headers.get("content-type");
            return contentType && contentType.includes("application/json") ? res.json() : res.text();
        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    },

    /**
     * Fetch with query parameters
     * api.getWithParams("/students", { page: 0, size: 10, searchName: "Nguyen" })
     */
    async fetchWithParams(url, params = {}, options = {}) {
        const queryString = new URLSearchParams(
            Object.entries(params).reduce((acc, [key, value]) => {
                if (value !== null && value !== undefined && value !== "") {
                    acc[key] = value;
                }
                return acc;
            }, {})
        ).toString();
        
        const fullUrl = queryString ? `${url}?${queryString}` : url;
        return this.fetch(fullUrl, options);
    },

    get: (url) => api.fetch(url, { method: "GET" }),
    getWithParams: (url, params) => api.fetchWithParams(url, params, { method: "GET" }),
    post: (url, data) => api.fetch(url, { method: "POST", body: JSON.stringify(data) }),
    put: (url, data) => api.fetch(url, { method: "PUT", body: JSON.stringify(data) }),
    patch: (url, data) => api.fetch(url, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (url) => api.fetch(url, { method: "DELETE" })
};