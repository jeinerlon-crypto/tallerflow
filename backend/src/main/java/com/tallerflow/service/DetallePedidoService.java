package com.tallerflow.service;

import com.tallerflow.model.DetallePedido;
import com.tallerflow.model.Producto;
import com.tallerflow.repository.DetallePedidoRepository;
import com.tallerflow.repository.PedidoRepository;
import com.tallerflow.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.List;

@Service
public class DetallePedidoService {

    @Autowired
    private DetallePedidoRepository detallePedidoRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    public List<DetallePedido> listarDetalles() {
        return detallePedidoRepository.findAll();
    }

    public DetallePedido obtenerDetallePorId(String id) {
        return detallePedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Detalle de pedido no encontrado con ID: " + id));
    }

    public DetallePedido guardarDetalle(DetallePedido detalle) {
        if (detalle.getProducto() == null || detalle.getProducto().getIdProducto() == null) {
            throw new RuntimeException("El detalle debe estar asociado a un producto válido.");
        }
        if (detalle.getCantidad() == null || detalle.getCantidad() <= 0) {
            throw new RuntimeException("La cantidad del producto debe ser mayor a cero.");
        }
        return detallePedidoRepository.save(detalle);
    }

    public DetallePedido actualizarDetalle(String id, DetallePedido detalleDetalles) {
        return detallePedidoRepository.findById(id).map(detalle -> {
            detalle.setProducto(detalleDetalles.getProducto());
            detalle.setCantidad(detalleDetalles.getCantidad());
            detalle.setAnchoPersonalizado(detalleDetalles.getAnchoPersonalizado());
            detalle.setLargoPersonalizado(detalleDetalles.getLargoPersonalizado());
            detalle.setAlturaPersonalizada(detalleDetalles.getAlturaPersonalizada());
            detalle.setEstado(detalleDetalles.getEstado());
            detalle.setMesaCorte(detalleDetalles.getMesaCorte());
            detalle.setCortado(detalleDetalles.getCortado());
            detalle.setFechaCortado(detalleDetalles.getFechaCortado());
            detalle.setUsuarioCortado(detalleDetalles.getUsuarioCortado());
            detalle.setFechaEnviadoProduccion(detalleDetalles.getFechaEnviadoProduccion());
            detalle.setUsuarioEnviadoProduccion(detalleDetalles.getUsuarioEnviadoProduccion());
            return detallePedidoRepository.save(detalle);
        }).orElseGet(() -> {
            detalleDetalles.setIdDetalle(id);
            return detallePedidoRepository.save(detalleDetalles);
        });
    }

    public List<DetallePedido> listarArchivados() {
        return detallePedidoRepository.findByEstado("archivado");
    }

    public void actualizarDetalleConPayload(String id, Map<String, Object> payload) {
        DetallePedido detalle = detallePedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Detalle no encontrado"));

        if (payload.containsKey("estado")) {
            String nuevoEstado = (String) payload.get("estado");
            detalle.setEstado(nuevoEstado);
            LocalDateTime ahora = LocalDateTime.now();
            String usuario = (String) payload.get("usuario");

            if ("corte".equals(nuevoEstado)) {
                detalle.setFechaRecibidoCorte(ahora);
                detalle.setUsuarioRecibidoCorte(usuario);
            } else if ("produccion".equals(nuevoEstado)) {
                detalle.setFechaEnviadoProduccion(ahora);
                detalle.setUsuarioEnviadoProduccion(usuario);
                detalle.setFechaRecibidoProduccion(ahora);
                detalle.setUsuarioRecibidoProduccion(usuario);
            } else if ("despachado".equals(nuevoEstado)) {
                detalle.setFechaProducido(ahora);
                detalle.setUsuarioProducido(usuario);
                detalle.setFechaRecibidoDespacho(ahora);
                detalle.setUsuarioRecibidoDespacho(usuario);
            } else if ("listo".equals(nuevoEstado)) {
                detalle.setFechaDespachado(ahora);
                detalle.setUsuarioDespachado(usuario);
            }
        }

        if (payload.containsKey("mesaCorte")) {
            detalle.setMesaCorte((String) payload.get("mesaCorte"));
        }

        if (payload.containsKey("cortado")) {
            detalle.setCortado((Boolean) payload.get("cortado"));
        }
        if (payload.containsKey("fechaCortado")) {
            String fechaStr = (String) payload.get("fechaCortado");
            detalle.setFechaCortado(OffsetDateTime.parse(fechaStr).toLocalDateTime());
        }
        if (payload.containsKey("usuarioCortado")) {
            detalle.setUsuarioCortado((String) payload.get("usuarioCortado"));
        }

        if (payload.containsKey("cantidad")) {
            Object valor = payload.get("cantidad");
            Integer cantidad = (valor instanceof Number)
                    ? ((Number) valor).intValue()
                    : Integer.parseInt(valor.toString());
            if (cantidad == null || cantidad <= 0) {
                throw new RuntimeException("La cantidad debe ser mayor a cero");
            }
            detalle.setCantidad(cantidad);
        }

        // NUEVO: estos cuatro campos los manda el modal de edición ("rearmar el ítem")
        // y antes se ignoraban en silencio, por lo que nada de esto se guardaba de verdad.
        if (payload.containsKey("referencia")) {
            detalle.setReferencia((String) payload.get("referencia"));
        }
        if (payload.containsKey("anchoPersonalizado")) {
            detalle.setAnchoPersonalizado(numeroODesde(payload.get("anchoPersonalizado")));
        }
        if (payload.containsKey("largoPersonalizado")) {
            detalle.setLargoPersonalizado(numeroODesde(payload.get("largoPersonalizado")));
        }
        if (payload.containsKey("alturaPersonalizada")) {
            detalle.setAlturaPersonalizada(numeroODesde(payload.get("alturaPersonalizada")));
        }
        if (payload.containsKey("idProducto")) {
            String idProducto = (String) payload.get("idProducto");
            if (idProducto != null && !idProducto.isBlank()) {
                Producto producto = productoRepository.findById(idProducto)
                        .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
                detalle.setProducto(producto);
            }
        }

        detallePedidoRepository.save(detalle);
    }

    private Double numeroODesde(Object valor) {
        if (valor == null) return null;
        if (valor instanceof Number) return ((Number) valor).doubleValue();
        String texto = valor.toString();
        return texto.isBlank() ? null : Double.parseDouble(texto);
    }

    public void cambiarEstado(String id, Map<String, Object> payload) {
        String nuevoEstado = (String) payload.get("estado");
        String usuario = (String) payload.get("usuario");

        DetallePedido detalle = detallePedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Detalle no encontrado"));

        detalle.setEstado(nuevoEstado);
        LocalDateTime ahora = LocalDateTime.now();

        if ("corte".equals(nuevoEstado)) {
            detalle.setFechaRecibidoCorte(ahora);
            detalle.setUsuarioRecibidoCorte(usuario);
        } else if ("produccion".equals(nuevoEstado)) {
            detalle.setFechaEnviadoProduccion(ahora);
            detalle.setUsuarioEnviadoProduccion(usuario);
            detalle.setFechaRecibidoProduccion(ahora);
            detalle.setUsuarioRecibidoProduccion(usuario);
        } else if ("despachado".equals(nuevoEstado)) {
            detalle.setFechaProducido(ahora);
            detalle.setUsuarioProducido(usuario);
            detalle.setFechaRecibidoDespacho(ahora);
            detalle.setUsuarioRecibidoDespacho(usuario);
        } else if ("listo".equals(nuevoEstado)) {
            detalle.setFechaDespachado(ahora);
            detalle.setUsuarioDespachado(usuario);
        }

        detallePedidoRepository.save(detalle);
    }

    @Transactional
    public void eliminarDetalle(String id) {
        DetallePedido detalle = detallePedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Detalle no encontrado"));

        String idPedido = (detalle.getPedido() != null) ? detalle.getPedido().getIdPedido() : null;

        detallePedidoRepository.deleteById(id);

        if (idPedido != null) {
            long restantes = detallePedidoRepository.countByPedido_IdPedido(idPedido);
            if (restantes == 0) {
                pedidoRepository.deleteById(idPedido);
            }
        }
    }
}