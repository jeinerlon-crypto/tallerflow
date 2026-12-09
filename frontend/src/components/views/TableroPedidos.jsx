import { useState } from "react";
import toast from "react-hot-toast";
import FiltroInteligente from "../common/FiltroInteligente";
import ModalEditarPedido from "../modals/ModalEditarPedido";
import { apiFetch } from "../../services/apiFetch";

const formatearHora = (f) =>
  f ? new Date(f).toLocaleString("es-CO", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" }) : "";

const FilaHistorial = ({ icono, etiqueta, usuario, fecha }) =>
  usuario ? (
    <div style={{ marginBottom: "3px", fontSize: "11px", color: "#6b7280" }}>
      {icono} <strong>{etiqueta}:</strong> {usuario}
      {fecha && <span> · {formatearHora(fecha)}</span>}
    </div>
  ) : null;

const IconoEditar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/></svg>
);
const IconoEliminar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>
);
// Mesa de corte (no silla) — tablero con patas, mismo trazo que los íconos de arriba
const IconoMesa = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.3" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
    <rect x="1.5" y="4" width="13" height="2.5" rx="0.5" />
    <line x1="2.5" y1="6.5" x2="2.5" y2="13" />
    <line x1="13.5" y1="6.5" x2="13.5" y2="13" />
  </svg>
);

export default function TableroPedidos({ pedidos, usuarioLogueado, cambiarEstadoDetalle, cargarDatos, apiBase, eliminarDetalle, productos, materiales }) {
  const [detalleEnEdicion, setDetalleEnEdicion] = useState(null);
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroMesa, setFiltroMesa] = useState("todas");

  const confirmarAccion = (mensaje, accionConfirmada, colorBoton = "#d91106", textoBoton = "Confirmar") => {
    toast((t) => (
      <div style={{ fontFamily: "inherit", display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
        <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: "#111827", textAlign: "center" }}>
          {mensaje}
        </p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "5px" }}>
          <button onClick={() => toast.dismiss(t.id)} style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #d1d5db", background: "#f9fafb", color: "#374151", cursor: "pointer", fontWeight: "bold" }}>
            Cancelar
          </button>
          <button onClick={() => { toast.dismiss(t.id); accionConfirmada(); }} style={{ padding: "8px 16px", borderRadius: "6px", border: "none", background: colorBoton, color: "white", cursor: "pointer", fontWeight: "bold" }}>
            {textoBoton}
          </button>
        </div>
      </div>
    ), { duration: Infinity, position: "top-center" });
  };

  const estadosDisponibles = [
    { key: "nuevo", label: "Nuevo" },
    { key: "despachado", label: "Despacho / Bodega" },
    { key: "corte", label: "A Corte" },
    { key: "produccion", label: "Producción" },
    { key: "listo", label: "Listo" },
  ];
  
  const rolUsuario = usuarioLogueado?.rol || "ADMIN";
  const obtenerColumnasSegunRol = () => {
    if (rolUsuario === "CORTE") return [{ key: "corte", label: "A Corte" }];
    if (rolUsuario === "PRODUCCION") return [{ key: "produccion", label: "Producción" }];
    if (rolUsuario === "DESPACHO") return [{ key: "despachado", label: "Despacho / Bodega" }];
    return estadosDisponibles;
  };

  const estados = filtroEstado === "todos" ? obtenerColumnasSegunRol() : estadosDisponibles.filter((col) => col.key === filtroEstado);
  // Sin tildes para que "estandar" encuentre "Estándar" igual que "sobremedida" encuentra "Sobremedida"
  const quitarTildes = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const textoBusquedaLower = quitarTildes(busquedaTexto.toLowerCase());

  const pedidosFiltrados = Array.isArray(pedidos)
    ? pedidos.filter((pedido) => {
        const coincideId = pedido.idPedido?.toString().includes(textoBusquedaLower);
        const coincideFecha = pedido.fechaOrden?.includes(textoBusquedaLower);
        const clienteNombre = `${pedido.cliente?.nombreCliente || ""} ${pedido.cliente?.apellidoCliente || ""}`.toLowerCase();
        const coincideCliente = clienteNombre.includes(textoBusquedaLower);
        const coincideObs = (pedido.observaciones || "").toLowerCase().includes(textoBusquedaLower);

        const coincideDetalle = pedido.detallesPedido?.some((detalle) => {
          const descProducto = quitarTildes((detalle.producto?.tipoProducto || "").toLowerCase());
          const coincideMesa = filtroMesa === "todas" || detalle.mesaCorte === filtroMesa;
          const coincideEstado = filtroEstado === "todos" || (detalle.estado || "nuevo") === filtroEstado;
          const esSobremedida = detalle.anchoPersonalizado != null;
          // "Medida Estándar" / "SOBREMEDIDA" son texto derivado que se ve en la tarjeta pero no se guarda,
          // así que se comparan aparte para que el buscador encuentre lo mismo que se ve.
          const coincideMedida =
            (esSobremedida && "sobremedida".includes(textoBusquedaLower)) ||
            (!esSobremedida && "estandar".includes(textoBusquedaLower));
          const coincideTextoProd = descProducto.includes(textoBusquedaLower) || quitarTildes((detalle.referencia || "").toLowerCase()).includes(textoBusquedaLower);
          return coincideMesa && coincideEstado && (coincideTextoProd || coincideMedida || coincideObs || coincideId || coincideCliente || coincideFecha);
        });

        const cumpleFiltroGlobalEstado = filtroEstado === "todos" || pedido.detallesPedido?.some((d) => (d.estado || "nuevo") === filtroEstado);
        const cumpleFiltroGlobalMesa = filtroMesa === "todas" || pedido.detallesPedido?.some((d) => d.mesaCorte === filtroMesa);
        return (coincideId || coincideFecha || coincideCliente || coincideDetalle) && cumpleFiltroGlobalMesa && cumpleFiltroGlobalEstado;
      })
    : [];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", minHeight: 0, overflowX: "hidden" }}>
      <FiltroInteligente 
        busquedaTexto={busquedaTexto} setBusquedaTexto={setBusquedaTexto} placeholderBusqueda="🔍 Buscar producto, material, cliente, pedido..." 
        mostrarMesa={rolUsuario === "ADMIN"} filtroMesa={filtroMesa} setFiltroMesa={setFiltroMesa} 
        mostrarEstado={rolUsuario === "ADMIN"} filtroEstado={filtroEstado} setFiltroEstado={setFiltroEstado} 
        opcionesEstado={estadosDisponibles} onLimpiar={() => { setBusquedaTexto(""); setFiltroMesa("todas"); setFiltroEstado("todos"); }} 
      />

      {/* En PC con 5 columnas (admin) se reparten en el ancho completo; en pantallas angostas
          (tablet en vertical) no caben los 210px mínimos por columna, así que en vez de
          recortarlas se habilita scroll horizontal para no perder columnas de vista */}
      <div style={{ display: estados.length === 1 ? "flex" : "grid", justifyContent: estados.length === 1 ? "center" : "normal", gridTemplateColumns: estados.length === 1 ? "none" : `repeat(${estados.length}, minmax(210px, 1fr))`, gap: "12px", width: "100%", flex: 1, minHeight: 0, overflowX: estados.length === 1 ? "hidden" : "auto" }}>
        {estados.map((col) => {
          const detallesEnColumna = pedidosFiltrados.flatMap((p) => (p.detallesPedido || []).filter((d) => {
                const coincideEstado = (d.estado || "nuevo") === col.key;
                const coincideMesa = filtroMesa === "todas" || d.mesaCorte === filtroMesa;
                return coincideEstado && coincideMesa;
              }).map((d) => ({ ...d, pedidoPadre: p }))
          );

          return (
            <div key={col.key} style={{ display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0, width: estados.length === 1 ? "100%" : undefined, maxWidth: estados.length === 1 ? "520px" : undefined }}>
              {/* Cabecera de la columna con el botón Archivar Todos integrado */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid var(--borde)", paddingBottom: "12px", marginBottom: "16px", flexShrink: 0 }}>
                <h3 style={{ color: "var(--texto)", margin: 0, fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {col.label} <span style={{ background: "var(--borde)", padding: "2px 6px", borderRadius: "10px", fontSize: "11px" }}>{detallesEnColumna.length}</span>
                </h3>
                {col.key === "listo" && detallesEnColumna.length > 0 && (
                  <button onClick={() => {
                      confirmarAccion(
                        "¿Estás seguro de que deseas archivar todos los pedidos listos?", 
                        () => {
                          const promesaArchivar = Promise.all(
                            detallesEnColumna.map((d) => apiFetch(`${apiBase}/api/detalles-pedido/${d.idDetalle}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ estado: "archivado", usuario: usuarioLogueado?.username || "admin" }) }))
                          ).then(() => cargarDatos());
                          toast.promise(promesaArchivar, { loading: 'Archivando...', success: 'Todos los pedidos archivados', error: 'Error al archivar' });
                        },
                        "#4b5563",
                        "Sí, archivar"
                      );
                    }} className="btn-kanban-outline" style={{ padding: "4px 10px", fontSize: "11px" }}>📁 Archivar Todos</button>
                )}
              </div>

              <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", paddingRight: "4px", paddingBottom: "20px" }}>
                {detallesEnColumna.map((detalle) => {
                  const p = detalle.pedidoPadre;
                  const idDetalle = detalle.idDetalle;
                  const clienteNombre = p.cliente ? `${p.cliente.nombreCliente} ${p.cliente.apellidoCliente}` : "Sin cliente";
                  const esSobremedida = detalle.anchoPersonalizado != null;

                  // LÓGICA DE LIMPIEZA INTELIGENTE:
                  // Extraemos la categoría principal limpia (ej. Estuche, Protectores, etc.)
                  // (la descripción larga del producto es texto de catálogo web, no se usa aquí)
                  const categoriaPrincipal = detalle.producto?.tipoProducto || "Producto";

                  // Limpiamos la referencia para que no repita la categoría y se vea ligera
                  let referenciaLimpia = detalle.referencia || "";
                  if (referenciaLimpia.toLowerCase().startsWith(categoriaPrincipal.toLowerCase())) {
                    referenciaLimpia = referenciaLimpia.replace(new RegExp(`^${categoriaPrincipal}\\s*[-–]?\\s*`, 'i'), '');
                  }

                  return (
                    <div key={idDetalle} className="kanban-card">
                      
                      {/* Cabecera de la tarjeta */}
                      <div className="kanban-card-header">
                        <div>
                          <span className="kanban-pedido-label">PEDIDO</span>
                          <h3 className="kanban-pedido-id">#{p.idPedido ? p.idPedido.toString().substring(0, 4) : "N/A"}</h3>
                        </div>
                        <div style={{ display: "flex", gap: "8px", color: "var(--texto-claro)" }}>
                          {rolUsuario === "ADMIN" && (
                            <>
                              <button title="Editar" onClick={() => setDetalleEnEdicion(detalle)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}><IconoEditar /></button>
                              <button title="Eliminar" onClick={() => confirmarAccion("¿Eliminar definitivamente este ítem?", () => eliminarDetalle(idDetalle))} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--secundario)", padding: 0 }}><IconoEliminar /></button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Contexto del Cliente */}
                      <div className="kanban-contexto">
                        <span>👤 {clienteNombre}</span>
                        <span>📅 {p.fechaOrden || "N/A"}</span>
                        {detalle.mesaCorte && <span style={{ fontWeight: "600", color: "var(--primario)", display: "inline-flex", alignItems: "center", gap: "4px" }}><IconoMesa /> {detalle.mesaCorte}</span>}
                      </div>

                      {/* Núcleo Estructurado Limpio */}
                      <div className="kanban-core">
                        {/* 1. Categoría Principal en Negrita */}
                        <div style={{ fontSize: "14px", fontWeight: "bold", color: "var(--titulos)", marginBottom: "4px" }}>
                           {categoriaPrincipal}
                        </div>
                        
                        {/* 2. Detalle Descriptivo limpio abajo */}
                        {referenciaLimpia && (
                          <div style={{ fontSize: "12px", color: "var(--texto)", marginBottom: "8px", lineHeight: "1.3", wordBreak: "break-word" }}>
                            {referenciaLimpia}
                          </div>
                        )}
                        
                        {esSobremedida && <span className="kanban-badge-alerta">⚠️ SOBREMEDIDA</span>}

                        <div className="kanban-medidas">
                          {esSobremedida ? (
                            <>
                              <div>Ancho: <strong>{detalle.anchoPersonalizado}cm</strong></div>
                              <div>Largo: <strong>{detalle.largoPersonalizado}cm</strong></div>
                              <div>Alto: <strong>{detalle.alturaPersonalizada}cm</strong></div>
                            </>
                          ) : (
                            <div style={{ color: "var(--texto-claro)" }}>Medida Estándar</div>
                          )}
                        </div>

                        {p.observaciones && (
                          <div style={{ marginTop: "8px", fontSize: "11px", color: "#b45309", background: "#fef3c7", padding: "6px", borderRadius: "4px" }}>
                             📝 {p.observaciones}
                          </div>
                        )}
                      </div>

                      {/* Historial */}
                      {rolUsuario === "ADMIN" && (
                        <div style={{ borderTop: "1px dashed var(--borde)", paddingTop: "10px", marginBottom: "10px" }}>
                          <FilaHistorial icono="📥" etiqueta="Recibido Corte" usuario={detalle.usuarioRecibidoCorte} fecha={detalle.fechaRecibidoCorte} />
                          <FilaHistorial icono="✂️" etiqueta="Cortado" usuario={detalle.usuarioCortado} fecha={detalle.fechaCortado} />
                          <FilaHistorial icono="📥" etiqueta="Recibido Prod" usuario={detalle.usuarioRecibidoProduccion} fecha={detalle.fechaRecibidoProduccion} />
                          <FilaHistorial icono="⚙️" etiqueta="Producido" usuario={detalle.usuarioProducido} fecha={detalle.fechaProducido} />
                          <FilaHistorial icono="📥" etiqueta="Recibido Bodega" usuario={detalle.usuarioRecibidoDespacho} fecha={detalle.fechaRecibidoDespacho} />
                          <FilaHistorial icono="🚚" etiqueta="Enviado a Listo" usuario={detalle.usuarioDespachado} fecha={detalle.fechaDespachado} />
                        </div>
                      )}

                      {/* Acciones de Flujo */}
                      <div className="kanban-acciones">
                        {col.key === "nuevo" && (
                          <>
                            <button onClick={() => cambiarEstadoDetalle(idDetalle, "corte")} className="btn-kanban-outline">A Corte</button>
                            <button onClick={() => cambiarEstadoDetalle(idDetalle, "despachado")} className="btn-kanban-primary">A Bodega ➔</button>
                          </>
                        )}
                        
                        {col.key === "corte" && (
                          <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "6px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <select id={`mesa-${idDetalle}`} defaultValue={detalle.mesaCorte || ""} style={{ flex: 1, padding: "4px", borderRadius: "4px", border: "1px solid var(--borde)", fontSize: "11px" }}>
                                <option value="" disabled>Asignar Mesa...</option>
                                <option value="Mesa 1">Mesa 1</option><option value="Mesa 2">Mesa 2</option><option value="Mesa 3">Mesa 3</option>
                              </select>
                            </div>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button onClick={() => cambiarEstadoDetalle(idDetalle, "nuevo")} className="btn-kanban-outline">⬅ Volver</button>
                              <button onClick={() => { const m = document.getElementById(`mesa-${idDetalle}`).value; if(!m) return toast.error("Selecciona mesa"); cambiarEstadoDetalle(idDetalle, "produccion", { mesaCorte: m }); }} className="btn-kanban-primary" style={{ flex: 1 }}>A Prod ➔</button>
                            </div>
                          </div>
                        )}

                        {col.key === "produccion" && (
                          <>
                            <button onClick={() => cambiarEstadoDetalle(idDetalle, "corte")} className="btn-kanban-outline">⬅ Volver</button>
                            <button onClick={() => cambiarEstadoDetalle(idDetalle, "listo")} className="btn-kanban-primary">✔ Finalizar</button>
                          </>
                        )}

                        {col.key === "despachado" && (
                          <>
                            {rolUsuario === "ADMIN" && (
                              <button onClick={() => cambiarEstadoDetalle(idDetalle, "produccion")} className="btn-kanban-outline">⬅ Volver</button>
                            )}
                            <button onClick={() => cambiarEstadoDetalle(idDetalle, "listo")} className="btn-kanban-primary" style={{ gridColumn: rolUsuario === "ADMIN" ? "span 1" : "1 / -1" }}>✔ Finalizar</button>
                          </>
                        )}

                        {col.key === "listo" && (
                          <button onClick={() => { cambiarEstadoDetalle(idDetalle, "archivado"); toast.success("Ítem archivado"); }} className="btn-kanban-outline" style={{ gridColumn: "1 / -1", background: "#f3f4f6", fontWeight: "bold" }}>📁 Archivar Ítem</button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {detalleEnEdicion && <ModalEditarPedido detalle={detalleEnEdicion} apiBase={apiBase} usuarioLogueado={usuarioLogueado} onCerrar={() => setDetalleEnEdicion(null)} onGuardado={cargarDatos} productos={productos} materiales={materiales} />}
    </div>
  );
}