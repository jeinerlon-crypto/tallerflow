package com.tallerflow.service;

import com.tallerflow.model.Material;
import com.tallerflow.repository.MaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MaterialService {

    @Autowired
    private MaterialRepository materialRepository;

    public List<Material> listarMateriales() {
        return materialRepository.findAll();
    }

    public Optional<Material> obtenerMaterialPorId(String id) {
        return materialRepository.findById(id);
    }

    public Material guardarMaterial(Material material) {
        return materialRepository.save(material);
    }

    public Material actualizarMaterial(String id, Material materialDetalles) {
        return materialRepository.findById(id).map(material -> {
            material.setCategoria(materialDetalles.getCategoria());
            material.setTipoTela(materialDetalles.getTipoTela());
            material.setAnchoRollo(materialDetalles.getAnchoRollo());
            return materialRepository.save(material);
        }).orElseGet(() -> {
            materialDetalles.setIdMaterial(id);
            return materialRepository.save(materialDetalles);
        });
    }

    public void eliminarMaterial(String id) {
        materialRepository.deleteById(id);
    }
}