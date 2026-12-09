package com.tallerflow.service;

import com.tallerflow.model.*;
import com.tallerflow.repository.EnvioSateliteRepository;
import com.tallerflow.repository.ProductoRepository;
import com.tallerflow.repository.SateliteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class EnvioSateliteService {

    private final EnvioSateliteRepository envioRepository;
    private final SateliteRepository sateliteRepository;
    private final ProductoRepository productoRepository;

    public EnvioSateliteService(EnvioSateliteRepository envioRepository,
                                SateliteRepository sateliteRepository,
                                ProductoRepository productoRepository) {
        this.envioRepository = envioRepository;
        this.sateliteRepository = sateliteRepository;
        this.productoRepository = productoRepository;
    }

    public List<EnvioSatelite> listar(boolean archivado) {
        return envioRepository.findByArchivadoOrderByFechaEnvioDesc(archivado);
    }

    @Transactional
    public EnvioSatelite crear(EnvioSatelite envio) {
        if (envio.getSatelite() == null || envio.getSatelite().getIdSatelite() == null) {
            throw new RuntimeException("Debes indicar el satélite");
        }
        if (envio.getLineas() == null || envio.getLineas().isEmpty()) {
            throw new RuntimeException("El envío debe tener al menos un producto");
        }

        Satelite satelite = sateliteRepository.findById(envio.getSatelite().getIdSatelite())
                .orElseThrow(() -> new RuntimeException("Satélite no encontrado"));
        if (Boolean.FALSE.equals(satelite.getActivo())) {
            throw new RuntimeException("El satélite está inactivo");
        }

        envio.setIdEnvioSatelite(null);
        envio.setSatelite(satelite);
        envio.setArchivado(false);
        if (envio.getFechaEnvio() == null) {
            envio.setFechaEnvio(LocalDate.now());
        }

        for (LineaEnvioSatelite linea : envio.getLineas()) {
            if (linea.getProducto() == null || linea.getProducto().getIdProducto() == null) {
                throw new RuntimeException("Cada línea debe tener un producto");
            }
            if (linea.getReferencia() == null || linea.getReferencia().isBlank()) {
                throw new RuntimeException("Falta la descripción de un producto");
            }
            if (linea.getCantidad() == null || linea.getCantidad() <= 0) {
                throw new RuntimeException("La cantidad debe ser mayor a 0 en cada línea");
            }
            Producto producto = productoRepository.findById(linea.getProducto().getIdProducto())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

            linea.setIdLineaEnvio(null);
            linea.setProducto(producto);
            linea.setEstado(EstadoEnvio.ENVIADO);
            linea.setCantidadRecibida(null);
            linea.setFechaRecepcion(null);
            linea.setDetalleNovedad(null);
            linea.setRecibidoPor(null);
            linea.setEnvioSatelite(envio);
        }

        return envioRepository.save(envio);
    }

    @Transactional
    public EnvioSatelite recibirLinea(String idEnvio, String idLinea, Integer cantidadRecibida,
                                       String detalleNovedad, String recibidoPor) {
        EnvioSatelite envio = envioRepository.findById(idEnvio)
                .orElseThrow(() -> new RuntimeException("Envío no encontrado"));

        LineaEnvioSatelite linea = envio.getLineas().stream()
                .filter(l -> l.getIdLineaEnvio().equals(idLinea))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("El producto no pertenece a este envío"));

        if (linea.getEstado() == EstadoEnvio.RECIBIDO) {
            throw new RuntimeException("Este producto ya fue recibido completo");
        }
        if (cantidadRecibida == null || cantidadRecibida < 0) {
            throw new RuntimeException("La cantidad recibida no es válida");
        }
        if (cantidadRecibida > linea.getCantidad()) {
            throw new RuntimeException(
                    "La cantidad recibida no puede ser mayor a la enviada (" + linea.getCantidad() + ")");
        }

        String detalle = (detalleNovedad == null || detalleNovedad.isBlank()) ? null : detalleNovedad.trim();

        linea.setCantidadRecibida(cantidadRecibida);
        linea.setFechaRecepcion(LocalDate.now());
        linea.setRecibidoPor(recibidoPor);
        linea.setDetalleNovedad(detalle);

        boolean completa = cantidadRecibida.intValue() == linea.getCantidad().intValue();
        linea.setEstado(completa && detalle == null ? EstadoEnvio.RECIBIDO : EstadoEnvio.NOVEDAD);

        return envioRepository.save(envio);
    }

    @Transactional
    public int archivarRecibidos() {
        List<EnvioSatelite> pendientes = envioRepository.findByArchivadoOrderByFechaEnvioDesc(false);
        int contador = 0;
        for (EnvioSatelite envio : pendientes) {
            boolean todasRecibidas = envio.getLineas().stream()
                    .allMatch(l -> l.getEstado() == EstadoEnvio.RECIBIDO);
            if (todasRecibidas) {
                envio.setArchivado(true);
                contador++;
            }
        }
        envioRepository.saveAll(pendientes);
        return contador;
    }

    @Transactional
    public EnvioSatelite actualizar(String idEnvio, EnvioSatelite envioActualizado) {
        // 1. Encontrar el envío original
        EnvioSatelite envioExistente = envioRepository.findById(idEnvio)
                .orElseThrow(() -> new RuntimeException("Envío no encontrado"));

        // 2. Seguridad: No permitir editar si ya hay productos recibidos o con novedad
        boolean tieneRecepciones = envioExistente.getLineas().stream()
                .anyMatch(l -> l.getEstado() != EstadoEnvio.ENVIADO);
        if (tieneRecepciones) {
            throw new RuntimeException("No se puede editar un envío que ya tiene productos procesados.");
        }

        // 3. Validar el satélite destino
        if (envioActualizado.getSatelite() == null || envioActualizado.getSatelite().getIdSatelite() == null) {
            throw new RuntimeException("Debes indicar el satélite");
        }
        Satelite satelite = sateliteRepository.findById(envioActualizado.getSatelite().getIdSatelite())
                .orElseThrow(() -> new RuntimeException("Satélite no encontrado"));
        if (Boolean.FALSE.equals(satelite.getActivo())) {
            throw new RuntimeException("El satélite seleccionado está inactivo");
        }

        // 4. Actualizar datos de cabecera
        envioExistente.setSatelite(satelite);
        envioExistente.setObservaciones(envioActualizado.getObservaciones());

        // 5. Validar y actualizar las líneas (productos)
        if (envioActualizado.getLineas() == null || envioActualizado.getLineas().isEmpty()) {
            throw new RuntimeException("El envío debe tener al menos un producto");
        }

        // Vaciamos las líneas viejas para que Hibernate las elimine de la base de datos
        envioExistente.getLineas().clear();

        // Agregamos las nuevas líneas con sus respectivas validaciones
        for (LineaEnvioSatelite linea : envioActualizado.getLineas()) {
            if (linea.getProducto() == null || linea.getProducto().getIdProducto() == null) {
                throw new RuntimeException("Cada línea debe tener un producto");
            }
            if (linea.getCantidad() == null || linea.getCantidad() <= 0) {
                throw new RuntimeException("La cantidad debe ser mayor a 0 en cada línea");
            }
            Producto producto = productoRepository.findById(linea.getProducto().getIdProducto())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

            linea.setIdLineaEnvio(null); // Generar nuevo ID
            linea.setProducto(producto);
            linea.setEstado(EstadoEnvio.ENVIADO); // Forzar estado inicial
            linea.setCantidadRecibida(null);
            linea.setFechaRecepcion(null);
            linea.setDetalleNovedad(null);
            linea.setRecibidoPor(null);
            linea.setEnvioSatelite(envioExistente); // Conectar con el envío padre

            envioExistente.getLineas().add(linea);
        }

        return envioRepository.save(envioExistente);
    }

    @Transactional
    public void eliminar(String idEnvio) {
        EnvioSatelite envioExistente = envioRepository.findById(idEnvio)
                .orElseThrow(() -> new RuntimeException("Envío no encontrado"));

        boolean tieneRecepciones = envioExistente.getLineas().stream()
                .anyMatch(l -> l.getEstado() != EstadoEnvio.ENVIADO);
        if (tieneRecepciones) {
            throw new RuntimeException("No se puede eliminar un envío que ya tiene productos procesados.");
        }

        envioRepository.delete(envioExistente);
    }
}
