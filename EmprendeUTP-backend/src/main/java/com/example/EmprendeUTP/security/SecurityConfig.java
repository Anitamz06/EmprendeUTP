package com.example.EmprendeUTP.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;


@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    @Order(1)
    SecurityFilterChain api(HttpSecurity http, JwtAuthenticationConverter converter) throws Exception {
        http.securityMatcher("/api/**")
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/api/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/registro").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/productos/catalogo", "/api/reservas/populares").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated()

                        // Rutas de comprador
                        .requestMatchers(HttpMethod.GET, "/api/reservas/comprador/**").hasRole("COMPRADOR")
                        .requestMatchers(HttpMethod.POST, "/api/reservas").hasRole("COMPRADOR")
                        .requestMatchers(HttpMethod.GET, "/api/solicitudes/usuario/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/solicitudes").hasRole("COMPRADOR")

                        // Rutas de emprendedor
                        .requestMatchers(HttpMethod.GET, "/api/emprendimientos/usuario/**").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.POST, "/api/emprendimientos").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.PUT, "/api/emprendimientos/**").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.GET, "/api/productos/emprendimiento/**").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.POST, "/api/productos").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/productos/**").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.GET, "/api/reservas/emprendimiento/**").hasRole("EMPRENDEDOR")
                        .requestMatchers(HttpMethod.PUT, "/api/reservas/*/estado").hasRole("EMPRENDEDOR")

                        // Compartidas entre emprendedor y admin (editar producto u ocultar/mostrar)
                        .requestMatchers(HttpMethod.PUT, "/api/productos/**").hasAnyRole("EMPRENDEDOR", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/productos/*").permitAll()

                        // Rutas de administrador
                        .requestMatchers(HttpMethod.GET, "/api/productos").hasRole("ADMIN")
                        .requestMatchers("/api/usuarios/**").hasRole("ADMIN")
                        .requestMatchers("/api/solicitudes/**").hasRole("ADMIN")
                        .requestMatchers("/api/emprendimientos/**").hasRole("ADMIN")
                        .requestMatchers("/api/reservas/**").hasRole("ADMIN")

                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(jwt -> jwt.jwtAuthenticationConverter(converter)));
        return http.build();
    }
}
