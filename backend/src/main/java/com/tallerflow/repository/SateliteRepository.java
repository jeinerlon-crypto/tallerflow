package com.tallerflow.repository;

import com.tallerflow.model.Satelite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SateliteRepository extends JpaRepository<Satelite, String> {
    List<Satelite> findByActivoTrue();
    boolean existsByNombreIgnoreCase(String nombre);
}
