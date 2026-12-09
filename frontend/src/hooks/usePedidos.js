import { useState, useEffect, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import toast from "react-hot-toast"; // 👈 1. Importación agregada
import { productosMock, materialesMock } from "../data/mockData";
import { apiFetch } from "../services/apiFetch";

// Antes hacía res.json() aunque la respuesta fuera un error: con un 401 guardaba
// {error: "..."} como si fuera la lista de pedidos y el tablero se rompía al hacer .map
const leerJson = (url) =>
  apiFetch(url).then((res) => {
    if (!res.ok) throw new Error(`Error ${res.status} en ${url}`);
    return res.json();
  });

export function usePedidos(apiBase, usuario) {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [cargando, setCargando] = useState(false);
  const hayUsuario = Boolean(usuario);

  const cargarDatos = useCallback(() => {
    leerJson(`${apiBase}/api/pedidos`)
      .then(setPedidos)
      .catch((err) => console.error("Error al cargar pedidos", err));

    leerJson(`${apiBase}/api/clientes`)
      .then(setClientes)
      .catch((err) => console.error("Error al cargar clientes", err));

    leerJson(`${apiBase}/api/productos`)
      .then((data) => setProductos(data.length > 0 ? data : productosMock))
      .catch((err) => {
        console.error("Error al cargar productos", err);
        setProductos(productosMock);
      });

    leerJson(`${apiBase}/api/materiales`)
      .then((data) => setMateriales(data.length > 0 ? data : materialesMock))
      .catch((err) => {
        console.error("Error al cargar materiales", err);
        setMateriales(materialesMock);
      });
  }, [apiBase]);

  useEffect(() => {
    if (hayUsuario) cargarDatos();
  }, [hayUsuario, cargarDatos]);

  useEffect(() => {
    if (!hayUsuario) return;

    const stomp = new Client({
      webSocketFactory: () => new SockJS(`${apiBase}/ws-pedidos`),
      reconnectDelay: 5000,
      onConnect: () => {
        stomp.subscribe("/topic/nuevos-pedidos", (mensaje) => {
          const nuevo = JSON.parse(mensaje.body);
          setPedidos((actuales) =>
            nuevo.idPedido && actuales.some((p) => p.idPedido === nuevo.idPedido)
              ? actuales 
              : [nuevo, ...actuales],
          );
        });
      },
    });

    stomp.activate();
    return () => stomp.deactivate();
  }, [apiBase, hayUsuario]);

  const crearPedido = (datosForm) => {
    setCargando(true);
    const nuevoPedido = {
      fechaOrden: new Date().toISOString().split("T")[0],
      cliente: {
        idCliente: datosForm.idClienteSeleccionado || null,
        nombreCliente: datosForm.nombreCliente || "",
        apellidoCliente: datosForm.apellidoCliente || "",
        telefono: datosForm.telefono || "",
      },
      detallesPedido: datosForm.detallesPedido,
    };

    apiFetch(`${apiBase}/api/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoPedido),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Error al registrar el pedido");
        }
        return res.json();
      })
      .then(() => {
        cargarDatos();
        toast.success("¡Pedido creado con éxito!");
      })
      .catch((err) => {
        console.error("Error al crear el pedido:", err);
        toast.error(err.message || "Error al crear el pedido"); // 👈 2. Corregido a toast.error
      })
      .finally(() => setCargando(false));
  };

  const cambiarEstadoDetalle = (idDetalle, nuevoEstado, datosExtra = {}) => {
    apiFetch(`${apiBase}/api/detalles-pedido/${idDetalle}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        estado: nuevoEstado,
        usuario: usuario?.username || "admin",
        ...datosExtra,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error en la actualización");
        return res.json();
      })
      .then(() => cargarDatos())
      .catch((err) =>
        console.error("Error al actualizar estado del detalle:", err),
      );
  };

  const eliminarDetalle = (idDetalle) => {
    apiFetch(`${apiBase}/api/detalles-pedido/${idDetalle}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error al eliminar el ítem");
        toast.success("Ítem eliminado correctamente"); // 👈 3. Agregado éxito
        cargarDatos(); 
      })
      .catch((err) => {
        console.error("Error eliminando detalle:", err);
        toast.error("Hubo un problema al eliminar el ítem."); // 👈 2. Corregido a toast.error
      });
  };

  return {
    pedidos,
    clientes,
    setClientes,
    productos,
    materiales,
    cargando,
    cargarDatos,
    crearPedido,
    cambiarEstadoDetalle,
    eliminarDetalle,
  };
}