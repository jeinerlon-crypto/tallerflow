package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

// Cabecera de un envío a satélite: agrupa varias líneas de producto que salen
// y regresan en el mismo viaje. Cada línea se recibe por separado (ver LineaEnvioSatelite).
@Entity
@Table(name = "envios_satelite")
public class EnvioSatelite {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_envio_satelite", length = 36, updatable = false, nullable = false)
    private String idEnvioSatelite;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_satelite", nullable = false)
    private Satelite satelite;

    @Column(name = "fecha_envio", nullable = false)
    private LocalDate fechaEnvio;

    @Column(name = "observaciones", length = 500)
    private String observaciones;

    @Column(name = "enviado_por", length = 50)
    private String enviadoPor;

    @Column(name = "archivado", nullable = false)
    private Boolean archivado = false;

    @JsonManagedReference
    @OneToMany(mappedBy = "envioSatelite", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LineaEnvioSatelite> lineas = new ArrayList<>();

    public EnvioSatelite() {}

    public String getIdEnvioSatelite() { return idEnvioSatelite; }
    public void setIdEnvioSatelite(String idEnvioSatelite) { this.idEnvioSatelite = idEnvioSatelite; }

    public Satelite getSatelite() { return satelite; }
    public void setSatelite(Satelite satelite) { this.satelite = satelite; }

    public LocalDate getFechaEnvio() { return fechaEnvio; }
    public void setFechaEnvio(LocalDate fechaEnvio) { this.fechaEnvio = fechaEnvio; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }

    public String getEnviadoPor() { return enviadoPor; }
    public void setEnviadoPor(String enviadoPor) { this.enviadoPor = enviadoPor; }

    public Boolean getArchivado() { return archivado; }
    public void setArchivado(Boolean archivado) { this.archivado = archivado; }

    public List<LineaEnvioSatelite> getLineas() { return lineas; }
    public void setLineas(List<LineaEnvioSatelite> lineas) { this.lineas = lineas; }
}
