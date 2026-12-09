package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "lineas_envio_satelite")
public class LineaEnvioSatelite {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_linea_envio", length = 36, updatable = false, nullable = false)
    private String idLineaEnvio;

    // @JsonBackReference: evita que Jackson entre en bucle infinito al serializar
    // (el envío trae sus líneas, y cada línea no vuelve a traer el envío completo)
    @JsonBackReference
    @ManyToOne(optional = false)
    @JoinColumn(name = "id_envio_satelite", nullable = false)
    private EnvioSatelite envioSatelite;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_producto", nullable = false)
    private Producto producto;

    @Column(name = "referencia", length = 500)
    private String referencia;

    @Column(name = "ancho")
    private Double ancho;

    @Column(name = "largo")
    private Double largo;

    @Column(name = "altura")
    private Double altura;

    @Column(name = "cantidad", nullable = false)
    private Integer cantidad;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", length = 20, nullable = false)
    private EstadoEnvio estado = EstadoEnvio.ENVIADO;

    @Column(name = "cantidad_recibida")
    private Integer cantidadRecibida;

    @Column(name = "fecha_recepcion")
    private LocalDate fechaRecepcion;

    @Column(name = "detalle_novedad", length = 500)
    private String detalleNovedad;

    @Column(name = "recibido_por", length = 50)
    private String recibidoPor;

    public LineaEnvioSatelite() {}

    public String getIdLineaEnvio() { return idLineaEnvio; }
    public void setIdLineaEnvio(String idLineaEnvio) { this.idLineaEnvio = idLineaEnvio; }

    public EnvioSatelite getEnvioSatelite() { return envioSatelite; }
    public void setEnvioSatelite(EnvioSatelite envioSatelite) { this.envioSatelite = envioSatelite; }

    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }

    public String getReferencia() { return referencia; }
    public void setReferencia(String referencia) { this.referencia = referencia; }

    public Double getAncho() { return ancho; }
    public void setAncho(Double ancho) { this.ancho = ancho; }

    public Double getLargo() { return largo; }
    public void setLargo(Double largo) { this.largo = largo; }

    public Double getAltura() { return altura; }
    public void setAltura(Double altura) { this.altura = altura; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }

    public EstadoEnvio getEstado() { return estado; }
    public void setEstado(EstadoEnvio estado) { this.estado = estado; }

    public Integer getCantidadRecibida() { return cantidadRecibida; }
    public void setCantidadRecibida(Integer cantidadRecibida) { this.cantidadRecibida = cantidadRecibida; }

    public LocalDate getFechaRecepcion() { return fechaRecepcion; }
    public void setFechaRecepcion(LocalDate fechaRecepcion) { this.fechaRecepcion = fechaRecepcion; }

    public String getDetalleNovedad() { return detalleNovedad; }
    public void setDetalleNovedad(String detalleNovedad) { this.detalleNovedad = detalleNovedad; }

    public String getRecibidoPor() { return recibidoPor; }
    public void setRecibidoPor(String recibidoPor) { this.recibidoPor = recibidoPor; }
}