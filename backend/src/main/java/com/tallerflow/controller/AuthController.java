package com.tallerflow.controller;

import com.tallerflow.config.JwtUtil;
import com.tallerflow.model.Usuario;
import com.tallerflow.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

// Sin @CrossOrigin: el CORS lo maneja SecurityConfig para toda la app
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Servicios para el inicio de sesión y validación de usuarios")
public class AuthController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Operation(summary = "Iniciar sesión", description = "Valida las credenciales y retorna el token JWT con el rol")
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Usuario loginRequest) {
        Optional<Usuario> usuarioOpt = usuarioService.buscarPorUsername(loginRequest.getUsername());

        if (usuarioOpt.isPresent() && loginRequest.getPassword() != null) {
            Usuario usuario = usuarioOpt.get();

            if (passwordEncoder.matches(loginRequest.getPassword(), usuario.getPassword())) {
                Map<String, Object> response = new HashMap<>();
                response.put("mensaje", "Login exitoso");
                response.put("idUsuario", usuario.getIdUsuario());
                response.put("username", usuario.getUsername());
                response.put("rol", JwtUtil.normalizarRol(usuario.getRol()));
                response.put("token", jwtUtil.generarToken(usuario));
                response.put("expiraEnMs", jwtUtil.getDuracionMs());
                return ResponseEntity.ok(response);
            }
        }

        return ResponseEntity.status(401).body(Map.of("error", "Usuario o contraseña incorrectos"));
    }

    @Operation(summary = "Usuario actual", description = "Devuelve quién es el dueño del token; sirve al frontend para saber si la sesión sigue viva")
    @GetMapping("/yo")
    public ResponseEntity<?> yo(Authentication autenticacion) {
        if (autenticacion == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Debes iniciar sesión"));
        }
        String rol = autenticacion.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("");
        return ResponseEntity.ok(Map.of("username", autenticacion.getName(), "rol", rol));
    }
}
