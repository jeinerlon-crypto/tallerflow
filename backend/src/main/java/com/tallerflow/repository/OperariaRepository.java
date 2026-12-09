package com.tallerflow.repository;

import com.tallerflow.model.Operaria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OperariaRepository extends JpaRepository<Operaria, String> {
    List<Operaria> findAllByOrderByNombreAsc();
}
