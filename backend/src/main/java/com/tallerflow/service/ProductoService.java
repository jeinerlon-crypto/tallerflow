package com.tallerflow.service;

import com.tallerflow.model.Producto;
import com.tallerflow.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductoService {

    @Autowired
    private ProductoRepository productoRepository;

    public List<Producto> listarProductos() {
        return productoRepository.findAll();
    }

    public Optional<Producto> obtenerProductoPorId(String id) {
        return productoRepository.findById(id);
    }

    public Producto guardarProducto(Producto producto) {
        if (producto.getDescripcionProducto() == null || producto.getDescripcionProducto().trim().isEmpty()) {
            throw new RuntimeException("El nombre del producto es obligatorio.");
        }
        if (producto.getMaterial() == null || producto.getMaterial().getIdMaterial() == null) {
            throw new RuntimeException("El producto debe tener un material de tapicería asociado.");
        }
        return productoRepository.save(producto);
    }

    public Producto actualizarProducto(String id, Producto productoDetalles) {
        return productoRepository.findById(id).map(producto -> {
            producto.setDescripcionProducto(productoDetalles.getDescripcionProducto());
            producto.setAnchoEstandar(productoDetalles.getAnchoEstandar());
            producto.setLargoEstandar(productoDetalles.getLargoEstandar());
            producto.setAlturaEstandar(productoDetalles.getAlturaEstandar());
            producto.setMaterial(productoDetalles.getMaterial());
            return productoRepository.save(producto);
        }).orElseGet(() -> {
            productoDetalles.setIdProducto(id);
            return productoRepository.save(productoDetalles);
        });
    }

    public List<Producto> listarProductosPorMaterial(String idMaterial) {
        return productoRepository.findByMaterial_IdMaterial(idMaterial);
    }

    public List<Producto> listarPorCategoria(String categoria) {
        // Aquí puedes usar tu productoRepository para filtrar, por ejemplo:
        return productoRepository.findByTipoProducto(categoria);
    }


    public void eliminarProducto(String id) {
        productoRepository.deleteById(id);
    }
}