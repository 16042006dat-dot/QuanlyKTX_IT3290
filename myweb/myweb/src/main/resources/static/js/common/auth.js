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

// Trả về role thật, bỏ tiền tố ROLE_ (vd: ADMIN, USER, QUANLY, THUNGAN, BAOVE, VESINH, BAODUONG)
export const getRole = () => {
    const raw = localStorage.getItem("role") || "";
    return raw.replace(/^ROLE_/, "").toUpperCase();
};

export const isAdmin = () => getRole() === "ADMIN";
export const isUser = () => getRole() === "USER";
export const isQuanLy = () => getRole() === "QUANLY";
export const isThuNgan = () => getRole() === "THUNGAN";
export const isBaove = () => getRole() === "BAOVE";
export const isBaoDuong = () => getRole() === "BAODUONG";
export const isCskh = () => getRole() === "CSKH";

// 3 vai trò nhân viên xử lý phản hồi
const FEEDBACK_ROLES = ["BAOVE", "VESINH", "BAODUONG"];
export const isFeedbackStaff = () => FEEDBACK_ROLES.includes(getRole());

// Tên hiển thị cho từng vai trò
const ROLE_LABELS = {
    ADMIN: "ADMIN",
    USER: "Sinh viên",
    QUANLY: "Quản lý tòa",
    THUNGAN: "Thu ngân",
    BAOVE: "Bảo vệ",
    VESINH: "Vệ sinh",
    BAODUONG: "Bảo dưỡng",
    CSKH: "Chăm sóc KH"
};
export const getRoleLabel = () => ROLE_LABELS[getRole()] || getRole() || "Người dùng";

export const getUsername = () => {
    return localStorage.getItem("username") || "Người dùng";
};

export const getFullName = () => {
    return localStorage.getItem("fullName") || getUsername();
};
