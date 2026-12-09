package com.tallerflow.model;

import jakarta.persistence.*;

@Entity
@Table(name = "operarias")
public class Operaria {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_operaria", length = 36, updatable = false, nullable = false)
    private String idOperaria;

    @Column(name = "nombre", length = 100, nullable = false)
    private String nombre;

    public Operaria() {}

    public String getIdOperaria() { return idOperaria; }
    public void setIdOperaria(String idOperaria) { this.idOperaria = idOperaria; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
}