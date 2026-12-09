package com.tallerflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtUtil jwtUtil;

    private final List<String> origenesPermitidos;

    public SecurityConfig(JwtUtil jwtUtil,
                          @org.springframework.beans.factory.annotation.Value("${app.cors.allowed-origins}") String origenes) {
        this.jwtUtil = jwtUtil;
        // Orígenes separados por coma, definidos en la variable de entorno CORS_ORIGINS
        this.origenesPermitidos = java.util.Arrays.stream(origenes.split(","))
                .map(String::trim).filter(o -> !o.isEmpty()).toList();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                // Sin sesiones en el servidor: cada petición trae su token
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .formLogin(f -> f.disable())
                .httpBasic(b -> b.disable())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) ->
                                responderJson(res, 401, "Debes iniciar sesión"))
                        .accessDeniedHandler((req, res, ex) ->
                                responderJson(res, 403, "No tienes permiso para esta acción")))
                .authorizeHttpRequests(auth -> auth
                        // --- Frontend compilado dentro del .jar ---
                        .requestMatchers("/", "/index.html", "/static/**", "/assets/**",
                                "/*.js", "/*.css", "/favicon.*", "/icons.*").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // --- Públicos: catálogo de productos y creación de pedidos desde la tienda ---
                        .requestMatchers(HttpMethod.GET, "/api/productos", "/api/productos/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/materiales", "/api/materiales/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/pedidos").permitAll()
                        .requestMatchers("/ws-pedidos/**").permitAll()

                        // --- Públicos: login y recuperación de clave ---
                        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/usuarios/pregunta").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/usuarios/verificar-respuesta",
                                "/api/usuarios/recuperar").permitAll()

                        // --- Documentación Swagger (en producción conviene restringirla) ---
                        .requestMatchers("/doc/**", "/v3/api-docs/**", "/swagger-ui/**").permitAll()

                        // --- Solo ADMIN ---
                        .requestMatchers("/api/usuarios/**").hasRole("ADMIN")
                        .requestMatchers("/api/satelites/**", "/api/envios-satelite/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/operarias/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/operarias/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/operarias/**").hasRole("ADMIN")

                        // --- Todo lo demás de la API: cualquier usuario logueado ---
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(new JwtFilter(jwtUtil), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private static void responderJson(jakarta.servlet.http.HttpServletResponse res, int estado, String mensaje)
            throws java.io.IOException {
        res.setStatus(estado);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"error\":\"" + mensaje + "\"}");
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(origenesPermitidos);

        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
