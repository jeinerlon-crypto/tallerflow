package com.tallerflow.repository;

import com.tallerflow.model.RegistroCorte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RegistroCorteRepository extends JpaRepository<RegistroCorte, String> {
    List<RegistroCorte> findAllByOrderByFechaDesc();
}
