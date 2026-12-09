package com.tallerflow.repository;

import com.tallerflow.model.EnvioSatelite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnvioSateliteRepository extends JpaRepository<EnvioSatelite, String> {
    List<EnvioSatelite> findByArchivadoOrderByFechaEnvioDesc(boolean archivado);
    boolean existsBySatelite_IdSatelite(String idSatelite);
}