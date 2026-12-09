package com.tallerflow.controller;

import com.tallerflow.model.RegistroProduccion;
import com.tallerflow.model.ItemProduccion;
import com.tallerflow.repository.RegistroProduccionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/registros-produccion")
@CrossOrigin(origins = "*") 
@Tag(name="Gestión de Producción", description="Servicios para administrar los registros de producción y sus ítems")
public class RegistroProduccionController {

    @Autowired
    private RegistroProduccionRepository repository;

    @Operation(summary = "Crear registro de producción", description = "Guarda un nuevo registro vinculando sus ítems correspondientes")
    @PostMapping
    public ResponseEntity<RegistroProduccion> crearRegistro(@RequestBody RegistroProduccion registro) {
        if (registro.getItems() != null) {
            for (ItemProduccion item : registro.getItems()) {
                item.setRegistroProduccion(registro);
            }
        }
        
        RegistroProduccion guardado = repository.save(registro);
        return ResponseEntity.ok(guardado);
    }

    @Operation(summary = "Listar registros de producción", description = "Muestra todos los registros de producción almacenados")
    @GetMapping
    public ResponseEntity<List<RegistroProduccion>> obtenerRegistros() {
        List<RegistroProduccion> registros = repository.findAll();
        return ResponseEntity.ok(registros);
    }
}