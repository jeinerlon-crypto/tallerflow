package com.tallerflow.repository;

import com.tallerflow.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, String> {

    List<Producto> findByMaterial_IdMaterial(String idMaterial);

    // 👇 Agrega esta línea para que el repositorio reconozca la búsqueda por tipo de producto
    List<Producto> findByTipoProducto(String tipoProducto);
}