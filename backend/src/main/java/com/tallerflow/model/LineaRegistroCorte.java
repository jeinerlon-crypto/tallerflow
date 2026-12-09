package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "lineas_registro_corte")
public class LineaRegistroCorte {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_linea_registro", length = 36, updatable = false, nullable = false)
    private String idLineaRegistro;

    @JsonBackReference
    @ManyToOne(optional = false)
    @JoinColumn(name = "id_registro_corte", nullable = false)
    private RegistroCorte registroCorte;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_producto", nullable = false)
    private Producto producto;

    // Descripción completa de lo cortado (producto, material, técnica, medida), igual que en pedidos
    @Column(name = "referencia", length = 500)
    private String referencia;

    @Column(name = "cantidad", nullable = false)
    private Integer cantidad;

    public LineaRegistroCorte() {}

    public String getIdLineaRegistro() { return idLineaRegistro; }
    public void setIdLineaRegistro(String idLineaRegistro) { this.idLineaRegistro = idLineaRegistro; }

    public RegistroCorte getRegistroCorte() { return registroCorte; }
    public void setRegistroCorte(RegistroCorte registroCorte) { this.registroCorte = registroCorte; }

    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }

    public String getReferencia() { return referencia; }
    public void setReferencia(String referencia) { this.referencia = referencia; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
}
