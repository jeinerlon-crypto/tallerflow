package com.tallerflow.service;

import com.tallerflow.model.Satelite;
import com.tallerflow.repository.EnvioSateliteRepository;
import com.tallerflow.repository.SateliteRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SateliteService {

    private final SateliteRepository sateliteRepository;
    private final EnvioSateliteRepository envioSateliteRepository;

    public SateliteService(SateliteRepository sateliteRepository,
                            EnvioSateliteRepository envioSateliteRepository) {
        this.sateliteRepository = sateliteRepository;
        this.envioSateliteRepository = envioSateliteRepository;
    }

    public List<Satelite> listar(boolean soloActivos) {
        return soloActivos ? sateliteRepository.findByActivoTrue() : sateliteRepository.findAll();
    }

    public Satelite crear(Satelite satelite) {
        if (satelite.getNombre() == null || satelite.getNombre().isBlank()) {
            throw new RuntimeException("El nombre es obligatorio");
        }
        String nombre = satelite.getNombre().trim();
        if (sateliteRepository.existsByNombreIgnoreCase(nombre)) {
            throw new RuntimeException("Ya existe un satélite con ese nombre");
        }
        satelite.setIdSatelite(null);
        satelite.setNombre(nombre);
        satelite.setActivo(true);
        return sateliteRepository.save(satelite);
    }

    public Satelite actualizar(String id, Satelite datos) {
        Satelite satelite = sateliteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Satélite no encontrado"));

        if (datos.getNombre() != null && !datos.getNombre().isBlank()) {
            String nombre = datos.getNombre().trim();
            if (!nombre.equalsIgnoreCase(satelite.getNombre())
                    && sateliteRepository.existsByNombreIgnoreCase(nombre)) {
                throw new RuntimeException("Ya existe un satélite con ese nombre");
            }
            satelite.setNombre(nombre);
        }
        satelite.setTelefono(datos.getTelefono());
        if (datos.getActivo() != null) {
            satelite.setActivo(datos.getActivo());
        }
        return sateliteRepository.save(satelite);
    }

    // Solo se puede borrar un satélite que nunca ha tenido envíos (ningún historial que perder).
    // Si ya tiene envíos registrados, se pide desactivarlo en vez de borrarlo, para no
    // romper el historial de esos envíos (que sí deben conservarse).
    public void eliminar(String id) {
        Satelite satelite = sateliteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Satélite no encontrado"));
        if (envioSateliteRepository.existsBySatelite_IdSatelite(id)) {
            throw new RuntimeException(
                    satelite.getNombre() + " ya tiene envíos registrados; no se puede eliminar sin perder ese historial. Desactívalo en su lugar.");
        }
        sateliteRepository.delete(satelite);
    }
}