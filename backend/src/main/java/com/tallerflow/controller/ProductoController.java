package com.tallerflow.controller;

import com.tallerflow.model.Producto;
import com.tallerflow.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173","http://localhost:5174"})
@RequestMapping("/api/productos")
@Tag(name="Gestión de Productos", description="Servicios para administrar el catálogo de productos y artículos de satélites")
public class ProductoController {

    @Autowired
    private ProductoService productoService;

    @Operation(summary = "Listar productos", description = "Muestra todos los productos excluyendo los insumos de satélites")
    @GetMapping
    public List<Producto> listarProductos() {
        return productoService.listarProductos().stream()
                .filter(p -> !"Satelites".equalsIgnoreCase(p.getTipoProducto()))
                .toList();
    }

    @Operation(summary = "Consultar producto por ID", description = "Busca un producto específico")
    @GetMapping("/{id}")
    public Optional<Producto> obtenerProductoPorId(@PathVariable String id) {
        return productoService.obtenerProductoPorId(id);
    }

    @Operation(summary = "Crear producto", description = "Registra un nuevo producto en el catálogo")
    @PostMapping
    public Producto guardarProducto(@RequestBody Producto producto) {
        return productoService.guardarProducto(producto);
    }

    @Operation(summary = "Actualizar producto", description = "Modifica los datos de un producto existente")
    @PutMapping("/{id}")
    public Producto actualizarProducto(@PathVariable String id, @RequestBody Producto productoDetalles) {
        return productoService.actualizarProducto(id, productoDetalles);
    }

    @Operation(summary = "Eliminar producto", description = "Borra un producto del catálogo")
    @DeleteMapping("/{id}")
    public void eliminarProducto(@PathVariable String id) {
        productoService.eliminarProducto(id);
    }

    @Operation(summary = "Listar por material", description = "Busca los productos asociados a un ID de material específico")
    @GetMapping("/material/{idMaterial}")
    public List<Producto> listarPorMaterial(@PathVariable String idMaterial) {
        return productoService.listarProductosPorMaterial(idMaterial);
    }

    @Operation(summary = "Listar por categoría", description = "Busca los productos pertenecientes a una categoría específica")
    @GetMapping("/categoria/{categoria}")
    public List<Producto> listarPorCategoria(@PathVariable String categoria) {
        return productoService.listarPorCategoria(categoria);
    }

    @Operation(summary = "Listar productos de satélites", description = "Muestra exclusivamente los productos catalogados para talleres satélites")
    @GetMapping("/satelites")
    public List<Producto> listarProductosSatelites() {
        return productoService.listarProductos().stream()
                .filter(p -> "Satelites".equalsIgnoreCase(p.getTipoProducto()))
                .toList();
    }
}