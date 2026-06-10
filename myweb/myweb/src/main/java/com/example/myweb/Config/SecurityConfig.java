package com.example.myweb.Config;

import com.example.myweb.Security.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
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
                // Cho phép login, signup và các trang tĩnh
                .requestMatchers("/auth/login", "/auth/signup").permitAll()
                .requestMatchers("/", "/login.html", "/index.html", "/signup.html").permitAll()
                .requestMatchers("/js/**", "/css/**", "/img/**", "/favicon.ico").permitAll()
                .requestMatchers("/admin_pages/**", "/student_pages/**", "/staff_pages/**").permitAll()

                // Phân quyền API theo vai trò
                .requestMatchers("/students/**").hasAnyRole("ADMIN", "USER", "BAOVE", "PHUHUYNH")
                .requestMatchers("/rooms/**").hasAnyRole("ADMIN", "QUANLY")
                .requestMatchers("/toa-nha/**").hasAnyRole("ADMIN", "QUANLY")
                .requestMatchers("/hop-dong/**").hasAnyRole("ADMIN", "QUANLY", "USER", "PHUHUYNH")
                .requestMatchers("/hoa-don/**").hasAnyRole("ADMIN", "THUNGAN", "QUANLY", "PHUHUYNH")
                .requestMatchers("/phieu-thu/**").hasAnyRole("ADMIN", "THUNGAN", "USER", "QUANLY", "PHUHUYNH")
                .requestMatchers("/nhan-vien/**").hasAnyRole("ADMIN", "QUANLY")
                .requestMatchers("/phu-huynh/**").hasAnyRole("ADMIN", "PHUHUYNH")
                .requestMatchers("/thiet-bi/**").hasAnyRole("ADMIN", "USER", "BAODUONG")
                .requestMatchers("/ra-vao/**").hasAnyRole("ADMIN", "BAOVE")
                .requestMatchers("/phan-hoi/**").hasAnyRole("ADMIN", "USER", "BAOVE", "VESINH", "BAODUONG", "QUANLY", "CSKH")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UrlBasedCorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.asList("http://localhost:5500", "http://127.0.0.1:5500", "http://localhost:8080"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}