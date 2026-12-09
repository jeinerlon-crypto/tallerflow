package com.tallerflow.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table (name="clientes")

public class Cliente {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_cliente", length = 36, updatable = false, nullable = false)
    private String idCliente;

    @Column(name = "nombre_cliente", length = 50)
    private String nombreCliente;

    @Column(name = "apellido_cliente", length = 50)
    private String apellidoCliente;

    @Column(name = "telefono", length = 50)
    private String telefono;


    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<Pedido> pedidos;

    public Cliente(){};


    /// Encapsulamiento
    ///
    public String getIdCliente() {
        return idCliente;
    }

    public void setIdCliente(String idCliente) {
        this.idCliente = idCliente;
    }

    public String getNombreCliente() {
        return nombreCliente;
    }

    public void setNombreCliente(String nombreCliente) {
        this.nombreCliente = nombreCliente;
    }

    public String getApellidoCliente() {
        return apellidoCliente;
    }

    public void setApellidoCliente(String apellidoCliente) {
        this.apellidoCliente = apellidoCliente;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public List<Pedido> getPedidos() {
        return pedidos;
    }
    public void setPedidos(List<Pedido> pedidos) {
        this.pedidos = pedidos;
    }
}


