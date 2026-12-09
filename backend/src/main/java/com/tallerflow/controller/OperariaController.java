package com.tallerflow.controller;

import com.tallerflow.model.Operaria;
import com.tallerflow.service.OperariaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/operarias")
public class OperariaController {

    @Autowired
    private OperariaService operariaService;

    @GetMapping
    public List<Operaria> listar() {
        return operariaService.listar();
    }

    @PostMapping
    public Operaria crear(@RequestBody Operaria datos) {
        return operariaService.crear(datos);
    }

    @DeleteMapping("/{idOperaria}")
    public ResponseEntity<Void> eliminar(@PathVariable String idOperaria) {
        operariaService.eliminar(idOperaria);
        return ResponseEntity.noContent().build();
    }
}