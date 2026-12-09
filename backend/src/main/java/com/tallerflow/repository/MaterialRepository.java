package com.tallerflow.repository;

import com.tallerflow.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MaterialRepository extends JpaRepository<Material, String> {

    Optional<Material> findById(String id);

    void deleteById(String id);
}