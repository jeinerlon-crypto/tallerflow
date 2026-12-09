package com.tallerflow.service;

import com.tallerflow.model.LineaRegistroCorte;
import com.tallerflow.model.Producto;
import com.tallerflow.model.RegistroCorte;
import com.tallerflow.repository.ProductoRepository;
import com.tallerflow.repository.RegistroCorteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RegistroCorteService {

    private final RegistroCorteRepository registroRepository;
    private final ProductoRepository productoRepository;

    public RegistroCorteService(RegistroCorteRepository registroRepository, ProductoRepository productoRepository) {
        this.registroRepository = registroRepository;
        this.productoRepository = productoRepository;
    }

    public List<RegistroCorte> listar() {
        return registroRepository.findAllByOrderByFechaDesc();
    }

    @Transactional
    public RegistroCorte crear(RegistroCorte registro) {
        if (registro.getMesa() == null || registro.getMesa().isBlank()) {
            throw new RuntimeException("Debes indicar la mesa");
        }
        if (registro.getLineas() == null || registro.getLineas().isEmpty()) {
            throw new RuntimeException("El registro debe tener al menos un producto cortado");
        }

        registro.setIdRegistroCorte(null);
        if (registro.getFecha() == null) {
            registro.setFecha(LocalDateTime.now());
        }

        for (LineaRegistroCorte linea : registro.getLineas()) {
            if (linea.getProducto() == null || linea.getProducto().getIdProducto() == null) {
                throw new RuntimeException("Cada línea debe tener un producto");
            }
            if (linea.getReferencia() == null || linea.getReferencia().isBlank()) {
                throw new RuntimeException("Falta la descripción de un producto");
            }
            if (linea.getCantidad() == null || linea.getCantidad() <= 0) {
                throw new RuntimeException("La cantidad debe ser mayor a 0 en cada línea");
            }
            Producto producto = productoRepository.findById(linea.getProducto().getIdProducto())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
            linea.setIdLineaRegistro(null);
            linea.setProducto(producto);
            linea.setRegistroCorte(registro);
        }

        return registroRepository.save(registro);
    }
}
