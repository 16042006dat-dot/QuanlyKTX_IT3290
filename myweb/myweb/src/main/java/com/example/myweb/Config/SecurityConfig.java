package com.example.myweb.Config;

import com.example.myweb.Security.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // ✅ Đã sửa: dùng requestMatchers với String pattern (phải có dấu /)
                .requestMatchers("/OPTIONS", "/**").permitAll()
                
                // Cho phép login, signup và các trang tĩnh
                .requestMatchers("/auth/login", "/auth/signup").permitAll()
                .requestMatchers("/login.html", "/index.html", "/signup.html", "/").permitAll()
                .requestMatchers("/js/**", "/css/**", "/img/**", "/admin_pages/**", "/favicon.ico").permitAll()
                
                // Phân quyền API - đã sửa "/**" để match tất cả các method
                .requestMatchers("/students/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/rooms/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/hop-dong/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/hoa-don/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/phieu-thu/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/nhan-vien/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/toa-nha/**").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/phu-huynh/**").hasAnyRole("ADMIN", "USER")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public UrlBasedCorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.asList("http://localhost:5500", "http://127.0.0.1:5500", "http://localhost:8080"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}