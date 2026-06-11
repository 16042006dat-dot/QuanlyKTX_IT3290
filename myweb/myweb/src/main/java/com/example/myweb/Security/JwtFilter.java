package com.example.myweb.Security;

import com.example.myweb.Entity.Account;
import com.example.myweb.Repository.AccountRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final AccountRepository accountRepo;

    public JwtFilter(JwtUtil jwtUtil, @Lazy AccountRepository accountRepo) {
        this.jwtUtil = jwtUtil;
        this.accountRepo = accountRepo;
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
                    Account account = accountRepo.findById(username).orElse(null);
                    if (account != null && !account.isDeleted() && account.getTokenVersion() == tokenVersion) {
                        String role = "ROLE_" + account.getRole().toUpperCase();
                        UserDetails userDetails = new User(username, "", Collections.singletonList(new SimpleGrantedAuthority(role)));
                        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    }
                }
            } catch (Exception e) {
                // Token không hợp lệ -> không set authentication
            }
        }
        chain.doFilter(request, response);
    }
}