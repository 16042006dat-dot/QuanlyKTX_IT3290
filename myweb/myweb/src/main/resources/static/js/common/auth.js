import { api } from "./api.js";

export const checkAuth = () => {
    const token = api.getToken();
    if (!token) {
        window.location.replace("/login.html");
        return false;
    }
    return true;
};

export const logout = () => {
    api.logout();
};

export const getRole = () => {
    const role = localStorage.getItem("role");
    return role === "ROLE_ADMIN" || role === "ADMIN" ? "ADMIN" : "USER";
};

export const isAdmin = () => {
    const role = localStorage.getItem("role");
    return role === "ROLE_ADMIN" || role === "ADMIN";
};

export const getUsername = () => {
    return localStorage.getItem("username") || "Người dùng";
};