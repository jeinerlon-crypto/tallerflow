package com.tallerflow.repository;

import com.tallerflow.model.DetallePedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DetallePedidoRepository extends JpaRepository<DetallePedido, String> {
    List<DetallePedido> findByEstado(String estado);

    long countByPedido_IdPedido(String idPedido);
}