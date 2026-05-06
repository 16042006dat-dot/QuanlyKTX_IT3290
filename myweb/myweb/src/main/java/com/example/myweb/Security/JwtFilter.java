package com.example.myweb.Security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwt;

    public JwtFilter(JwtUtil jwt) {
        this.jwt = jwt;
    }

    @Override
    @SuppressWarnings("null")
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        
        // Log để debug
        System.out.println("Request URI: " + path);

        // Cho phép tất cả các request bắt đầu bằng /auth/ đi tiếp (không cần token)
        if (path.startsWith("/auth/")) {
            System.out.println("Bypass JWT filter for: " + path);
            filterChain.doFilter(request, response);
            return;
        }

        // Cho phép file tĩnh
        if (path.endsWith(".html") || path.startsWith("/js/") || path.startsWith("/css/") || path.equals("/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");
        System.out.println("Authorization header: " + (header != null ? "Present" : "Missing"));

        if (header != null && header.startsWith("Bearer ")) {
            try {
                String token = header.substring(7);
                String username = jwt.extractUsername(token);
                String role = jwt.extractRole(token);

                if (username != null && role != null) {
                    String finalRole = role.startsWith("ROLE_") ? role : "ROLE_" + role;
                    
                    var auth = new UsernamePasswordAuthenticationToken(
                            username,
                            null,
                            Collections.singletonList(new SimpleGrantedAuthority(finalRole))
                    );
                    
                    SecurityContextHolder.getContext().setAuthentication(auth);
                    System.out.println("Authenticated user: " + username + " with role: " + finalRole);
                }
            } catch (Exception e) {
                System.out.println("Token error: " + e.getMessage());
                SecurityContextHolder.clearContext();
            }
        }
        
        filterChain.doFilter(request, response);
    }
}