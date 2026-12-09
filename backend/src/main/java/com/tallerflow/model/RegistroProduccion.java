package com.tallerflow.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "registro_produccion")
public class RegistroProduccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String operaria;
    
    @Column(name = "notas_del_dia")
    private String notasDelDia;

    @Column(name = "fecha_registro", updatable = false)
    private LocalDateTime fechaRegistro;
    @PrePersist
    protected void onCreate() {
        this.fechaRegistro = LocalDateTime.now();
    }

    @Column(name = "usuario_registro")
    private String usuarioRegistro;

    @OneToMany(mappedBy = "registroProduccion", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemProduccion> items;

    // --- GETTERS Y SETTERS (La solución al error del Controlador) ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getOperaria() { return operaria; }
    public void setOperaria(String operaria) { this.operaria = operaria; }

    public String getNotasDelDia() { return notasDelDia; }
    public void setNotasDelDia(String notasDelDia) { this.notasDelDia = notasDelDia; }

    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public String getUsuarioRegistro() { return usuarioRegistro; }
    public void setUsuarioRegistro(String usuarioRegistro) { this.usuarioRegistro = usuarioRegistro; }

    public List<ItemProduccion> getItems() { return items; }
    public void setItems(List<ItemProduccion> items) { this.items = items; }
}