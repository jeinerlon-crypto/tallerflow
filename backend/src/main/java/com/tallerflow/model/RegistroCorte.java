package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// Registro diario de lo que una mesa cortó en volumen (sin pedido asociado),
// para supervisar que se cumple lo normal del día. No lleva control de rollos ni inventario.
@Entity
@Table(name = "registros_corte")
public class RegistroCorte {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_registro_corte", length = 36, updatable = false, nullable = false)
    private String idRegistroCorte;

    @Column(name = "mesa", length = 50, nullable = false)
    private String mesa;

    @Column(name = "fecha", nullable = false)
    private LocalDateTime fecha; // Cambiado a LocalDateTime

    @Column(name = "registrado_por", length = 50)
    private String registradoPor;

    @Column(name = "notas", length = 500)
    private String notas;

    @JsonManagedReference
    @OneToMany(mappedBy = "registroCorte", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LineaRegistroCorte> lineas = new ArrayList<>();

    public RegistroCorte() {}

    @PrePersist
    protected void onCreate() {
        if (this.fecha == null) {
            this.fecha = LocalDateTime.now();
        }
    }

    public String getIdRegistroCorte() { return idRegistroCorte; }
    public void setIdRegistroCorte(String idRegistroCorte) { this.idRegistroCorte = idRegistroCorte; }

    public String getMesa() { return mesa; }
    public void setMesa(String mesa) { this.mesa = mesa; }

    public LocalDateTime getFecha() { return fecha; }
    public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }

    public String getRegistradoPor() { return registradoPor; }
    public void setRegistradoPor(String registradoPor) { this.registradoPor = registradoPor; }

    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }

    public List<LineaRegistroCorte> getLineas() { return lineas; }
    public void setLineas(List<LineaRegistroCorte> lineas) { this.lineas = lineas; }
}