package com.tallerflow.controller;

import com.tallerflow.model.Cliente;
import com.tallerflow.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173","http://localhost:5174"})
@RequestMapping("/api/clientes")
@Tag(name="Gestión de Clientes", description="Servicios CRUD para los clientes del taller")
public class ClienteController {

    @Autowired
    private ClienteService clienteService;

    @Operation(summary = "Listar clientes", description = "Muestra todos los clientes registrados")
    @GetMapping
    public List<Cliente> listarClientes() {
        return clienteService.listarClientes();
    }

    @Operation(summary = "Consultar un cliente por ID", description = "Busca un cliente específico mediante su identificación")
    @GetMapping("/{id}")
    public Optional<Cliente> obtenerClientePorId(@PathVariable String id) {
        return clienteService.obtenerClientePorId(id);
    }

    @Operation(summary = "Crear un nuevo cliente", description = "Registra un nuevo cliente en el sistema")
    @PostMapping
    public Cliente guardarCliente(@RequestBody Cliente cliente) {
        return clienteService.guardarCliente(cliente);
    }

    @Operation(summary = "Actualizar cliente", description = "Modifica los datos de un cliente existente")
    @PutMapping("/{id}")
    public Cliente actualizarCliente(@PathVariable String id, @RequestBody Cliente clienteDetalles) {
        return clienteService.actualizarCliente(id, clienteDetalles);
    }

    @Operation(summary = "Eliminar cliente", description = "Borra un cliente del sistema")
    @DeleteMapping("/{id}")
    public void eliminarCliente(@PathVariable String id) {
        clienteService.eliminarCliente(id);
    }
}