package com.tallerflow.controller;

import com.tallerflow.model.RegistroCorte;
import com.tallerflow.service.RegistroCorteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/registros-corte")
@Tag(name="Gestión de Cortes", description="Servicios para registrar y consultar las operaciones de corte de tela")
public class RegistroCorteController {

    private final RegistroCorteService service;

    public RegistroCorteController(RegistroCorteService service) {
        this.service = service;
    }

    @Operation(summary = "Listar registros de corte", description = "Muestra el historial de cortes realizados")
    @GetMapping
    public List<RegistroCorte> listar() {
        return service.listar();
    }

    @Operation(summary = "Crear registro de corte", description = "Guarda un nuevo registro de operación de corte")
    @PostMapping
    public ResponseEntity<RegistroCorte> crear(@RequestBody RegistroCorte registro) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(registro));
    }
}