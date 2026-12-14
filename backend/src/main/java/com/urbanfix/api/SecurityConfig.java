package com.urbanfix.api;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Configuration
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session
                .sessionCreationPolicy(
                    org.springframework.security.config.http.SessionCreationPolicy.IF_REQUIRED
                )
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/auth/**", "/api/v1/ping",
                    "/actuator/health/**", "/api/v1/categories",
                    "/api/v1/departments", "/api/v1/wards",
                    "/api/v1/sla-rules").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/complaints/queue",
                    "/api/v1/complaints/ward-queue",
                    "/api/v1/analytics/**", "/api/v1/sla/**")
                    .hasAnyRole("ADMIN", "WARD_OFFICER")
                .requestMatchers(HttpMethod.PATCH, "/api/v1/complaints/*/status")
                    .hasAnyRole("ADMIN", "WARD_OFFICER")
                .requestMatchers("/api/v1/complaints/**").authenticated()
                .requestMatchers("/api/v1/analytics/**", "/api/v1/sla/**")
                    .hasAnyRole("ADMIN", "WARD_OFFICER")
                .anyRequest().permitAll()
            )
            .addFilterBefore(new SessionUserFilter(), AnonymousAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
            "http://localhost:3000",
            "http://127.0.0.1:3000"
        ));
        config.setAllowedMethods(List.of(
            "GET", "POST", "PATCH", "DELETE", "OPTIONS"
        ));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    static class SessionUserFilter extends OncePerRequestFilter {
        @Override
        protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain
        ) throws ServletException, IOException {
            var session = request.getSession(false);
            Object userId = session == null ? null : session.getAttribute("URBANFIX_USER_ID");
            Object role = session == null ? null : session.getAttribute("URBANFIX_USER_ROLE");

            if (userId != null && role != null) {
                var auth = new UsernamePasswordAuthenticationToken(
                    userId.toString(), null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + role))
                );
                org.springframework.security.core.context.SecurityContextHolder
                    .getContext().setAuthentication(auth);
            }

            chain.doFilter(request, response);
        }
    }
}
