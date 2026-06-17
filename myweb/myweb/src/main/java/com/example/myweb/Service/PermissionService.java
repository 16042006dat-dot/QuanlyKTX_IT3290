package com.example.myweb.Service;

import com.example.myweb.Exception.AppException;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class PermissionService {

    private final JdbcTemplate jdbc;

    public PermissionService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : null;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    /** Ném AppException nếu user hiện tại không có quyền permName */
    public void require(String permName) {
        if (isAdmin()) return;
        
        String userId = currentUserId();
        if (userId == null) throw new AppException("Chưa xác thực");
        try {
            Integer count = jdbc.queryForObject(
                "SELECT COUNT(1) FROM dbo.role_permission rp " +
                "JOIN dbo.account a ON a.role = rp.role_code " +
                "WHERE a.username = ? AND rp.perm_code = ? AND a.deleted = 0",
                Integer.class, userId, permName);
            if (count == null || count == 0)
                throw new AppException("Bạn không có quyền thực hiện thao tác này");
        } catch (AppException e) {
            throw e;
        } catch (DataAccessException e) {
            throw new AppException("Lỗi kiểm tra quyền: " + e.getMostSpecificCause().getMessage());
        }
    }

    /** Trả về true nếu có quyền, false nếu không */
    public boolean has(String permName) {
        if (isAdmin()) return true;
        
        String userId = currentUserId();
        if (userId == null) return false;
        try {
            Integer count = jdbc.queryForObject(
                "SELECT COUNT(1) FROM dbo.role_permission rp " +
                "JOIN dbo.account a ON a.role = rp.role_code " +
                "WHERE a.username = ? AND rp.perm_code = ? AND a.deleted = 0",
                Integer.class, userId, permName);
            return count != null && count > 0;
        } catch (DataAccessException e) {
            return false;
        }
    }
}
