package com.e_commerce_website.e_commerce_website.Security;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;

/**
 * SecurityConfig
 * Spring Security configuration for the application.
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {}) // Use global CORS configuration
            .securityContext(securityContext -> securityContext
                .securityContextRepository(securityContextRepository())
            )
            .sessionManagement(session -> {
                session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED);
            })
            .authorizeHttpRequests(auth -> auth
                // Public GET endpoints - no authentication required
                .requestMatchers("GET", "/api/products/**").permitAll()
                .requestMatchers("GET", "/api/categories/**").permitAll()
                .requestMatchers("GET", "/api/brands/**").permitAll()
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("GET", "/api/reviews/**").permitAll()
                .requestMatchers("POST", "/api/reviews/**").permitAll()
                .requestMatchers("/api/recommendations/**").permitAll() // Public recommendations
                .requestMatchers("POST", "/api/orders/*/stripe/**").authenticated() // Stripe payment endpoints
                
                // Admin only - Product/Category/Brand creation/update/delete
                .requestMatchers("POST", "/api/products").hasRole("ADMIN")
                .requestMatchers("PUT", "/api/products/**").hasRole("ADMIN")
                .requestMatchers("DELETE", "/api/products/**").hasRole("ADMIN")
                .requestMatchers("POST", "/api/categories").hasRole("ADMIN")
                .requestMatchers("PUT", "/api/categories/**").hasRole("ADMIN")
                .requestMatchers("DELETE", "/api/categories/**").hasRole("ADMIN")
                .requestMatchers("POST", "/api/brands").hasRole("ADMIN")
                .requestMatchers("PUT", "/api/brands/**").hasRole("ADMIN")
                .requestMatchers("DELETE", "/api/brands/**").hasRole("ADMIN")
                
                // Protected endpoints - authentication required
                .requestMatchers("/api/carts/**").authenticated()
                .requestMatchers("/api/wishlists/**").authenticated()
                .requestMatchers("/api/users/**").authenticated()
                .requestMatchers("/api/orders/**").authenticated()
                .requestMatchers("/api/addresses/**").authenticated()
                
                // Admin only endpoints
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                
                // All other requests require authentication
                .anyRequest().authenticated()
            )
            .httpBasic(httpBasic -> httpBasic.disable()) // Disable HTTP Basic Auth - causes browser popup
            .formLogin(form -> form.disable()) // Disable form login, use custom login endpoint
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"error\":\"Authentication required\"}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"error\":\"Access denied\"}");
                })
            )
            .userDetailsService(userDetailsService);

        return http.build();
    }
}

