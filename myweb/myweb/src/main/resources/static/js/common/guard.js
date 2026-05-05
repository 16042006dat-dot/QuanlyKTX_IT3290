import { api } from "./api.js";
import { isAdmin } from "./auth.js";

export const requireAuth = () => {
    const token = api.getToken();
    if (!token) {
        window.location.replace("/login.html");
        return false;
    }
    return true;
};

export const requireAdmin = () => {
    const token = api.getToken();
    if (!token) {
        window.location.replace("/login.html");
        return false;
    }
    if (!isAdmin()) {
        alert("Bạn không có quyền truy cập trang này!");
        window.location.replace("/index.html");
        return false;
    }
    return true;
};

export const getCurrentUser = () => {
    return {
        username: localStorage.getItem("username"),
        role: localStorage.getItem("role"),
        isAdmin: isAdmin()
    };
};