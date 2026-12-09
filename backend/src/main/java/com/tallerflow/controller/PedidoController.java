package com.tallerflow.controller;

import com.tallerflow.model.Pedido;
import com.tallerflow.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174"})
@RequestMapping("/api/pedidos")
@Tag(name="Servicio para la gestión de pedidos", description="Servicios CRUD y control de estados en tiempo real")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Operation (summary = "Mostrar todos los pedidos", description = "Lista el historial completo de pedidos registrados")
    @GetMapping
    public List<Pedido> listarPedidos() {
        return pedidoService.listarPedidos();
    }

    @Operation(summary = "Consultar un pedido por ID", description = "Busca la información detallada de un pedido específico")
    @GetMapping("/{id}")
    public Optional<Pedido> obtenerPedidoPorId(@PathVariable String id) {
        return pedidoService.obtenerPedidoPorId(id);
    }

    @Operation(summary = "Crear un nuevo pedido", description = "Registra un pedido y transmite una alerta por WebSocket")
    @PostMapping
    public ResponseEntity<Pedido> crearPedido(@RequestBody Pedido pedido) {
        Pedido pedidoGuardado = pedidoService.crearPedido(pedido);
        messagingTemplate.convertAndSend("/topic/nuevos-pedidos", pedidoGuardado);
        return ResponseEntity.ok(pedidoGuardado);
    }

    @Operation(summary = "Actualizar un pedido", description = "Modifica los datos de un pedido existente")
    @PutMapping("/{id}")
    public Pedido actualizarPedido(@PathVariable String id, @RequestBody Pedido pedidoDetalles) {
        return pedidoService.actualizarPedido(id, pedidoDetalles);
    }

    @Operation(summary = "Eliminar un pedido", description = "Borra un pedido del sistema mediante su ID")
    @DeleteMapping("/{id}")
    public void eliminarPedido(@PathVariable String id) {
        pedidoService.eliminarPedido(id);
    }
}