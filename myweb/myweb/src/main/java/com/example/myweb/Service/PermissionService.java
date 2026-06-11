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

    /** Ném AppException nếu user hiện tại không có quyền @permName */
    public void require(String permName) {
        String userId = currentUserId();
        if (userId == null) throw new AppException("Chưa xác thực");
        try {
            Integer ok = jdbc.queryForObject(
                    "SELECT dbo.fn_HasPermission(?, ?)", Integer.class, userId, permName);
            if (ok == null || ok == 0)
                throw new AppException("Bạn không có quyền thực hiện thao tác này");
        } catch (AppException e) {
            throw e;
        } catch (DataAccessException e) {
            // fn_HasPermission chưa có hoặc lỗi DB → từ chối để an toàn
            throw new AppException("Không thể kiểm tra quyền. Vui lòng liên hệ quản trị.");
        }
    }

    /** Trả về true nếu có quyền, false nếu không (không ném exception — dùng cho kiểm tra đọc) */
    public boolean has(String permName) {
        String userId = currentUserId();
        if (userId == null) return false;
        try {
            Integer ok = jdbc.queryForObject(
                    "SELECT dbo.fn_HasPermission(?, ?)", Integer.class, userId, permName);
            return ok != null && ok == 1;
        } catch (DataAccessException e) {
            return false;
        }
    }
}
