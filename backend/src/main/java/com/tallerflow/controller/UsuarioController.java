package com.tallerflow.controller;

import com.tallerflow.model.Usuario;
import com.tallerflow.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

// Sin @CrossOrigin: el CORS lo maneja SecurityConfig.
// Todo /api/usuarios/** es solo ADMIN, excepto pregunta, verificar-respuesta y recuperar (públicos para el login).
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PutMapping("/{id}/password")
    public ResponseEntity<?> actualizarPassword(@PathVariable String id, @RequestBody Map<String, String> request) {
        usuarioService.actualizarPassword(id, request.get("password"));
        return ResponseEntity.ok(Map.of("mensaje", "Contraseña actualizada correctamente"));
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registrarUsuario(@RequestBody Usuario nuevoUsuario) {
        if (usuarioService.buscarPorUsername(nuevoUsuario.getUsername()).isPresent()) {
            return ResponseEntity.status(400).body(Map.of("error", "El nombre de usuario ya está en uso"));
        }

        nuevoUsuario.setPassword(passwordEncoder.encode(nuevoUsuario.getPassword()));

        if (nuevoUsuario.getRol() == null || nuevoUsuario.getRol().isBlank()) {
            nuevoUsuario.setRol("OPERARIO");
        } else {
            nuevoUsuario.setRol(nuevoUsuario.getRol().trim().toUpperCase());
        }

        usuarioService.guardarUsuario(nuevoUsuario);
        return ResponseEntity.ok(Map.of("mensaje", "Usuario registrado exitosamente"));
    }

    @GetMapping
    public ResponseEntity<?> listarUsuarios() {
        return ResponseEntity.ok(usuarioService.listarUsuarios());
    }

    @DeleteMapping("/username/{username}")
    public ResponseEntity<?> eliminarPorUsername(@PathVariable String username, Authentication autenticacion) {
        // Evita que el admin se borre a sí mismo y se quede sin acceso al sistema
        if (autenticacion != null && username.equals(autenticacion.getName())) {
            return ResponseEntity.status(400).body(Map.of("error", "No puedes eliminar tu propio usuario"));
        }
        usuarioService.eliminarPorUsername(username);
        return ResponseEntity.ok(Map.of("mensaje", "Usuario eliminado correctamente"));
    }

    // ==========================================
    // RECUPERACIÓN DE CLAVE POR PREGUNTA SECRETA
    // ==========================================

    // NUEVO: permite configurar (o cambiar) la pregunta y respuesta secretas de un usuario.
    // La respuesta se guarda hasheada con el mismo PasswordEncoder que la contraseña,
    // nunca en texto plano.
    @PutMapping("/{id}/pregunta-secreta")
    public ResponseEntity<?> configurarPreguntaSecreta(@PathVariable String id, @RequestBody Map<String, String> request) {
        String pregunta = request.get("preguntaSecreta");
        String respuesta = request.get("respuestaSecreta");
        if (pregunta == null || pregunta.isBlank() || respuesta == null || respuesta.isBlank()) {
            return ResponseEntity.status(400).body(Map.of("error", "La pregunta y la respuesta no pueden estar vacías"));
        }

        Optional<Usuario> usuarioOpt = usuarioService.obtenerUsuarioPorId(id);
        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Usuario no encontrado"));
        }

        Usuario usuario = usuarioOpt.get();
        usuario.setPreguntaSecreta(pregunta.trim());
        usuario.setRespuestaSecreta(passwordEncoder.encode(normalizar(respuesta)));
        usuarioService.guardarUsuario(usuario);
        return ResponseEntity.ok(Map.of("mensaje", "Pregunta secreta configurada correctamente"));
    }

    @GetMapping("/pregunta")
    public ResponseEntity<?> obtenerPregunta(@RequestParam String username) {
        Optional<Usuario> usuarioOpt = usuarioService.buscarPorUsername(username);
        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Usuario no encontrado"));
        }
        Usuario usuario = usuarioOpt.get();
        if (usuario.getPreguntaSecreta() == null || usuario.getPreguntaSecreta().isBlank()) {
            return ResponseEntity.status(400).body(Map.of("error",
                    "Este usuario no tiene una pregunta secreta configurada. Pide a un administrador que te reestablezca la contraseña desde Gestión de Usuarios."));
        }
        return ResponseEntity.ok(Map.of("preguntaSecreta", usuario.getPreguntaSecreta()));
    }

    // NUEVO: verifica la respuesta SIN tocar la contraseña (sin efectos secundarios).
    @PostMapping("/verificar-respuesta")
    public ResponseEntity<?> verificarRespuesta(@RequestBody Map<String, String> payload) {
        if (!respuestaValida(payload)) {
            return ResponseEntity.status(400).body(Map.of("error", "La respuesta secreta es incorrecta"));
        }
        return ResponseEntity.ok(Map.of("valido", true));
    }

    @PostMapping("/recuperar")
    public ResponseEntity<?> recuperarPassword(@RequestBody Map<String, String> payload) {
        if (!respuestaValida(payload)) {
            return ResponseEntity.status(400).body(Map.of("error", "La respuesta secreta es incorrecta"));
        }
        String nuevaPassword = payload.get("nuevaPassword");
        if (nuevaPassword == null || nuevaPassword.length() < 4) {
            return ResponseEntity.status(400).body(Map.of("error", "La contraseña debe tener al menos 4 caracteres"));
        }

        Usuario usuario = usuarioService.buscarPorUsername(payload.get("username")).get();
        usuario.setPassword(passwordEncoder.encode(nuevaPassword));
        usuarioService.guardarUsuario(usuario);
        return ResponseEntity.ok(Map.of("mensaje", "Contraseña restablecida con éxito"));
    }

    // Revalida siempre contra la base de datos (nunca confía en un paso anterior del frontend)
    private boolean respuestaValida(Map<String, String> payload) {
        Optional<Usuario> usuarioOpt = usuarioService.buscarPorUsername(payload.get("username"));
        if (usuarioOpt.isEmpty()) return false;
        Usuario usuario = usuarioOpt.get();
        if (usuario.getRespuestaSecreta() == null) return false;
        String respuesta = payload.get("respuestaSecreta");
        if (respuesta == null) return false;
        return passwordEncoder.matches(normalizar(respuesta), usuario.getRespuestaSecreta());
    }

    // Quita espacios sobrantes y pasa a minúsculas, para que "Medellín" y " medellin "
    // no cuenten como respuestas distintas por un detalle de digitación.
    private String normalizar(String texto) {
        return texto.trim().toLowerCase();
    }
}