package com.tallerflow.config;

import com.tallerflow.model.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Carga datos de ejemplo (inventados) para probar el sistema sin configurar nada.
 * Solo corre si la variable CARGAR_DATOS_DEMO=true y la base no tiene usuarios.
 *
 * Usuarios de prueba (contraseña de todos: demo1234):
 *   admin, corte, produccion, despacho
 */
@Component
@Order(2)
public class DemoDataInitializer implements CommandLineRunner {

    private static final String CLAVE_DEMO = "demo1234";

    @PersistenceContext
    private EntityManager em;

    private final PasswordEncoder passwordEncoder;
    private final boolean cargarDatos;

    public DemoDataInitializer(PasswordEncoder passwordEncoder,
                               @Value("${app.demo.cargar-datos:false}") boolean cargarDatos) {
        this.passwordEncoder = passwordEncoder;
        this.cargarDatos = cargarDatos;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!cargarDatos) return;

        Long usuarios = em.createQuery("SELECT COUNT(u) FROM Usuario u", Long.class).getSingleResult();
        if (usuarios > 0) return; // la base ya tiene datos: no tocar nada

        crearUsuario("admin", "ADMIN");
        crearUsuario("corte", "CORTE");
        crearUsuario("produccion", "PRODUCCION");
        crearUsuario("despacho", "DESPACHO");

        // --- Materiales (medidas de rollo en metros) ---
        Material sintelita  = material("Plásticos", "Sintelita", null, 1.50);
        Material namur      = material("Plásticos", "Namur", null, 1.60);
        Material antifluido = material("Antifluidos", "Antifluido", null, 1.50);
        Material terry      = material("Antifluidos", "Terry Toalla", null, 2.20);
        Material acolchado  = material("Acolchados", "Acolchado", "Estampado", 2.20);
        Material primavera  = material("Otros", "Primavera", null, 1.50);
        Material microfibra = material("Telas Lisas", "Microfibra", null, 2.40);

        // --- Productos base (medidas en metros) ---
        Producto protector = producto("Protector de colchón", "Protector", antifluido, 1.40, 1.90, 0.30);
        Producto estuche   = producto("Estuche para colchón", "Estuche", sintelita, 1.40, 1.90, 0.30);
        Producto lavadora  = producto("Forro para lavadora", "Forro Lavadora", primavera, null, null, null);
        producto("Protector acolchado", "Protector", acolchado, 1.60, 1.90, 0.30);
        producto("Estuche impermeable", "Estuche", namur, 1.00, 1.90, 0.25);
        producto("Otros productos", "Otros", microfibra, null, null, null);
        producto("Protector toalla", "Protector", terry, 1.20, 1.90, 0.30);

        // --- Clientes inventados ---
        Cliente hotel    = cliente("Hotel", "Las Palmas", "3000000001");
        Cliente clinica  = cliente("Clínica", "San Rafael", "3000000002");
        Cliente laura    = cliente("Laura", "Gómez", "3000000003");
        Cliente carlos   = cliente("Carlos", "Ramírez", "3000000004");
        Cliente almacen  = cliente("Almacén", "El Descanso", "3000000005");

        LocalDate hoy = LocalDate.now();
        LocalDateTime ahora = LocalDateTime.now();

        // Pedidos repartidos por las columnas del tablero
        pedido(hotel, hoy, "Entregar antes del viernes",
                detalle(protector, 20, "20 Protector - Antifluido - 1.40 x 1.90 (Doble)", "nuevo", null, ahora),
                detalle(estuche, 10, "10 Estuche - Sintelita - 1.40 x 1.90 (Doble)", "corte", null, ahora));
        pedido(clinica, hoy.minusDays(1), "Pedido institucional, empacar por unidad",
                detalle(estuche, 35, "35 Estuche - Sintelita - 1.00 x 1.90 (Sencillo)", "produccion", "Mesa 2", ahora.minusHours(5)));
        pedido(laura, hoy.minusDays(1), null,
                detalle(lavadora, 1, "1 Forro Lavadora - Primavera - Modelo: Digital 29-30 lb | Color: Gris", "despachado", null, ahora.minusHours(3)));
        pedido(carlos, hoy.minusDays(2), "Cliente recoge en el taller",
                detalle(protector, 2, "2 Protector - Antifluido - 1.60 x 1.90 (Queen)", "listo", "Mesa 1", ahora.minusDays(1)));
        pedido(almacen, hoy, "Sobremedida, confirmar alto con el cliente",
                detalle(protector, 4, "4 Protector - Antifluido - 150 x 200 x 35 cm", "nuevo", null, ahora),
                detalle(estuche, 6, "6 Estuche - Sintelita - 1.20 x 1.90 (Semidoble)", "corte", null, ahora.minusHours(1)));

        // --- Operarias y satélites inventados ---
        for (String nombre : List.of("Operaria Ana", "Operaria Rosa", "Operaria Marta")) {
            Operaria o = new Operaria();
            o.setNombre(nombre);
            em.persist(o);
        }
        for (String nombre : List.of("Satélite Norte", "Satélite Centro")) {
            Satelite s = new Satelite();
            s.setNombre(nombre);
            s.setTelefono("3000000099");
            s.setActivo(true);
            em.persist(s);
        }

        System.out.println(">>> Datos de demo cargados. Usuario: admin / " + CLAVE_DEMO);
    }

    private void crearUsuario(String username, String rol) {
        Usuario u = new Usuario();
        u.setUsername(username);
        u.setPassword(passwordEncoder.encode(CLAVE_DEMO));
        u.setRol(rol);
        em.persist(u);
    }

    private Material material(String categoria, String tipoTela, String subtipo, Double anchoRollo) {
        Material m = new Material();
        m.setCategoria(categoria);
        m.setTipoTela(tipoTela);
        m.setSubtipoMaterial(subtipo);
        m.setAnchoRollo(anchoRollo);
        em.persist(m);
        return m;
    }

    private Producto producto(String descripcion, String tipo, Material material,
                              Double ancho, Double largo, Double alto) {
        Producto p = new Producto();
        p.setDescripcionProducto(descripcion);
        p.setTipoProducto(tipo);
        p.setMaterial(material);
        p.setAnchoEstandar(ancho);
        p.setLargoEstandar(largo);
        p.setAlturaEstandar(alto);
        em.persist(p);
        return p;
    }

    private Cliente cliente(String nombre, String apellido, String telefono) {
        Cliente c = new Cliente();
        c.setNombreCliente(nombre);
        c.setApellidoCliente(apellido);
        c.setTelefono(telefono);
        em.persist(c);
        return c;
    }

    private DetallePedido detalle(Producto producto, int cantidad, String referencia,
                                  String estado, String mesa, LocalDateTime fecha) {
        DetallePedido d = new DetallePedido();
        d.setProducto(producto);
        d.setCantidad(cantidad);
        d.setReferencia(referencia);
        d.setEstado(estado);
        d.setMesaCorte(mesa);
        // Historial de quién movió el ítem, para que se vea en la tarjeta
        switch (estado) {
            case "corte" -> { d.setFechaRecibidoCorte(fecha); d.setUsuarioRecibidoCorte("admin"); }
            case "produccion" -> {
                d.setFechaRecibidoCorte(fecha.minusHours(2)); d.setUsuarioRecibidoCorte("admin");
                d.setFechaEnviadoProduccion(fecha); d.setUsuarioEnviadoProduccion("corte");
                d.setCortado(true);
            }
            case "despachado" -> { d.setFechaRecibidoDespacho(fecha); d.setUsuarioRecibidoDespacho("admin"); }
            case "listo" -> {
                d.setFechaRecibidoCorte(fecha.minusHours(6)); d.setUsuarioRecibidoCorte("admin");
                d.setFechaEnviadoProduccion(fecha.minusHours(4)); d.setUsuarioEnviadoProduccion("corte");
                d.setFechaProducido(fecha); d.setUsuarioProducido("produccion");
                d.setCortado(true);
            }
            default -> { }
        }
        return d;
    }

    private void pedido(Cliente cliente, LocalDate fecha, String observaciones, DetallePedido... detalles) {
        Pedido p = new Pedido();
        p.setCliente(cliente);
        p.setFechaOrden(fecha);
        p.setObservaciones(observaciones);
        List<DetallePedido> lista = new ArrayList<>();
        for (DetallePedido d : detalles) {
            d.setPedido(p);
            lista.add(d);
        }
        p.setDetallesPedido(lista);
        em.persist(p); // cascade ALL guarda también los detalles
    }
}
