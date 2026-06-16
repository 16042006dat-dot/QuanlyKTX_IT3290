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

            if (res.status === 401 || res.status === 403) {
                alert("Phiên đăng nhập hết hạn hoặc bạn không có quyền! Vui lòng đăng nhập lại.");
                this.logout();
                return;
            }

            if (!res.ok) {
                const errorMsg = await res.text();
                throw new Error(errorMsg || "Lỗi kết nối server");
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