package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "detallepedidos")
public class DetallePedido {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_detalle")
    private String idDetalle;


    @ManyToOne
    @JoinColumn(name = "id_pedido")
    @JsonIgnore
    private Pedido pedido;

    @ManyToOne
    @JoinColumn(name = "id_producto")
    private Producto producto;

    @Column(name = "ancho_personalizado")
    private Double anchoPersonalizado;

    @Column(name = "largo_personalizado")
    private Double largoPersonalizado;

    @Column(name = "altura_personalizada")
    private Double alturaPersonalizada;

    @Column(name = "cantidad", nullable = false)
    private Integer cantidad;

    @Column(name = "referencia", length = 500)
    private String referencia;

    @Column(name="estado")
    private String estado = "nuevo";

    @Column(name="mesa_corte")
    private String mesaCorte;

    @Column(name = "cortado")
    private Boolean cortado = false;

    @Repository
    public interface DetallePedidoRepository extends JpaRepository<DetallePedido, String> { List<DetallePedido> findByEstado(String estado);}

    // Corte
    private LocalDateTime fechaRecibidoCorte;
    private String usuarioRecibidoCorte;
    private LocalDateTime fechaCortado;
    private String usuarioCortado;

    // Producción
    private LocalDateTime fechaEnviadoProduccion; // 👈 NUEVO: Hora en que salió de corte hacia producción
    private String usuarioEnviadoProduccion;
    private LocalDateTime fechaRecibidoProduccion;
    private String usuarioRecibidoProduccion;
    private LocalDateTime fechaProducido;
    private String usuarioProducido;

    // Despacho / Bodega
    private LocalDateTime fechaRecibidoDespacho;
    private String usuarioRecibidoDespacho;
    private LocalDateTime fechaDespachado;
    private String usuarioDespachado;

    @PrePersist
    public void prePersist() {
        if (this.estado == null) {
            this.estado = "nuevo";
        }
    }

    /// Constructor vacio
    public DetallePedido() {}


    /// Getter and Setter



    public String getIdDetalle() { return idDetalle; }
    public void setIdDetalle(String idDetalle) { this.idDetalle = idDetalle; }

    public Pedido getPedido() { return pedido; }
    public void setPedido(Pedido pedido) { this.pedido = pedido; }

    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }

    public String getReferencia() {return referencia;}
    public void setReferencia(String referencia) {this.referencia = referencia;}

    public Double getAnchoPersonalizado() {return anchoPersonalizado;}
    public void setAnchoPersonalizado(Double anchoPersonalizado) {this.anchoPersonalizado = anchoPersonalizado;}

    public Double getLargoPersonalizado() {return largoPersonalizado;}
    public void setLargoPersonalizado(Double largoPersonalizado) {this.largoPersonalizado = largoPersonalizado;}

    public Double getAlturaPersonalizada() {return alturaPersonalizada;}
    public void setAlturaPersonalizada(Double alturaPersonalizada) {this.alturaPersonalizada = alturaPersonalizada;}

    public String getEstado() {return estado;}
    public void setEstado(String estado) {this.estado = estado;}

    public String getMesaCorte() {return mesaCorte;}
    public void setMesaCorte(String mesaCorte) {this.mesaCorte = mesaCorte;}

    public Boolean getCortado() {return cortado;}
    public void setCortado(Boolean cortado) {this.cortado = cortado;}

    public LocalDateTime getFechaRecibidoCorte() {return fechaRecibidoCorte;}
    public void setFechaRecibidoCorte(LocalDateTime fechaRecibidoCorte) {this.fechaRecibidoCorte = fechaRecibidoCorte;}

    public String getUsuarioRecibidoCorte() {return usuarioRecibidoCorte;}
    public void setUsuarioRecibidoCorte(String usuarioRecibidoCorte) {this.usuarioRecibidoCorte = usuarioRecibidoCorte;}

    public LocalDateTime getFechaCortado() {return fechaCortado;}
    public void setFechaCortado(LocalDateTime fechaCortado) {this.fechaCortado = fechaCortado;}

    public String getUsuarioCortado() {return usuarioCortado;}
    public void setUsuarioCortado(String usuarioCortado) {this.usuarioCortado = usuarioCortado;}

    public LocalDateTime getFechaRecibidoProduccion() {return fechaRecibidoProduccion;}
    public void setFechaRecibidoProduccion(LocalDateTime fechaRecibidoProduccion) {this.fechaRecibidoProduccion = fechaRecibidoProduccion;}

    public String getUsuarioRecibidoProduccion() {return usuarioRecibidoProduccion;}
    public void setUsuarioRecibidoProduccion(String usuarioRecibidoProduccion) {this.usuarioRecibidoProduccion = usuarioRecibidoProduccion;}

    public LocalDateTime getFechaProducido() {return fechaProducido;}
    public void setFechaProducido(LocalDateTime fechaProducido) {this.fechaProducido = fechaProducido;}

    public String getUsuarioProducido() {return usuarioProducido;}
    public void setUsuarioProducido(String usuarioProducido) {this.usuarioProducido = usuarioProducido;}

    public LocalDateTime getFechaRecibidoDespacho() {return fechaRecibidoDespacho;}
    public void setFechaRecibidoDespacho(LocalDateTime fechaRecibidoDespacho) {this.fechaRecibidoDespacho = fechaRecibidoDespacho;}

    public String getUsuarioRecibidoDespacho() {return usuarioRecibidoDespacho;}
    public void setUsuarioRecibidoDespacho(String usuarioRecibidoDespacho) {this.usuarioRecibidoDespacho = usuarioRecibidoDespacho;}

    public LocalDateTime getFechaDespachado() {return fechaDespachado;}
    public void setFechaDespachado(LocalDateTime fechaDespachado) {this.fechaDespachado = fechaDespachado;}

    public String getUsuarioDespachado() {return usuarioDespachado;}
    public void setUsuarioDespachado(String usuarioDespachado) {this.usuarioDespachado = usuarioDespachado;}

    public LocalDateTime getFechaEnviadoProduccion() {return fechaEnviadoProduccion;}
    public void setFechaEnviadoProduccion(LocalDateTime fechaEnviadoProduccion) {this.fechaEnviadoProduccion = fechaEnviadoProduccion;}

    public String getUsuarioEnviadoProduccion() {return usuarioEnviadoProduccion;}
    public void setUsuarioEnviadoProduccion(String usuarioEnviadoProduccion) {this.usuarioEnviadoProduccion = usuarioEnviadoProduccion;}
}
