package com.tallerflow.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "materiales")
public class Material {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_material")
    private String idMaterial;

    @Column(name = "categoria", length = 50)
    private String categoria;

    @Column(name = "tipo_tela", length = 50)
    private String tipoTela;

    @Column(name = "subtipo_material", length = 50)
    private String subtipoMaterial;

    @Column(name = "ancho_rollo")
    private Double anchoRollo;

    @JsonManagedReference
    @OneToMany(mappedBy = "material", cascade = CascadeType.ALL)
    private List<Producto> productos;


    // Constructor vacío obligatorio por JPA
    public Material() {}

    /// Encapsulamiento
    public String getIdMaterial() {
        return idMaterial;
    }
    public List<Producto> getProductos() {
        return productos;
    }

    public void setProductos(List<Producto> productos) {
        this.productos = productos;
    }
    public void setIdMaterial(String idMaterial) {
        this.idMaterial = idMaterial;
    }

    public String getCategoria() {
        return categoria;
    }
    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getTipoTela() {
        return tipoTela;
    }
    public void setTipoTela(String tipoTela) {
        this.tipoTela = tipoTela;
    }

    public Double getAnchoRollo() {
        return anchoRollo;
    }
    public void setAnchoRollo(Double anchoRollo) {
        this.anchoRollo = anchoRollo;
    }

    public String getSubtipoMaterial() {return subtipoMaterial;}
    public void setSubtipoMaterial(String subtipoMaterial) {this.subtipoMaterial = subtipoMaterial;}
}
