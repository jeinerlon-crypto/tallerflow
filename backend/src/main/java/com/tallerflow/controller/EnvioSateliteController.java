package com.tallerflow.controller;

import com.tallerflow.model.EnvioSatelite;
import com.tallerflow.service.EnvioSateliteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/envios-satelite")
@Tag(name="Gestión de Envíos a Satélites", description="Control de mercancía enviada y recibida de talleres externos")
public class EnvioSateliteController {

    private final EnvioSateliteService envioService;

    public EnvioSateliteController(EnvioSateliteService envioService) {
        this.envioService = envioService;
    }

    public record RecepcionRequest(Integer cantidadRecibida, String detalleNovedad, String recibidoPor) {}

    @Operation(summary = "Listar envíos", description = "Muestra los envíos a satélites, con opción de filtrar los archivados")
    @GetMapping
    public List<EnvioSatelite> listar(@RequestParam(defaultValue = "false") boolean archivado) {
        return envioService.listar(archivado);
    }

    @Operation(summary = "Registrar envío", description = "Crea un nuevo envío de material hacia un taller satélite")
    @PostMapping
    public ResponseEntity<EnvioSatelite> crear(@RequestBody EnvioSatelite envio) {
        return ResponseEntity.status(HttpStatus.CREATED).body(envioService.crear(envio));
    }

    @Operation(summary = "Actualizar envío completo", description = "Permite modificar el satélite, observaciones y rearmar los productos enviados, siempre y cuando no se haya recibido ninguno aún")
    @PutMapping("/{id}")
    public ResponseEntity<EnvioSatelite> actualizar(@PathVariable String id, @RequestBody EnvioSatelite envioActualizado) {
        return ResponseEntity.ok(envioService.actualizar(id, envioActualizado));
    }

    @Operation(summary = "Recibir material", description = "Registra la recepción parcial o total de una línea de envío")
    @PutMapping("/{idEnvio}/lineas/{idLinea}/recibir")
    public EnvioSatelite recibirLinea(@PathVariable String idEnvio, @PathVariable String idLinea,
            @RequestBody RecepcionRequest body) {
        return envioService.recibirLinea(idEnvio, idLinea, body.cantidadRecibida(), body.detalleNovedad(), body.recibidoPor());
    }

    @Operation(summary = "Archivar recibidos", description = "Archiva los envíos que ya fueron recibidos en su totalidad")
    @PutMapping("/archivar-recibidos")
    public Map<String, Integer> archivarRecibidos() {
        return Map.of("archivados", envioService.archivarRecibidos());
    }

    @Operation(summary = "Eliminar envío", description = "Elimina un envío completo siempre que no tenga productos recibidos")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        envioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
} 