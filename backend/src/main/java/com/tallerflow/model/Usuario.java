package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_usuario")
    private String idUsuario;

    @Column(name = "username", unique = true, nullable = false)
    private String username;

    // WRITE_ONLY: se puede recibir (login, registro) pero NUNCA se devuelve en un JSON.
    // Antes GET /api/usuarios mandaba los hashes de todas las contraseñas.
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(name = "password", nullable = false)
    private String password;

    @Column(name = "rol", nullable = false)
    private String rol;

    private String preguntaSecreta;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String respuestaSecreta;

    // Getters y Setters
    public String getIdUsuario() { return idUsuario; }
    public void setIdUsuario(String idUsuario) { this.idUsuario = idUsuario; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }

    public String getPreguntaSecreta() { return preguntaSecreta;}
    public void setPreguntaSecreta(String preguntaSecreta) {this.preguntaSecreta = preguntaSecreta;}
    
    public String getRespuestaSecreta() {return respuestaSecreta;}
    public void setRespuestaSecreta(String respuestaSecreta) {this.respuestaSecreta = respuestaSecreta;}
    
}