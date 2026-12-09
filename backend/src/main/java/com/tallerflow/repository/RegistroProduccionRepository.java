package com.tallerflow.repository;

import com.tallerflow.model.RegistroProduccion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RegistroProduccionRepository extends JpaRepository<RegistroProduccion, Long> {
}