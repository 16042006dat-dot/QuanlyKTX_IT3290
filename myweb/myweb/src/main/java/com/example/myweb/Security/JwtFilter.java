package com.example.myweb.Security;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.Role;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.RoleRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.LinkedHashSet;
import java.util.Set;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final AccountRepository accountRepo;
    private final RoleRepository roleRepo;

    public JwtFilter(JwtUtil jwtUtil, @Lazy AccountRepository accountRepo, @Lazy RoleRepository roleRepo) {
        this.jwtUtil = jwtUtil;
        this.accountRepo = accountRepo;
        this.roleRepo = roleRepo;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                String username = jwtUtil.extractUsername(token);
                int tokenVersion = jwtUtil.extractTokenVersion(token);

                if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    Account account = accountRepo.findWithRolesByUsername(username).orElse(null);
                    if (account != null && !account.isDeleted() && account.getTokenVersion() == tokenVersion) {
                        Set<GrantedAuthority> authorities = buildAuthorities(account);
                        UserDetails userDetails = new User(username, "", authorities);
                        UsernamePasswordAuthenticationToken auth =
                                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    }
                }
            } catch (Exception e) {
                // Token không hợp lệ -> không set authentication
            }
        }
        chain.doFilter(request, response);
    }

    /**
     * Phẳng hóa quyền của tài khoản thành GrantedAuthority:
     * - Mỗi Permission.name -> authority dùng cho @PreAuthorize("hasAuthority('...')").
     * - Mỗi Role.name -> "ROLE_<name>" để tương thích các check ROLE_ADMIN/ROLE_QUANLY sẵn có.
     * - Fallback: nếu tài khoản chưa được gán Role entity (dữ liệu cũ), vẫn dùng cột role (String).
     */
    private Set<GrantedAuthority> buildAuthorities(Account account) {
        Set<GrantedAuthority> authorities = new LinkedHashSet<>();

        Set<Role> roles = account.getRoles();
        if (roles != null && !roles.isEmpty()) {
            for (Role role : roles) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + role.getName().toUpperCase()));
                if (role.getPermissions() != null) {
                    role.getPermissions().forEach(p ->
                            authorities.add(new SimpleGrantedAuthority(p.getName())));
                }
            }
        }

        // Fallback khi account_roles chưa được seed (vd tài khoản tạo lúc runtime):
        // suy ra quyền từ cột role (String) qua entity Role tương ứng.
        if (authorities.isEmpty() && account.getRole() != null) {
            String roleName = account.getRole().trim().toUpperCase();
            authorities.add(new SimpleGrantedAuthority("ROLE_" + roleName));
            roleRepo.findWithPermissionsByName(roleName).ifPresent(role ->
                    role.getPermissions().forEach(p ->
                            authorities.add(new SimpleGrantedAuthority(p.getName()))));
        }

        return authorities;
    }
}
