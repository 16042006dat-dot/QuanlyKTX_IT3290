package com.example.myweb.Config;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Nguồn dữ liệu RBAC dùng chung (role -> tập permission).
 * Dùng cho cả {@link RbacDataInitializer} (bảng thô role_permission cho PermissionService)
 * và {@link RbacEntityInitializer} (entity Role/Permission JPA) để hai nơi không lệch nhau.
 */
public final class RbacSeedData {

    private RbacSeedData() {}

    /** Bản đồ role -> danh sách permission. Thứ tự giữ nguyên cho dễ đọc/log. */
    public static final Map<String, Set<String>> ROLE_PERMISSIONS = buildRolePermissions();

    private static Map<String, Set<String>> buildRolePermissions() {
        Map<String, Set<String>> m = new LinkedHashMap<>();

        // ADMIN: toàn quyền
        m.put("ADMIN", set(
            "BUILDING_MANAGE", "STAFF_MANAGE",
            "STUDENT_CREATE", "STUDENT_DELETE", "ACCOUNT_MANAGE",
            "ROOM_CREATE", "ROOM_UPDATE", "ROOM_DELETE",
            "CONTRACT_CREATE", "CONTRACT_UPDATE", "CONTRACT_DELETE",
            "CONTRACT_REQUEST", "CONTRACT_APPROVE", "CONTRACT_CANCEL",
            "INVOICE_CREATE", "INVOICE_UPDATE", "INVOICE_DELETE",
            "RECEIPT_CREATE", "RECEIPT_DELETE", "RECEIPT_PAY", "RECEIPT_CONFIRM",
            "FEEDBACK_MANAGE", "FEEDBACK_ASSIGN", "FEEDBACK_STATUS_UPDATE",
            "RAVAO_CREATE", "RAVAO_DELETE",
            "REPORT_VIEW"
        ));

        // QUANLY: quản lý tòa
        m.put("QUANLY", set(
            "BUILDING_MANAGE", "STAFF_MANAGE",
            "ROOM_CREATE", "ROOM_UPDATE", "ROOM_DELETE",
            "CONTRACT_CREATE", "CONTRACT_UPDATE", "CONTRACT_DELETE",
            "CONTRACT_APPROVE", "CONTRACT_CANCEL",
            "INVOICE_CREATE", "INVOICE_UPDATE", "RECEIPT_CONFIRM",
            "FEEDBACK_MANAGE", "FEEDBACK_ASSIGN", "FEEDBACK_STATUS_UPDATE",
            "REPORT_VIEW"
        ));

        // THUNGAN: thu tiền
        m.put("THUNGAN", set(
            "INVOICE_CREATE", "INVOICE_UPDATE", "RECEIPT_CREATE", "RECEIPT_CONFIRM",
            "REPORT_VIEW"
        ));

        // BAOVE: ghi nhật ký ra vào + xử lý phản hồi an ninh
        m.put("BAOVE", set("RAVAO_CREATE", "FEEDBACK_STATUS_UPDATE"));

        // VESINH, BAODUONG, CSKH: xử lý phản hồi theo loại
        m.put("VESINH", set("FEEDBACK_STATUS_UPDATE"));
        m.put("BAODUONG", set("FEEDBACK_STATUS_UPDATE"));
        m.put("CSKH", set("FEEDBACK_STATUS_UPDATE", "FEEDBACK_ASSIGN"));

        // USER (sinh viên)
        m.put("USER", set("CONTRACT_REQUEST", "RECEIPT_PAY"));

        return m;
    }

    private static Set<String> set(String... values) {
        return new LinkedHashSet<>(Arrays.asList(values));
    }

    /** Toàn bộ permission distinct (để seed bảng permissions). */
    public static Set<String> allPermissions() {
        Set<String> all = new LinkedHashSet<>();
        ROLE_PERMISSIONS.values().forEach(all::addAll);
        return all;
    }

    /** Phẳng hóa thành các cặp (role, perm) cho bảng thô role_permission. */
    public static List<Object[]> asRolePermissionRows() {
        java.util.List<Object[]> rows = new java.util.ArrayList<>();
        ROLE_PERMISSIONS.forEach((role, perms) ->
            perms.forEach(perm -> rows.add(new Object[]{role, perm})));
        return rows;
    }
}
