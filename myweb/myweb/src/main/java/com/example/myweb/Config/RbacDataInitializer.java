package com.example.myweb.Config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Tạo bảng RBAC (role_permission) và nạp dữ liệu quyền tự động khi khởi động.
 * Chạy sau AdminInitializer (@Order(2)).
 * Tương thích với ddl-auto=create: bảng bị Hibernate xóa → initializer tạo lại.
 */
@Component
@Order(2)
public class RbacDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(RbacDataInitializer.class);
    private final JdbcTemplate jdbc;

    public RbacDataInitializer(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(String... args) {
        createRolePermissionTable();
        seedPermissions();
        log.info("✅ RBAC: bảng role_permission đã sẵn sàng.");
    }

    private void createRolePermissionTable() {
        jdbc.execute(
            "IF OBJECT_ID('dbo.role_permission','U') IS NULL " +
            "CREATE TABLE dbo.role_permission (" +
            "  role_code NVARCHAR(50) NOT NULL," +
            "  perm_code NVARCHAR(100) NOT NULL," +
            "  CONSTRAINT PK_role_permission PRIMARY KEY (role_code, perm_code)" +
            ")"
        );
    }

    private void seedPermissions() {
        // Xóa dữ liệu cũ
        jdbc.execute("DELETE FROM dbo.role_permission");

        // Danh sách tất cả role_permission cần thêm
        List<Object[]> allRows = getAllRolePermissions();
        
        // Danh sách chỉ chứa những cặp hợp lệ
        List<Object[]> validRows = new ArrayList<>();
        
        log.info("🔍 Bắt đầu kiểm tra role và permission trong database...");
        
        // Kiểm tra từng cặp role_code và perm_code
        for (Object[] row : allRows) {
            String roleCode = (String) row[0];
            String permCode = (String) row[1];
            
            // Kiểm tra role có tồn tại không
            Integer roleCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM dbo.role WHERE role_code = ?", 
                Integer.class, 
                roleCode
            );
            
            // Kiểm tra permission có tồn tại không
            Integer permCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM dbo.permission WHERE perm_code = ?", 
                Integer.class, 
                permCode
            );
            
            if (roleCount != null && roleCount > 0 && permCount != null && permCount > 0) {
                validRows.add(row);
                log.debug("✅ Hợp lệ: role={}, perm={}", roleCode, permCode);
            } else {
                log.warn("⚠️ Bỏ qua: role={}, perm={} (role tồn tại: {}, perm tồn tại: {})", 
                         roleCode, permCode, roleCount, permCount);
            }
        }
        
        // Insert những cặp hợp lệ
        if (!validRows.isEmpty()) {
            String insertSql = "INSERT INTO dbo.role_permission(role_code, perm_code) VALUES (?,?)";
            jdbc.batchUpdate(insertSql, validRows);
            log.info("✅ Đã thêm {} role_permission vào database", validRows.size());
        } else {
            log.warn("⚠️ Không có role_permission hợp lệ nào được thêm!");
        }
        
        // Hiển thị tổng kết
        Integer totalCount = jdbc.queryForObject(
            "SELECT COUNT(*) FROM dbo.role_permission", 
            Integer.class
        );
        log.info("📊 Tổng số role_permission hiện có trong database: {}", totalCount);
    }

    private List<Object[]> getAllRolePermissions() {
        return Arrays.asList(
            // ADMIN: toàn quyền
            row("ADMIN", "BUILDING_MANAGE"),
            row("ADMIN", "STAFF_MANAGE"),
            row("ADMIN", "STUDENT_CREATE"),
            row("ADMIN", "STUDENT_DELETE"),
            row("ADMIN", "ACCOUNT_MANAGE"),
            row("ADMIN", "ROOM_CREATE"),
            row("ADMIN", "ROOM_UPDATE"),
            row("ADMIN", "ROOM_DELETE"),
            row("ADMIN", "CONTRACT_CREATE"),
            row("ADMIN", "CONTRACT_UPDATE"),
            row("ADMIN", "CONTRACT_DELETE"),
            row("ADMIN", "CONTRACT_REQUEST"),
            row("ADMIN", "CONTRACT_APPROVE"),
            row("ADMIN", "CONTRACT_CANCEL"),
            row("ADMIN", "INVOICE_CREATE"),
            row("ADMIN", "INVOICE_UPDATE"),
            row("ADMIN", "INVOICE_DELETE"),
            row("ADMIN", "RECEIPT_CREATE"),
            row("ADMIN", "RECEIPT_DELETE"),
            row("ADMIN", "RECEIPT_PAY"),
            row("ADMIN", "RECEIPT_CONFIRM"),
            row("ADMIN", "PARENT_MANAGE"),
            row("ADMIN", "FEEDBACK_MANAGE"),
            row("ADMIN", "FEEDBACK_ASSIGN"),
            row("ADMIN", "FEEDBACK_STATUS_UPDATE"),
            row("ADMIN", "RAVAO_CREATE"),
            row("ADMIN", "RAVAO_DELETE"),

            // QUANLY: quản lý tòa
            row("QUANLY", "BUILDING_MANAGE"),
            row("QUANLY", "STAFF_MANAGE"),
            row("QUANLY", "ROOM_CREATE"),
            row("QUANLY", "ROOM_UPDATE"),
            row("QUANLY", "ROOM_DELETE"),
            row("QUANLY", "CONTRACT_CREATE"),
            row("QUANLY", "CONTRACT_UPDATE"),
            row("QUANLY", "CONTRACT_DELETE"),
            row("QUANLY", "CONTRACT_APPROVE"),
            row("QUANLY", "CONTRACT_CANCEL"),
            row("QUANLY", "INVOICE_CREATE"),
            row("QUANLY", "INVOICE_UPDATE"),
            row("QUANLY", "RECEIPT_CONFIRM"),
            row("QUANLY", "FEEDBACK_MANAGE"),
            row("QUANLY", "FEEDBACK_ASSIGN"),
            row("QUANLY", "FEEDBACK_STATUS_UPDATE"),

            // THUNGAN: thu tiền
            row("THUNGAN", "INVOICE_CREATE"),
            row("THUNGAN", "INVOICE_UPDATE"),
            row("THUNGAN", "RECEIPT_CREATE"),
            row("THUNGAN", "RECEIPT_CONFIRM"),

            // BAOVE: bảo vệ - ghi nhật ký ra vào + xử lý phản hồi an ninh
            row("BAOVE", "RAVAO_CREATE"),
            row("BAOVE", "FEEDBACK_STATUS_UPDATE"),

            // VESINH, BAODUONG, CSKH: xử lý phản hồi theo loại
            row("VESINH",   "FEEDBACK_STATUS_UPDATE"),
            row("BAODUONG", "FEEDBACK_STATUS_UPDATE"),
            row("CSKH",     "FEEDBACK_STATUS_UPDATE"),
            row("CSKH",     "FEEDBACK_ASSIGN"),

            // USER (sinh viên)
            row("USER", "CONTRACT_REQUEST"),
            row("USER", "RECEIPT_PAY")
        );
    }

    private Object[] row(String role, String perm) {
        return new Object[]{role, perm};
    }
}