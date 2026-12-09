package com.tallerflow.controller;

import com.tallerflow.model.Satelite;
import com.tallerflow.service.SateliteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/satelites")
@Tag(name="Gestión de Talleres Satélites", description="Servicios CRUD para administrar los talleres externos o satélites")
public class SateliteController {

    private final SateliteService sateliteService;

    public SateliteController(SateliteService sateliteService) {
        this.sateliteService = sateliteService;
    }

    @Operation(summary = "Listar satélites", description = "Muestra los talleres satélites, con opción de filtrar solo los activos")
    @GetMapping
    public List<Satelite> listar(@RequestParam(defaultValue = "false") boolean soloActivos) {
        return sateliteService.listar(soloActivos);
    }

    @Operation(summary = "Crear satélite", description = "Registra un nuevo taller satélite")
    @PostMapping
    public ResponseEntity<Satelite> crear(@RequestBody Satelite satelite) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sateliteService.crear(satelite));
    }

    @Operation(summary = "Actualizar satélite", description = "Modifica la información de un taller satélite existente")
    @PutMapping("/{id}")
    public Satelite actualizar(@PathVariable String id, @RequestBody Satelite satelite) {
        return sateliteService.actualizar(id, satelite);
    }

    @Operation(summary = "Eliminar satélite", description = "Borra un taller satélite del sistema")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        sateliteService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}