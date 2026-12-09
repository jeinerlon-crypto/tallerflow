package com.tallerflow.model;

import jakarta.persistence.*;

@Entity
@Table(name = "satelites")
public class Satelite {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_satelite", length = 36, updatable = false, nullable = false)
    private String idSatelite;

    @Column(name = "nombre", length = 100, nullable = false, unique = true)
    private String nombre;

    @Column(name = "telefono", length = 30)
    private String telefono;

    @Column(name = "activo", nullable = false)
    private Boolean activo = true;

    public Satelite() {}

    public String getIdSatelite() { return idSatelite; }
    public void setIdSatelite(String idSatelite) { this.idSatelite = idSatelite; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
}
