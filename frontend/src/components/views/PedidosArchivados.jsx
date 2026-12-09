import { useState } from "react";
import toast from "react-hot-toast";
import FiltroInteligente from "../common/FiltroInteligente";
import TablaBase from "../common/TablaBase";

// Quita tildes para que "estandar" encuentre "Estándar" igual que "sobremedida" encuentra "Sobremedida"
const sinTildes = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");

// Convierte un valor a una celda CSV segura (comillas si trae comas, comillas o saltos de línea)
const celdaCSV = (valor) => {
  const texto = String(valor ?? "");
  return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
};

const descargarCSV = (nombreArchivo, encabezados, filas) => {
  const contenido = [encabezados, ...filas].map((fila) => fila.map(celdaCSV).join(",")).join("\n");
  const blob = new Blob(["﻿" + contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
};

export default function PedidosArchivados({ pedidos, eliminarDetalle }) {
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroMesa, setFiltroMesa] = useState("todas");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [seleccionados, setSeleccionados] = useState(() => new Set());
  const [procesando, setProcesando] = useState(false);

  const itemsArchivados = pedidos
    .flatMap((p) =>
      (p.detallesPedido || [])
        .filter((d) => d.estado === "archivado")
        .map((d) => ({ ...d, pedidoPadre: p }))
    )
    .filter((item) => {
      const p = item.pedidoPadre || {};
      const textoLower = sinTildes(busquedaTexto.toLowerCase());
      const esSobremedida = item.anchoPersonalizado != null;

      const idCompleto = p.idPedido?.toString() || "";
      const idCorto = idCompleto.substring(0, 4);
      const coincideId = idCompleto.includes(textoLower) || idCorto.includes(textoLower);

      const coincideFecha = p.fechaOrden?.includes(textoLower);
      const clienteNombre = `${p.cliente?.nombreCliente || ""} ${p.cliente?.apellidoCliente || ""}`.toLowerCase();
      const coincideCliente = clienteNombre.includes(textoLower);
      const descProducto = sinTildes((item.producto?.tipoProducto || "").toLowerCase());
      const coincideProd = descProducto.includes(textoLower);
      const coincideReferencia = sinTildes((item.referencia || "").toLowerCase()).includes(textoLower);
      // La columna "Medida" muestra Sobremedida/Estándar como texto derivado, no guardado;
      // para que el buscador encuentre lo mismo que ve en la tabla, se compara aquí también.
      const coincideMedida =
        (esSobremedida && "sobremedida".includes(textoLower)) ||
        (!esSobremedida && "estandar".includes(textoLower));

      const coincideMesa = filtroMesa === "todas" || item.mesaCorte === filtroMesa;
      const coincideTexto = !busquedaTexto || coincideId || coincideFecha || coincideCliente || coincideProd || coincideReferencia || coincideMedida;

      const fechaPedido = p.fechaOrden;
      const cumpleFechaInicio = !fechaInicio || (fechaPedido && fechaPedido >= fechaInicio);
      const cumpleFechaFin = !fechaFin || (fechaPedido && fechaPedido <= fechaFin);

      return coincideMesa && coincideTexto && cumpleFechaInicio && cumpleFechaFin;
    });

  const idsVisibles = itemsArchivados.map((i) => i.idDetalle);
  const todosSeleccionados = idsVisibles.length > 0 && idsVisibles.every((id) => seleccionados.has(id));

  const alternarTodos = () => {
    setSeleccionados(todosSeleccionados ? new Set() : new Set(idsVisibles));
  };

  const alternarUno = (id) => {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filaParaExportar = (item) => {
    const p = item.pedidoPadre || {};
    const clienteNombre = p.cliente && (p.cliente.nombreCliente || p.cliente.apellidoCliente)
      ? `${p.cliente.nombreCliente || ""} ${p.cliente.apellidoCliente || ""}`.trim()
      : "Cliente Mostrador";
    return [
      p.idPedido ? `#${p.idPedido.toString().substring(0, 4)}` : "N/A",
      clienteNombre,
      p.fechaOrden || "N/A",
      item.producto ? item.producto.tipoProducto : "N/A",
      item.cantidad,
      item.mesaCorte || "N/A",
      item.anchoPersonalizado != null ? "Sobremedida" : "Estándar",
      item.usuarioDespacho || item.usuarioProducido || "admin",
    ];
  };

  const exportarSeleccionados = () => {
    const items = itemsArchivados.filter((i) => seleccionados.has(i.idDetalle));
    descargarCSV(
      `pedidos-archivados-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Pedido", "Cliente", "Fecha", "Producto", "Cant.", "Mesa", "Medida", "Último Responsable"],
      items.map(filaParaExportar)
    );
  };

  const eliminarSeleccionados = async () => {
    if (seleccionados.size === 0) return;
    if (!window.confirm(`¿Eliminar definitivamente ${seleccionados.size} ítem(s) archivado(s)? Esta acción no se puede deshacer.`)) return;
    setProcesando(true);
    try {
      await Promise.all(Array.from(seleccionados).map((id) => eliminarDetalle(id)));
      toast.success(`${seleccionados.size} ítem(s) eliminado(s)`);
      setSeleccionados(new Set());
    } catch (err) {
      toast.error(err.message || "Error al eliminar los ítems seleccionados");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div style={{ maxWidth: "100%", margin: "0 auto" }}>
      <h3 style={{ color: "var(--primario)", marginBottom: "15px" }}>
        📁 Historial de Ítems Archivados y Entregados
      </h3>

      <FiltroInteligente
        busquedaTexto={busquedaTexto}
        setBusquedaTexto={setBusquedaTexto}
        placeholderBusqueda="🔍 Buscar en archivados..."
        mostrarMesa={true}
        filtroMesa={filtroMesa}
        setFiltroMesa={setFiltroMesa}
        mostrarFechas={true}
        fechaInicio={fechaInicio}
        setFechaInicio={setFechaInicio}
        fechaFin={fechaFin}
        setFechaFin={setFechaFin}
        onLimpiar={() => {
          setBusquedaTexto("");
          setFiltroMesa("todas");
          setFechaInicio("");
          setFechaFin("");
        }}
      />

      {itemsArchivados.length === 0 ? (
        <p style={{ color: "#4b5563", fontStyle: "italic", background: "white", padding: "15px", borderRadius: "8px" }}>
          No se encontraron elementos archivados en este rango o con los filtros actuales.
        </p>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "10px", background: "var(--terciario)", border: "1px solid var(--borde)", borderRadius: "8px", padding: "10px 15px" }}>
            <span style={{ fontSize: "13px", color: "var(--texto)", fontWeight: "bold" }}>
              {seleccionados.size > 0 ? `${seleccionados.size} seleccionado(s)` : "Selecciona ítems para exportar o eliminar"}
            </span>
            <button onClick={exportarSeleccionados} disabled={seleccionados.size === 0} className="btn-kanban-outline" style={{ fontSize: "12px", padding: "6px 12px", opacity: seleccionados.size === 0 ? 0.5 : 1, cursor: seleccionados.size === 0 ? "not-allowed" : "pointer" }}>⬇️ Exportar a CSV</button>
            <button onClick={eliminarSeleccionados} disabled={seleccionados.size === 0 || procesando} style={{ background: seleccionados.size === 0 ? "var(--borde)" : "var(--secundario)", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold", cursor: seleccionados.size === 0 ? "not-allowed" : "pointer" }}>
              🗑️ {procesando ? "Eliminando..." : "Eliminar seleccionados"}
            </button>
          </div>

          <TablaBase encabezados={[<input key="chk-all" type="checkbox" checked={todosSeleccionados} onChange={alternarTodos} title="Seleccionar todos" />, "Pedido", "Cliente", "Fecha", "Producto", "Cant.", "Mesa", "Medida", "Último Responsable"]}>
            {itemsArchivados.map((item, index) => {
              const p = item.pedidoPadre || {};
              const clienteNombre = p.cliente && (p.cliente.nombreCliente || p.cliente.apellidoCliente)
                ? `${p.cliente.nombreCliente || ""} ${p.cliente.apellidoCliente || ""}`.trim()
                : "Cliente Mostrador";
              const prod = item.producto;
              const esSobremedida = item.anchoPersonalizado != null;

              return (
                <tr key={item.idDetalle || index} style={{ borderBottom: "1px solid #eee", background: seleccionados.has(item.idDetalle) ? "#eff6ff" : (index % 2 === 0 ? "#ffffff" : "#fcfbf9") }}>
                  <td style={{ padding: "12px 15px" }}>
                    <input type="checkbox" checked={seleccionados.has(item.idDetalle)} onChange={() => alternarUno(item.idDetalle)} />
                  </td>
                  <td style={{ padding: "12px 15px", fontWeight: "bold", color: "#111" }}>
                    #{p.idPedido ? p.idPedido.toString().substring(0, 4) : "N/A"}
                  </td>
                <td style={{ padding: "12px 15px", fontWeight: "600", color: "#111" }}>{clienteNombre}</td>
                <td style={{ padding: "12px 15px", color: "#4b5563" }}>{p.fechaOrden || "N/A"}</td>
                <td style={{ padding: "12px 15px", color: "var(--primario)", fontWeight: "bold" }}>
                  {prod ? prod.tipoProducto : "N/A"}
                </td>
                <td style={{ padding: "12px 15px", fontWeight: "bold", color: "#111" }}>{item.cantidad}</td>
                <td style={{ padding: "12px 15px" }}>
                  {item.mesaCorte ? (
                    <span style={{ background: "#e8f0ed", border: "1px solid #b2d8c9", padding: "4px 8px", borderRadius: "6px", color: "#111", fontWeight: "bold", fontSize: "11px" }}>
                      {item.mesaCorte}
                    </span>
                  ) : (
                    <span style={{ color: "#9ca3af" }}>N/A</span>
                  )}
                </td>
                <td style={{ padding: "12px 15px", color: esSobremedida ? "#d91106" : "#16a34a", fontWeight: "bold", fontSize: "12px" }}>
                  {esSobremedida ? "⚠ Sobremedida" : "✔ Estándar"}
                </td>
                <td style={{ padding: "12px 15px", color: "#4b5563", fontStyle: "italic" }}>
                  {item.usuarioDespacho || item.usuarioProducido || "admin"}
                </td>
                </tr>
              );
            })}
          </TablaBase>
        </>
      )}
    </div>
  );
}