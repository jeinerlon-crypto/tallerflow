package com.tallerflow.controller;

import com.tallerflow.model.DetallePedido;
import com.tallerflow.service.DetallePedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173","http://localhost:5174"})
@RequestMapping("/api/detalles-pedido")
@Tag(name="Gestión de Detalles de Pedido", description="Servicios para administrar los ítems específicos de cada pedido")
public class DetallePedidoController {

    @Autowired
    private DetallePedidoService detallePedidoService;

    @Operation(summary = "Listar detalles", description = "Muestra todos los detalles de los pedidos")
    @GetMapping
    public List<DetallePedido> listarDetalles() {
        return detallePedidoService.listarDetalles();
    }

    @Operation(summary = "Listar detalles archivados", description = "Muestra los detalles de pedidos que han sido archivados")
    @GetMapping("/archivados")
    public ResponseEntity<?> listarArchivados() {
        List<DetallePedido> archivados = detallePedidoService.listarArchivados();
        return ResponseEntity.ok(archivados);
    }

    @Operation(summary = "Consultar detalle por ID", description = "Busca un detalle de pedido específico")
    @GetMapping("/{id}")
    public ResponseEntity<DetallePedido> obtenerDetallePorId(@PathVariable String id) {
        DetallePedido detalle = detallePedidoService.obtenerDetallePorId(id);
        return ResponseEntity.ok(detalle);
    }

    @Operation(summary = "Crear detalle", description = "Añade un nuevo detalle a un pedido")
    @PostMapping
    public DetallePedido guardarDetalle(@RequestBody DetallePedido detallePedido) {
        return detallePedidoService.guardarDetalle(detallePedido);
    }

    @Operation(summary = "Actualizar detalle", description = "Modifica un detalle de pedido usando un payload dinámico")
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarDetalle(
            @PathVariable String id,
            @RequestBody Map<String, Object> payload) {
        detallePedidoService.actualizarDetalleConPayload(id, payload);
        return ResponseEntity.ok(Map.of("mensaje", "Actualizado con éxito"));
    }

    @Operation(summary = "Cambiar estado de detalle", description = "Actualiza el estado de un detalle dejando trazabilidad")
    @PutMapping("/{id}/estado")
    public ResponseEntity<?> cambiarEstadoDetalle(
            @PathVariable String id,
            @RequestBody Map<String, Object> payload) {
        detallePedidoService.cambiarEstado(id, payload);
        return ResponseEntity.ok(Map.of("mensaje", "Estado actualizado con trazabilidad"));
    }

    @Operation(summary = "Eliminar detalle", description = "Borra un detalle de pedido del sistema")
    @DeleteMapping("/{id}")
    public void eliminarDetalle(@PathVariable String id) {
        detallePedidoService.eliminarDetalle(id);
    }
}