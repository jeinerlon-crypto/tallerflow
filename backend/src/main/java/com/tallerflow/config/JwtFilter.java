package com.tallerflow.config;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Lee el header "Authorization: Bearer <token>" de cada petición.
 * Si el token es válido, marca al usuario como autenticado con su rol (ROLE_ADMIN, ROLE_CORTE...).
 * Si no hay token o está vencido, deja pasar la petición SIN usuario:
 * así las rutas públicas (tienda, login) siguen funcionando, y las privadas
 * responden 401 desde SecurityConfig.
 *
 * Ojo: NO lleva @Component a propósito. Se crea en SecurityConfig para que
 * Spring Boot no lo registre dos veces como filtro.
 */
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            Claims datos = jwtUtil.validar(header.substring(7));
            if (datos != null) {
                String rol = JwtUtil.normalizarRol(datos.get("rol", String.class));
                var autenticacion = new UsernamePasswordAuthenticationToken(
                        datos.getSubject(),
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + rol)));
                SecurityContextHolder.getContext().setAuthentication(autenticacion);
            }
        }

        chain.doFilter(request, response);
    }
}
