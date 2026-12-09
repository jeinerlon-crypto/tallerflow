package com.tallerflow.service;

import com.tallerflow.model.Cliente;
import com.tallerflow.repository.ClienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClienteService {

    @Autowired
    private ClienteRepository clienteRepository;

    public List<Cliente> listarClientes() {
        return clienteRepository.findAll();
    }

    public Optional<Cliente> obtenerClientePorId(String id) {
        return clienteRepository.findById(id);
    }

    public Optional<Cliente> buscarPorId(String id) {
        return clienteRepository.findById(id);
    }

    public Cliente actualizarCliente(String id, Cliente clienteDetalles) {
        return clienteRepository.findById(id).map(cliente -> {
            cliente.setNombreCliente(clienteDetalles.getNombreCliente());
            cliente.setApellidoCliente(clienteDetalles.getApellidoCliente());
            cliente.setTelefono(clienteDetalles.getTelefono());
            return clienteRepository.save(cliente);
        }).orElseGet(() -> {
            clienteDetalles.setIdCliente(id);
            return clienteRepository.save(clienteDetalles);
        });
    }

    public Cliente guardarCliente(Cliente cliente) {
        if (cliente.getNombreCliente() == null || cliente.getNombreCliente().trim().isEmpty()) {
            throw new RuntimeException("El nombre del cliente es obligatorio.");
        }
        if (cliente.getTelefono() == null || cliente.getTelefono().trim().isEmpty()) {
            throw new RuntimeException("El teléfono de contacto es obligatorio.");
        }
        return clienteRepository.save(cliente);
    }

    public void eliminarCliente(String id) {
        clienteRepository.deleteById(id);
    }
}