package com.tallerflow.config;

import com.tallerflow.model.Producto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@org.springframework.core.annotation.Order(1)
public class DataInitializer implements CommandLineRunner {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public void run(String... args) throws Exception {

        // Los productos de pedidos se cargan desde la base de datos (o desde DemoDataInitializer en la demo).

        // Inicializar Bolsas e Insumos Exclusivos de Satélites (Independiente)
        Long countBolsas = entityManager.createQuery(
            "SELECT COUNT(p) FROM Producto p WHERE p.tipoProducto = 'Satelites'", Long.class)
            .getSingleResult();

        if (countBolsas == 0) {
            crearProductoBase("Bolsa mediana / fuelle 10", "Satelites", null);
            crearProductoBase("Bolsa pequeña / fuelle 10", "Satelites", null);
            crearProductoBase("Bolsa protector blanca / fuelle 7", "Satelites", null);
            crearProductoBase("Bolsa estuche", "Satelites", null);
            crearProductoBase("Bolsa para lavadora", "Satelites", null);
            crearProductoBase("Bolsa Terry", "Satelites", null);
            crearProductoBase("Bolsa estuche 2x2", "Satelites", null);

            System.out.println(">>> ¡Bolsas e insumos de satélites inicializados correctamente!");
        }
    }

    private void crearProductoBase(String descripcion, String tipo, com.tallerflow.model.Material material) {
        Producto producto = new Producto();
        producto.setDescripcionProducto(descripcion);
        producto.setTipoProducto(tipo);
        producto.setMaterial(material);
        entityManager.persist(producto);
    }
}