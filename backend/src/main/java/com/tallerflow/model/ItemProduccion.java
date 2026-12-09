package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "item_produccion")
public class ItemProduccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String referencia;
    private Integer cantidad;
    
    @Column(name = "id_producto")
    private Long idProducto;

    @ManyToOne
    @JoinColumn(name = "registro_id", nullable = false)
    @JsonIgnore
    private RegistroProduccion registroProduccion;

    // --- GETTERS Y SETTERS
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReferencia() { return referencia; }
    public void setReferencia(String referencia) { this.referencia = referencia; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }

    public Long getIdProducto() { return idProducto; }
    public void setIdProducto(Long idProducto) { this.idProducto = idProducto; }

    public RegistroProduccion getRegistroProduccion() { return registroProduccion; }
    public void setRegistroProduccion(RegistroProduccion registroProduccion) { this.registroProduccion = registroProduccion; }
}