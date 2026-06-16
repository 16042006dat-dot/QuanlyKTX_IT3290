package com.example.myweb.Config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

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
        // Bảng cũ (tạo bởi sql_part2.sql) có KHÓA NGOẠI tới permission/role -> insert
        // perm_code chưa có trong bảng permission sẽ vi phạm FK và crash app.
        // Vì PermissionService chỉ cần role_permission, ta tạo lại bảng KHÔNG có FK.
        jdbc.execute("IF OBJECT_ID('dbo.role_permission','U') IS NOT NULL DROP TABLE dbo.role_permission");
        jdbc.execute(
            "CREATE TABLE dbo.role_permission (" +
            "  role_code NVARCHAR(50) NOT NULL," +
            "  perm_code NVARCHAR(100) NOT NULL," +
            "  CONSTRAINT PK_role_permission PRIMARY KEY (role_code, perm_code)" +
            ")"
        );
    }

    private void seedPermissions() {
        // Xóa dữ liệu cũ rồi nạp lại toàn bộ.
        // Bảng role_permission KHÔNG có khóa ngoại tới permission/role, và PermissionService
        // chỉ truy vấn role_permission (join account.role) -> insert thẳng, không cần validate
        // theo bảng permission/role (tránh việc thiếu perm_code làm rớt quyền như CONTRACT_REQUEST).
        jdbc.execute("DELETE FROM dbo.role_permission");

        // Nguồn dữ liệu dùng chung với RbacEntityInitializer (RbacSeedData)
        List<Object[]> rows = RbacSeedData.asRolePermissionRows();
        jdbc.batchUpdate(
            "INSERT INTO dbo.role_permission(role_code, perm_code) VALUES (?,?)", rows);

        log.info("✅ RBAC: đã nạp {} cặp role_permission.", rows.size());
    }
}