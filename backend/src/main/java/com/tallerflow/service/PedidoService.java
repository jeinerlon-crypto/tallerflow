package com.tallerflow.service;

import com.tallerflow.model.Cliente;
import com.tallerflow.model.Pedido;
import com.tallerflow.model.Producto;
import com.tallerflow.repository.ClienteRepository;
import com.tallerflow.repository.PedidoRepository;
import com.tallerflow.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private ProductoRepository productoRepository;

    public Pedido crearPedido(Pedido pedido) {
        // 1. Gestionar el cliente: Si viene con ID lo buscamos, si viene sin ID pero con datos, lo creamos o buscamos por teléfono
        if (pedido.getCliente() != null) {
            Cliente clienteDatos = pedido.getCliente();

            if (clienteDatos.getIdCliente() != null && !clienteDatos.getIdCliente().trim().isEmpty()) {
                Cliente clienteBD = clienteRepository.findById(clienteDatos.getIdCliente())
                        .orElseThrow(() -> new RuntimeException("Cliente no encontrado con ID: " + clienteDatos.getIdCliente()));
                pedido.setCliente(clienteBD);
            } else if (clienteDatos.getTelefono() != null && !clienteDatos.getTelefono().trim().isEmpty()) {
                // 🔍 Buscamos si ya existe un cliente con este teléfono en la base de datos
                Cliente clienteExistente = clienteRepository.findByTelefono(clienteDatos.getTelefono()).orElse(null);

                if (clienteExistente != null) {
                    // Si ya existe, reutilizamos ese cliente existente
                    pedido.setCliente(clienteExistente);
                } else {
                    // Si no existe, lo creamos y guardamos por primera vez
                    Cliente nuevoCliente = clienteRepository.save(clienteDatos);
                    pedido.setCliente(nuevoCliente);
                }
            } else {
                throw new RuntimeException("Los datos del cliente son obligatorios para registrar el pedido.");
            }
        }

        // 2. Procesar los detalles del pedido y asegurar que los productos existan
        if (pedido.getDetallesPedido() != null) {
            for (com.tallerflow.model.DetallePedido detalle : pedido.getDetallesPedido()) {
                detalle.setPedido(pedido);

                // 🛡️ Blindaje extra: Validamos que el producto y su ID no sean nulos ni vacíos
                if (detalle.getProducto() != null &&
                        detalle.getProducto().getIdProducto() != null &&
                        !detalle.getProducto().getIdProducto().trim().isEmpty()) {

                    Producto productoBD = productoRepository.findById(detalle.getProducto().getIdProducto())
                            .orElseThrow(() -> new RuntimeException("Producto no encontrado en la base de datos"));
                    detalle.setProducto(productoBD);
                } else {
                    throw new RuntimeException("El producto es obligatorio para cada detalle del pedido.");
                }
            }
        }

        return pedidoRepository.save(pedido);
    }

    public List<Pedido> listarPedidos() {
        return pedidoRepository.findAll();
    }

    public Optional<Pedido> obtenerPedidoPorId(String id) {
        return pedidoRepository.findById(id);
    }

    public Pedido guardarPedido(Pedido pedido) {
        return crearPedido(pedido);
    }

    public Pedido actualizarPedido(String id, Pedido pedidoDetalles) {
        return pedidoRepository.findById(id).map(pedido -> {
            pedido.setCliente(pedidoDetalles.getCliente());
            pedido.setFechaOrden(pedidoDetalles.getFechaOrden());
            pedido.setEstado(pedidoDetalles.getEstado());
            pedido.setMesaCorte(pedidoDetalles.getMesaCorte());
            return pedidoRepository.save(pedido);
        }).orElseGet(() -> {
            pedidoDetalles.setIdPedido(id);
            return pedidoRepository.save(pedidoDetalles);
        });
    }

    public void eliminarPedido(String id) {
        pedidoRepository.deleteById(id);
    }
}