import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import EnvioCard from "./EnvioCard";
import FormularioEnvio from "./FormularioEnvio";
import FormularioEnvioBolsas from "../satellites/FormularioEnvioBolsa";
import ModalRecepcion from "./ModalRecepcion";
import ModalEditarEnvioSatelite from "../modals/ModalEditarEnvioSatelite";
import { apiFetch } from "../../services/apiFetch";
import { estiloInput, estiloBoton, estiloPanel } from "./estilos";

const COLUMNAS = [{ key: "ENVIADO", label: "Enviado" }, { key: "RECIBIDO", label: "Recibido" }, { key: "NOVEDAD", label: "Novedades" }];
const JSON_HEADERS = { "Content-Type": "application/json" };

const pedirJson = async (url, opciones) => {
  const res = await apiFetch(url, opciones);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Error en la solicitud");
  return data;
};

const estadoAgregado = (envio) => {
  if (envio.lineas.some((l) => l.estado === "NOVEDAD")) return "NOVEDAD";
  if (envio.lineas.every((l) => l.estado === "RECIBIDO")) return "RECIBIDO";
  return "ENVIADO";
};

export default function Satelite({ apiBase, usuario, productos = [], materiales = [] }) {
  const [envios, setEnvios] = useState([]);
  const [satelites, setSatelites] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroSatelite, setFiltroSatelite] = useState("todos");
  const [mostrarFormEnvio, setMostrarFormEnvio] = useState(false);
  const [mostrarFormBolsas, setMostrarFormBolsas] = useState(false);
  const [mostrarPanelSatelites, setMostrarPanelSatelites] = useState(false);
  const [nuevoSatelite, setNuevoSatelite] = useState({ nombre: "", telefono: "" });
  const [edicionSatelite, setEdicionSatelite] = useState(null);
  const [recepcionActiva, setRecepcionActiva] = useState(null);
  const [verArchivados, setVerArchivados] = useState(false);
  const [envioEditando, setEnvioEditando] = useState(null);
  const [seleccionados, setSeleccionados] = useState(() => new Set());

  // Función mágica de Toast Interactivo para confirmaciones
  const confirmarAccion = (mensaje, accionConfirmada, colorBoton = "#d91106", textoBoton = "Confirmar") => {
    toast((t) => (
      <div style={{ fontFamily: "inherit", display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
        <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: "#111827", textAlign: "center" }}>
          {mensaje}
        </p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "5px" }}>
          <button 
            onClick={() => toast.dismiss(t.id)} 
            style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #d1d5db", background: "#f9fafb", color: "#374151", cursor: "pointer", fontWeight: "bold", fontSize: "13px", fontFamily: "inherit", transition: "0.2s" }}
          >
            Cancelar
          </button>
          <button 
            onClick={() => { toast.dismiss(t.id); accionConfirmada(); }} 
            style={{ padding: "8px 16px", borderRadius: "6px", border: "none", background: colorBoton, color: "white", cursor: "pointer", fontWeight: "bold", fontSize: "13px", fontFamily: "inherit", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
          >
            {textoBoton}
          </button>
        </div>
      </div>
    ), { 
      duration: Infinity, 
      position: "top-center",
      style: {
        border: "2px solid #0033cc", 
        boxShadow: "0 10px 25px rgba(0,0,0,0.15)", 
        borderRadius: "10px",
        padding: "20px",
        maxWidth: "400px",
        width: "100%",
        background: "#ffffff"
      }
    });
  };

  const usuarioActual = usuario?.username || "admin";
  const satelitesActivos = satelites.filter((s) => s.activo !== false);

  const cargar = () =>
    Promise.all([ pedirJson(`${apiBase}/api/envios-satelite?archivado=${verArchivados}`), pedirJson(`${apiBase}/api/satelites`) ])
      .then(([listaEnvios, listaSatelites]) => { setEnvios(listaEnvios); setSatelites(listaSatelites); })
      .catch((err) => toast.error("Error cargando satélites: " + err.message));

  useEffect(() => { cargar(); }, [verArchivados]); 

  const guardar = async (accion, msjExito) => {
    setGuardando(true);
    try {
      await accion();
      await cargar();
      if (msjExito) toast.success(msjExito);
      return true;
    } catch (err) {
      toast.error(err.message || "Ha ocurrido un error");
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const crearEnvio = async (payload) => {
    const ok = await guardar(() => pedirJson(`${apiBase}/api/envios-satelite`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ satelite: { idSatelite: payload.idSatelite }, observaciones: payload.observaciones?.trim() || null, enviadoPor: usuarioActual, lineas: payload.lineas }) }), "Envío registrado a satélite");
    if (ok) {
      setMostrarFormEnvio(false);
      setMostrarFormBolsas(false);
    }
  };

  const eliminarEnvio = async (envio) => {
    confirmarAccion(
      `¿Eliminar definitivamente el envío a ${envio.satelite?.nombre}?`,
      () => guardar(() => `${apiBase}/api/envios-satelite/${envio.idEnvioSatelite}`, {
        method: "DELETE"
      }).then(async (res) => {
        if (res.status === 204) return null;
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "No se pudo eliminar el envío");
      }), "Envío eliminado"),
      "#dc2626",
      "Eliminar"
    apiFetch();
  };

  const alternarSeleccion = (idEnvio) => {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      next.has(idEnvio) ? next.delete(idEnvio) : next.add(idEnvio);
      return next;
    });
  };

  const alternarTodosEnvios = (idsVisibles) => {
    setSeleccionados((prev) => {
      const todosSeleccionados = idsVisibles.length > 0 && idsVisibles.every((id) => prev.has(id));
      return todosSeleccionados ? new Set() : new Set(idsVisibles);
    });
  };

  const exportarSeleccionadosCSV = (enviosFiltrados) => {
    const items = enviosFiltrados.filter((e) => seleccionados.has(e.idEnvioSatelite));
    const celda = (v) => { const t = String(v ?? ""); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const encabezados = ["Satélite", "Fecha Envío", "Enviado Por", "Producto", "Cantidad", "Estado"];
    const filas = items.flatMap((envio) =>
      (envio.lineas || []).map((l) => [envio.satelite?.nombre || "", envio.fechaEnvio || "", envio.enviadoPor || "", l.referencia || "", l.cantidad, l.estado])
    );
    const contenido = [encabezados, ...filas].map((f) => f.map(celda).join(",")).join("\n");
    const blob = new Blob(["﻿" + contenido], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `satelites-archivados-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const eliminarSeleccionados = () => {
    if (seleccionados.size === 0) return;
    confirmarAccion(
      `¿Eliminar definitivamente ${seleccionados.size} envío(s) archivado(s)? Esta acción no se puede deshacer.`,
      () => guardar(() => Promise.all(
        Array.from(seleccionados).map((id) => `${apiBase}/api/envios-satelite/${id}`, { method: "DELETE" }).then((res) => {
          if (res.status === 204) return null;
          return res.json().then((data) => { throw new Error(data?.error || "No se pudo eliminar un envío"); });
        }))
      ).then(() => setSeleccionados(new Set())), `${seleccionados.size} envío(s) eliminado(s)`),
      "#dc2626",
      "Eliminar"
    apiFetch();
  };

  const confirmarRecepcion = async ({ cantidadRecibida, detalleNovedad }) => {
    const { envio, linea } = recepcionActiva;
    const ok = await guardar(() => pedirJson(`${apiBase}/api/envios-satelite/${envio.idEnvioSatelite}/lineas/${linea.idLineaEnvio}/recibir`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ cantidadRecibida, detalleNovedad, recibidoPor: usuarioActual }) }), "Recepción de ítems confirmada");
    if (ok) setRecepcionActiva(null);
  };

  const archivarRecibidos = async () => {
    confirmarAccion(
      "¿Archivar todos los envíos ya recibidos por completo?",
      () => {
        const promesaArchivar = pedirJson(`${apiBase}/api/envios-satelite/archivar-recibidos`, { method: "PUT" }).then(() => cargar());
        toast.promise(promesaArchivar, { loading: 'Archivando envíos...', success: 'Envíos archivados con éxito', error: 'Error al archivar los envíos' });
      },
      "#4b5563",
      "Sí, archivar"
    );
  };

  const crearSatelite = async () => {
    await guardar(() => pedirJson(`${apiBase}/api/satelites`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(nuevoSatelite) }), "Satélite creado correctamente");
    setNuevoSatelite({ nombre: "", telefono: "" });
  };

  const guardarEdicionSatelite = async () => {
    const ok = await guardar(() => pedirJson(`${apiBase}/api/satelites/${edicionSatelite.idSatelite}`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ nombre: edicionSatelite.nombre, telefono: edicionSatelite.telefono, activo: edicionSatelite.activo }) }), "Datos del satélite actualizados");
    if (ok) setEdicionSatelite(null);
  };

  const eliminarSatelite = async (sat) => {
    confirmarAccion(
      `¿Eliminar definitivamente a ${sat.nombre}?`,
      () => guardar(() => `${apiBase}/api/satelites/${sat.idSatelite}`, { method: "DELETE" }).then((res) => { if (res.status === 204) return null; return res.json().then((data) => { throw new Error(data?.error || "No se pudo eliminar"); }); }), "Satélite eliminado")
    apiFetch();
  };

  const cambiarEstadoSatelite = async (sat) => {
    if (sat.activo) {
      const pendientes = envios.filter((e) => e.satelite?.idSatelite === sat.idSatelite && estadoAgregado(e) !== "RECIBIDO").length;
      confirmarAccion(
        pendientes ? `${sat.nombre} tiene ${pendientes} envío(s) pendiente(s). ¿Desactivar de todos modos?` : `¿Desactivar a ${sat.nombre}?`,
        () => guardar(() => pedirJson(`${apiBase}/api/satelites/${sat.idSatelite}`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ nombre: sat.nombre, telefono: sat.telefono, activo: !sat.activo }) }), `Satélite desactivado`),
        "#dc2626",
        "Desactivar"
      );
    } else {
      await guardar(() => pedirJson(`${apiBase}/api/satelites/${sat.idSatelite}`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ nombre: sat.nombre, telefono: sat.telefono, activo: !sat.activo }) }), `Satélite activado`);
    }
  };

  const enviosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return envios.filter((e) => {
      if (filtroSatelite !== "todos" && e.satelite?.idSatelite !== filtroSatelite) return false;
      if (!texto) return true;
      const contenido = [e.satelite?.nombre, e.fechaEnvio, ...e.lineas.map((l) => l.referencia)].filter(Boolean).join(" ").toLowerCase();
      return contenido.includes(texto);
    });
  }, [envios, busqueda, filtroSatelite]);

  const totalRecibidosActivos = envios.filter((e) => estadoAgregado(e) === "RECIBIDO").length;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", flexWrap: "wrap", gap: "10px" }}>
        <h3 style={{ color: "var(--primario)", margin: 0 }}>🛰️ Material en satélites</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={() => { setVerArchivados(!verArchivados); setSeleccionados(new Set()); }} style={estiloBoton("var(--fondo)", "var(--texto)")}>{verArchivados ? "← Volver al tablero" : "📁 Ver archivados"}</button>
          <button onClick={() => setMostrarPanelSatelites(!mostrarPanelSatelites)} style={estiloBoton("var(--fondo)", "var(--texto)")}>🛰️ Satélites</button>
          <button onClick={() => { setMostrarFormEnvio(true); setMostrarFormBolsas(false); }} style={estiloBoton("var(--primario)")}>+ Registrar envío</button>
          <button onClick={() => { setMostrarFormBolsas(true); setMostrarFormEnvio(false); }} style={estiloBoton("#16a34a")}>+ Registrar envio de bolsas</button>
        </div>
      </div>

      {mostrarPanelSatelites && (
        <div style={{ ...estiloPanel, color: "var(--titulos)" }}>
          <h4 style={{ margin: "0 0 10px", color: "var(--primario)" }}>Satélites</h4>
          {satelites.length === 0 && <p style={{ color: "var(--texto-claro)", fontStyle: "italic", fontSize: "13px" }}>Aún no hay satélites</p>}
          {satelites.map((sat) => {
            const enEdicion = edicionSatelite?.idSatelite === sat.idSatelite;
            return (
              <div key={sat.idSatelite} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: "1px solid var(--borde)", flexWrap: "wrap", opacity: sat.activo ? 1 : 0.6 }}>
                {enEdicion ? (
                  <><input value={edicionSatelite.nombre} onChange={(e) => setEdicionSatelite({ ...edicionSatelite, nombre: e.target.value })} style={{ ...estiloInput, flex: "1 1 160px" }} /><input value={edicionSatelite.telefono || ""} onChange={(e) => setEdicionSatelite({ ...edicionSatelite, telefono: e.target.value })} style={{ ...estiloInput, flex: "1 1 120px" }} placeholder="Teléfono" /><button onClick={guardarEdicionSatelite} disabled={guardando} style={estiloBoton("var(--primario)")}>Guardar</button><button onClick={() => setEdicionSatelite(null)} style={estiloBoton("var(--fondo)", "var(--texto)")}>Cancelar</button></>
                ) : (
                  <><strong style={{ flex: "1 1 160px" }}>{sat.nombre}</strong><span style={{ flex: "1 1 120px", fontSize: "12px", color: "var(--texto)" }}>{sat.telefono || "Sin teléfono"}</span><span style={{ fontSize: "11px", fontWeight: "bold", padding: "3px 8px", borderRadius: "10px", background: sat.activo ? "#dcfce7" : "var(--fondo)", color: sat.activo ? "#15803d" : "var(--texto)" }}>{sat.activo ? "Activo" : "Inactivo"}</span><button onClick={() => setEdicionSatelite({ idSatelite: sat.idSatelite, nombre: sat.nombre, telefono: sat.telefono, activo: sat.activo })} style={estiloBoton("var(--fondo)", "var(--texto)")}>Editar</button><button onClick={() => cambiarEstadoSatelite(sat)} disabled={guardando} style={estiloBoton(sat.activo ? "var(--secundario)" : "#16a34a")}>{sat.activo ? "Desactivar" : "Activar"}</button><button onClick={() => eliminarSatelite(sat)} disabled={guardando} style={estiloBoton("#7f1d1d")} title="Solo se puede eliminar si nunca tuvo envíos">🗑️ Eliminar</button></>
                )}
              </div>
            );
          })}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", marginTop: "14px" }}><input type="text" placeholder="Nombre del nuevo satélite" value={nuevoSatelite.nombre} onChange={(e) => setNuevoSatelite({ ...nuevoSatelite, nombre: e.target.value })} style={{ ...estiloInput, flex: "2 1 200px" }} /><input type="text" placeholder="Teléfono (opcional)" value={nuevoSatelite.telefono} onChange={(e) => setNuevoSatelite({ ...nuevoSatelite, telefono: e.target.value })} style={{ ...estiloInput, flex: "1 1 150px" }} /><button onClick={crearSatelite} disabled={guardando} style={estiloBoton("var(--primario)")}>+ Agregar</button></div>
        </div>
      )}

      {mostrarFormEnvio && <FormularioEnvio satelites={satelitesActivos} productos={productos} materiales={materiales} guardando={guardando} onGuardar={crearEnvio} onCancelar={() => setMostrarFormEnvio(false)} />}
      
      {mostrarFormBolsas && (
        <FormularioEnvioBolsas 
          apiBase={apiBase} 
          satelites={satelitesActivos} 
          guardando={guardando} 
          onGuardar={crearEnvio} 
          onCancelar={() => setMostrarFormBolsas(false)} 
        />
      )}

      <div style={{ ...estiloPanel, display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}><input type="text" placeholder="🔍 Buscar por satélite, producto o fecha..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ ...estiloInput, flex: "2 1 250px" }} /><select value={filtroSatelite} onChange={(e) => setFiltroSatelite(e.target.value)} style={{ ...estiloInput, flex: "1 1 160px" }}><option value="todos">Todos los satélites</option>{satelites.map((s) => (<option key={s.idSatelite} value={s.idSatelite}>{s.nombre}</option>))}</select></div>
      
      {verArchivados ? (
        <>
          {enviosFiltrados.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "15px", background: "var(--terciario)", border: "1px solid var(--borde)", borderRadius: "8px", padding: "10px 15px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "var(--texto)", fontWeight: "bold", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={enviosFiltrados.length > 0 && enviosFiltrados.every((e) => seleccionados.has(e.idEnvioSatelite))}
                  onChange={() => alternarTodosEnvios(enviosFiltrados.map((e) => e.idEnvioSatelite))}
                />
                Seleccionar todos
              </label>
              <span style={{ fontSize: "13px", color: "var(--texto)", fontWeight: "bold" }}>
                {seleccionados.size > 0 ? `${seleccionados.size} seleccionado(s)` : "Selecciona envíos para exportar o eliminar"}
              </span>
              <button onClick={() => exportarSeleccionadosCSV(enviosFiltrados)} disabled={seleccionados.size === 0} className="btn-kanban-outline" style={{ fontSize: "12px", padding: "6px 12px", opacity: seleccionados.size === 0 ? 0.5 : 1, cursor: seleccionados.size === 0 ? "not-allowed" : "pointer" }}>⬇️ Exportar a CSV</button>
              <button onClick={eliminarSeleccionados} disabled={seleccionados.size === 0 || guardando} style={{ background: seleccionados.size === 0 ? "var(--borde)" : "var(--secundario)", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold", cursor: seleccionados.size === 0 ? "not-allowed" : "pointer" }}>🗑️ Eliminar seleccionados</button>
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px", alignItems: "start" }}>
            {enviosFiltrados.length === 0 && <p style={{ color: "var(--texto-claro)", fontStyle: "italic" }}>No hay envíos archivados</p>}
            {/* <-- 3. NUEVO prop en archivados: onEditarEnvio */}
            {enviosFiltrados.map((envio) => (<EnvioCard key={envio.idEnvioSatelite} envio={envio} onRecibirLinea={(e, l) => setRecepcionActiva({ envio: e, linea: l })} onEditarEnvio={setEnvioEditando} onEliminarEnvio={eliminarEnvio} seleccionable seleccionado={seleccionados.has(envio.idEnvioSatelite)} onToggleSeleccion={() => alternarSeleccion(envio.idEnvioSatelite)} />))}
          </div>
        </>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", alignItems: "start" }}>
          {COLUMNAS.map((col) => {
            const items = enviosFiltrados.filter((e) => estadoAgregado(e) === col.key);
            return (
              <div key={col.key} style={{ background: "var(--fondo)", border: "1px solid var(--borde)", borderRadius: "10px", padding: "15px", minHeight: "200px" }}><h4 style={{ textAlign: "center", margin: "0 0 15px", paddingBottom: "10px", borderBottom: "2px solid var(--borde)", color: "var(--titulos)" }}>{col.label} ({items.length})</h4>{col.key === "RECIBIDO" && totalRecibidosActivos > 0 && (<button onClick={archivarRecibidos} disabled={guardando} className="btn-kanban-outline" style={{ width: "100%", marginBottom: "15px" }}>📁 Archivar Todos ({totalRecibidosActivos})</button>)}{items.length === 0 && <p style={{ textAlign: "center", color: "var(--texto-claro)", fontSize: "13px", fontStyle: "italic" }}>Sin envíos</p>}
              {/* <-- 3. NUEVO prop en la tarjeta: onEditarEnvio */}
              {items.map((envio) => (<EnvioCard key={envio.idEnvioSatelite} envio={envio} onRecibirLinea={(e, l) => setRecepcionActiva({ envio: e, linea: l })} onEditarEnvio={setEnvioEditando} onEliminarEnvio={eliminarEnvio} />))}</div>
            );
          })}
        </div>
      )}
      
      {recepcionActiva && <ModalRecepcion linea={recepcionActiva.linea} nombreSatelite={recepcionActiva.envio.satelite?.nombre} guardando={guardando} onConfirmar={confirmarRecepcion} onCancelar={() => setRecepcionActiva(null)} />}
      
      {envioEditando && (
        <ModalEditarEnvioSatelite 
          envio={envioEditando}
          satelites={satelitesActivos}
          productos={productos}
          materiales={materiales}
          apiBase={apiBase}
          onCerrar={() => setEnvioEditando(null)}
          onGuardado={() => {
            setEnvioEditando(null);
            cargar(); 
          }}
        />
      )}
    </div>
  );
}