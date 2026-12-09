package com.tallerflow.config;

import com.tallerflow.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Crea y valida los tokens JWT del sistema interno.
 * La clave secreta NO va en el código: se lee de la variable de entorno JWT_SECRET
 * (ver application.properties).
 */
@Component
public class JwtUtil {

    private final SecretKey clave;
    private final long duracionMs;

    public JwtUtil(@Value("${jwt.secret}") String secreto,
                   @Value("${jwt.expiracion-horas:12}") long horas) {
        if (secreto == null || secreto.length() < 32) {
            throw new IllegalStateException(
                    "La variable de entorno JWT_SECRET debe tener al menos 32 caracteres");
        }
        this.clave = Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8));
        this.duracionMs = horas * 60L * 60L * 1000L;
    }

    public String generarToken(Usuario usuario) {
        Date ahora = new Date();
        return Jwts.builder()
                .setSubject(usuario.getUsername())
                .claim("rol", normalizarRol(usuario.getRol()))
                .claim("id", usuario.getIdUsuario())
                .setIssuedAt(ahora)
                .setExpiration(new Date(ahora.getTime() + duracionMs))
                .signWith(clave, SignatureAlgorithm.HS256)
                .compact();
    }

    /** Devuelve los datos del token si es válido y no ha vencido; si no, null. */
    public Claims validar(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(clave)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public long getDuracionMs() {
        return duracionMs;
    }

    public static String normalizarRol(String rol) {
        return rol == null ? "" : rol.trim().toUpperCase();
    }
}
