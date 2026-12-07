package com.urbanfix.api;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/ping", "/actuator/health/**").permitAll()
                .requestMatchers(HttpMethod.GET,
                    "/api/v1/categories",
                    "/api/v1/departments",
                    "/api/v1/wards",
                    "/api/v1/sla-rules"
                ).permitAll()
                .anyRequest().authenticated());
        return http.build();
    }
}
