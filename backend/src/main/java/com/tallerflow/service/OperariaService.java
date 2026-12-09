package com.tallerflow.service;

import com.tallerflow.model.Operaria;
import com.tallerflow.repository.OperariaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OperariaService {

    @Autowired
    private OperariaRepository operariaRepository;

    public List<Operaria> listar() {
        return operariaRepository.findAllByOrderByNombreAsc();
    }

    public Operaria crear(Operaria datos) {
        if (datos.getNombre() == null || datos.getNombre().isBlank()) {
            throw new RuntimeException("El nombre de la operaria es obligatorio");
        }
        Operaria nueva = new Operaria();
        nueva.setNombre(datos.getNombre().trim());
        return operariaRepository.save(nueva);
    }

    public void eliminar(String idOperaria) {
        if (!operariaRepository.existsById(idOperaria)) {
            throw new RuntimeException("Operaria no encontrada");
        }
        operariaRepository.deleteById(idOperaria);
    }
}