package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "productos")
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_producto", length = 36, updatable = false, nullable = false)
    private String idProducto;

    @Column(name = "descripcion_producto", length = 100)
    private String descripcionProducto; // Ej: Estuche para Colchón, Forro de Lavadora

    @Column(name = "tipo_producto", length = 50)
    private String tipoProducto; // Ej: Protector, Estuche, Forro Lavadora, Delantal, Moto/Carro

    @Column(name = "referencia", length = 50)
    private String referencia; // 👈 Aquí guardas la referencia de lavadoras (Ej: D33) o modelo

    @Column(name = "color", length = 30)
    private String color; // Ej: Blanco, Gris, Negro

    // Medidas estándar de fábrica
    @Column(name = "ancho_estandar")
    private Double anchoEstandar;

    @Column(name = "largo_estandar")
    private Double largoEstandar;

    @Column(name = "altura_estandar")
    private Double alturaEstandar;

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "id_material")
    private Material material;

    @JsonIgnore
    @OneToMany(mappedBy = "producto", cascade = CascadeType.ALL)
    private List<DetallePedido> detallesPedido;

    public Producto() {}

    public String getIdProducto() { return idProducto; }
    public void setIdProducto(String idProducto) { this.idProducto = idProducto; }

    public String getDescripcionProducto() { return descripcionProducto; }
    public void setDescripcionProducto(String descripcionProducto) { this.descripcionProducto = descripcionProducto; }

    public Double getAnchoEstandar() { return anchoEstandar; }
    public void setAnchoEstandar(Double anchoEstandar) { this.anchoEstandar = anchoEstandar; }

    public Double getLargoEstandar() { return largoEstandar; }
    public void setLargoEstandar(Double largoEstandar) { this.largoEstandar = largoEstandar; }

    public String getIdMaterial() {return material != null ? material.getIdMaterial() : null;}
    public Material getMaterial() { return material; }
    public void setMaterial(Material material) { this.material = material; }

    public Double getAlturaEstandar() {return alturaEstandar;}

    public void setAlturaEstandar(Double alturaEstandar){this.alturaEstandar = alturaEstandar;}

    public List<DetallePedido> getDetallesPedido() { return detallesPedido; }
    public void setDetallesPedido(List<DetallePedido> detallesPedido) { this.detallesPedido = detallesPedido; }

    public String getTipoProducto() {return tipoProducto;}
    public void setTipoProducto(String tipoProducto) {this.tipoProducto = tipoProducto;}

    public String getReferencia() {return referencia;}
    public void setReferencia(String referencia) {this.referencia = referencia;}

    public String getColor() {return color;}
    public void setColor(String color) {this.color = color;}


}