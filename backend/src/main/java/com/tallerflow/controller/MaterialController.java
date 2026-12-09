package com.tallerflow.controller;

import com.tallerflow.model.Material;
import com.tallerflow.service.MaterialService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/materiales")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173","http://localhost:5174"})
@Tag(name="Gestión de Materiales", description="Servicios CRUD para el inventario de materiales e insumos")
public class MaterialController {

    @Autowired
    private MaterialService materialService;

    @Operation(summary = "Listar materiales", description = "Muestra todos los materiales registrados")
    @GetMapping
    public List<Material> listarMateriales() {
        return materialService.listarMateriales();
    }

    @Operation(summary = "Consultar material por ID", description = "Busca un material específico en el inventario")
    @GetMapping("/{id}")
    public Optional<Material> obtenerMaterialPorId(@PathVariable String id) {
        return materialService.obtenerMaterialPorId(id);
    }

    @Operation(summary = "Crear material", description = "Registra un nuevo material en el inventario")
    @PostMapping
    public Material guardarMaterial(@RequestBody Material material) {
        return materialService.guardarMaterial(material);
    }

    @Operation(summary = "Actualizar material", description = "Modifica los datos de un material existente")
    @PutMapping("/{id}")
    public Material actualizarMaterial(@PathVariable String id, @RequestBody Material materialDetalles) {
        return materialService.actualizarMaterial(id, materialDetalles);
    }

    @Operation(summary = "Eliminar material", description = "Borra un material del sistema")
    @DeleteMapping("/{id}")
    public void eliminarMaterial(@PathVariable String id) {
        materialService.eliminarMaterial(id);
    }
}