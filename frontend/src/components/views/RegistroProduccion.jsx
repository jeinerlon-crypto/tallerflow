import { useState, useEffect } from "react";
import { apiFetch } from "../../services/apiFetch";
import toast from "react-hot-toast";
import LineaProducto from "../common/LineaProducto";
import FiltroInteligente from "../common/FiltroInteligente"; 
import TablaBase from "../common/TablaBase";
import { nuevaLinea, tiposDeProducto, actualizarCampoLinea, construirLinea } from "../common/reglasLinea";

const JSON_HEADERS = { "Content-Type": "application/json" };
const pedirJson = async (url, opciones) => {
  const res = await apiFetch(url, opciones);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Error en la solicitud");
  return data;
};

export default function RegistroProduccion({ productos = [], materiales = [], apiBase, usuarioLogueado }) {
  const [operaria, setOperaria] = useState("");
  const [notas, setNotas] = useState("");
  const [lineas, setLineas] = useState([nuevaLinea()]);
  const [cargando, setCargando] = useState(false);
  const [registrosRecientes, setRegistrosRecientes] = useState([]);
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  const [operarias, setOperarias] = useState([]);
  const [nuevaOperariaNombre, setNuevaOperariaNombre] = useState("");
  const [guardandoOperaria, setGuardandoOperaria] = useState(false);

  const tiposUnicos = tiposDeProducto(productos);
  const esAdmin = usuarioLogueado?.rol === "ADMIN";

  const cargarOperarias = () =>
    pedirJson(`${apiBase}/api/operarias`)
      .then(setOperarias)
      .catch((err) => toast.error("Error al cargar operarias: " + err.message));

  useEffect(() => { cargarOperarias(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const crearOperaria = async () => {
    if (!nuevaOperariaNombre.trim()) return toast.error("Escribe el nombre de la operaria");
    setGuardandoOperaria(true);
    try {
      await pedirJson(`${apiBase}/api/operarias`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ nombre: nuevaOperariaNombre.trim() }) });
      setNuevaOperariaNombre("");
      toast.success("Operaria agregada");
      await cargarOperarias();
    } catch (err) {
      toast.error(err.message || "No se pudo agregar la operaria");
    } finally {
      setGuardandoOperaria(false);
    }
  };

  const eliminarOperaria = async (op) => {
    if (!window.confirm(`¿Eliminar a ${op.nombre} del listado de operarias?`)) return;
    setGuardandoOperaria(true);
    try {
      await pedirJson(`${apiBase}/api/operarias/${op.idOperaria}`, { method: "DELETE" });
      toast.success("Operaria eliminada");
      if (operaria === op.nombre) setOperaria("");
      await cargarOperarias();
    } catch (err) {
      toast.error(err.message || "No se pudo eliminar la operaria");
    } finally {
      setGuardandoOperaria(false);
    }
  };

  const cargarHistorial = () => {
    apiFetch(`${apiBase}/api/registros-produccion`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setRegistrosRecientes(data))
      .catch((err) => toast.error("Error al cargar historial: " + err.message));
  };

  useEffect(() => {
  cargarHistorial();
  const intervalo = setInterval(cargarHistorial, 20000); // refresca cada 20 segundos
  return () => clearInterval(intervalo);
}, []); // eslint-disable-line react-hooks/exhaustive-deps

  const agregarLinea = () => setLineas((prev) => [...prev, nuevaLinea()]);
  const eliminarLinea = (i) => setLineas((prev) => prev.filter((_, idx) => idx !== i));
  const cambiarLinea = (i, campo, valor) => setLineas((prev) => prev.map((l, idx) => (idx === i ? actualizarCampoLinea(l, campo, valor, materiales) : l)));

  const guardarRegistro = (e) => {
    e.preventDefault();
    const operariaFinal = operaria;

    if (!operariaFinal) return toast.error("Por favor, selecciona una operaria.");

    setCargando(true);
    const itemsConfeccionados = lineas.map((d) => {
      const linea = construirLinea(d, productos, materiales);
      return { referencia: linea.referencia, cantidad: parseInt(linea.cantidad, 10) || 1, idProducto: linea.idProducto || null };
    });

    apiFetch(`${apiBase}/api/registros-produccion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operaria: operariaFinal, notasDelDia: notas || null, usuarioRegistro: usuarioLogueado?.username || "admin", items: itemsConfeccionados }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Error ${res.status}: ${await res.text()}`);
        return res.json();
      })
      .then(() => {
        toast.success("Registro de producción guardado con éxito");
        setLineas([nuevaLinea()]);
        setOperaria("");
        setNotas("");
        cargarHistorial();
      })
      .catch((err) => toast.error(err.message || "Hubo un problema al guardar el registro"))
      .finally(() => setCargando(false));
  };

  const registrosFiltrados = registrosRecientes.filter((reg) => {
    const textoLower = busquedaTexto.toLowerCase();
    const coincideOperaria = reg.operaria?.toLowerCase().includes(textoLower);
    const coincideProducto = reg.items?.some(item => item.referencia?.toLowerCase().includes(textoLower));
    const coincideTexto = !busquedaTexto || coincideOperaria || coincideProducto;
    const fechaReg = reg.fechaRegistro ? reg.fechaRegistro.substring(0, 10) : "";
    const cumpleFechaInicio = !fechaInicio || (fechaReg && fechaReg >= fechaInicio);
    const cumpleFechaFin = !fechaFin || (fechaReg && fechaReg <= fechaFin);
    return coincideTexto && cumpleFechaInicio && cumpleFechaFin;
  });

  return (
    <div style={{ maxWidth: "100%", margin: "0 auto", padding: "10px" }}>
      {!esAdmin && (
        <>
          <h3 style={{ color: "var(--primario)", margin: "0 0 15px", display: "flex", alignItems: "center", gap: "8px" }}><span>🧵 Registro de confección del día</span></h3>
          <div style={{ background: "white", padding: "25px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: "30px", border: "1px solid var(--borde)" }}>
            <form onSubmit={guardarRegistro}>
              <div style={{ maxWidth: "300px", marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "12px", color: "var(--texto)", marginBottom: "3px", fontWeight: "bold" }}>Operaria:</label>
                <select value={operaria} onChange={(e) => setOperaria(e.target.value)} style={{ width: "100%", boxSizing: "border-box", background: "white", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }} required>
                  <option value="">Seleccionar...</option>
                  {operarias.map(op => <option key={op.idOperaria} value={op.nombre}>{op.nombre}</option>)}
                </select>
                {operarias.length === 0 && (
                  <p style={{ fontSize: "11px", color: "var(--texto-claro)", fontStyle: "italic", marginTop: "4px" }}>
                    Aún no hay operarias registradas. Pídele al admin que las agregue.
                  </p>
                )}
              </div>
              <div style={{ borderTop: "1px solid #eee", paddingTop: "15px", marginBottom: "15px" }}>
                {lineas.map((linea, i) => <LineaProducto key={i} detalle={linea} index={i} idBase="produccion" tiposUnicos={tiposUnicos} productos={productos} materiales={materiales} puedeEliminar={lineas.length > 1} onCambiar={(campo, valor) => cambiarLinea(i, campo, valor)} onEliminar={() => eliminarLinea(i)} />)}
                <button type="button" onClick={agregarLinea} style={{ background: "#e5e7eb", color: "#374151", border: "none", padding: "8px 12px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold", marginTop: "5px", cursor: "pointer" }}>+ Agregar otro producto confeccionado</button>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "12px", color: "#555", marginBottom: "3px", fontWeight: "bold" }}>Notas del día (opcional):</label>
                <input value={notas} onChange={(e) => setNotas(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }} />
              </div>
              <div><button type="submit" disabled={cargando} style={{ background: "var(--primario)", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", fontWeight: "bold", fontSize: "14px", cursor: "pointer" }}>{cargando ? "Guardando..." : "Guardar registro"}</button></div>
            </form>
          </div>
        </>
      )}

      {esAdmin && (
        <div style={{ background: "var(--terciario)", border: "1px solid var(--borde)", padding: "20px", borderRadius: "8px", marginBottom: "30px" }}>
          <h3 style={{ color: "var(--primario)", margin: "0 0 10px" }}>🧵 Operarias de producción</h3>
          <p style={{ fontSize: "12px", color: "var(--texto-claro)", margin: "0 0 12px" }}>
            Solo tú (admin) puedes agregar o eliminar operarias; en las tablets de producción ellas solo seleccionan su nombre.
          </p>
          {operarias.length === 0 && <p style={{ fontSize: "13px", color: "var(--texto-claro)", fontStyle: "italic", margin: "0 0 8px" }}>Aún no hay operarias registradas</p>}
          {operarias.map((op) => (
            <div key={op.idOperaria} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid var(--borde)", fontSize: "13px", maxWidth: "350px" }}>
              <span>{op.nombre}</span>
              <button type="button" onClick={() => eliminarOperaria(op)} disabled={guardandoOperaria} style={{ background: "none", border: "none", color: "var(--secundario)", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}>🗑️ Eliminar</button>
            </div>
          ))}
          <div style={{ display: "flex", gap: "8px", marginTop: "12px", maxWidth: "350px" }}>
            <input type="text" placeholder="Nombre de la nueva operaria" value={nuevaOperariaNombre} onChange={(e) => setNuevaOperariaNombre(e.target.value)} style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid #ccc", fontSize: "13px" }} />
            <button type="button" onClick={crearOperaria} disabled={guardandoOperaria} style={{ background: "var(--primario)", color: "white", border: "none", padding: "8px 14px", borderRadius: "4px", fontSize: "13px", fontWeight: "bold", cursor: "pointer" }}>+ Agregar</button>
          </div>
        </div>
      )}

      <h3 style={{ color: "var(--primario)", marginBottom: "15px", fontSize: "18px", marginTop: "30px" }}>📁 Historial de Producción</h3>
      <FiltroInteligente busquedaTexto={busquedaTexto} setBusquedaTexto={setBusquedaTexto} placeholderBusqueda="🔍 Buscar operaria o producto..." mostrarMesa={false} mostrarFechas={true} fechaInicio={fechaInicio} setFechaInicio={setFechaInicio} fechaFin={fechaFin} setFechaFin={setFechaFin} onLimpiar={() => { setBusquedaTexto(""); setFechaInicio(""); setFechaFin(""); }} />
      <TablaBase encabezados={["Fecha / Hora", "Operaria", "Cant.", "Producto Confeccionado", "Notas"]}>
        {registrosFiltrados.length > 0 ? (
          registrosFiltrados.map((reg, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #eee", background: i % 2 === 0 ? "#ffffff" : "#fcfbf9" }}>
              <td style={{ padding: "12px 15px", color: "#111" }}>{new Date(reg.fechaRegistro).toLocaleString()}</td>
              <td style={{ padding: "12px 15px", fontWeight: "600", color: "#111" }}>{reg.operaria}</td>
              <td style={{ padding: "12px 15px" }}>{reg.items?.map((item, idx) => <div key={idx} style={{ marginBottom: "4px", fontWeight: "bold", color: "var(--primario)" }}>{item.cantidad}</div>)}</td>
              <td style={{ padding: "12px 15px", color: "#111", fontWeight: "500" }}>{reg.items?.map((item, idx) => { const textoRef = item.referencia.includes(" ") && !isNaN(item.referencia.split(" ")[0]) ? item.referencia.substring(item.referencia.indexOf(" ") + 1) : item.referencia; return <div key={idx} style={{ marginBottom: "4px" }}>{textoRef}</div>; })}</td>
              <td style={{ padding: "12px 15px", color: "#666", fontStyle: "italic" }}>{reg.notasDelDia || "-"}</td>
            </tr>
          ))
        ) : (
          <tr><td colSpan="5" style={{ padding: "20px", textAlign: "center", color: "#666" }}>No se encontraron registros que coincidan con la búsqueda.</td></tr>
        )}
      </TablaBase>
    </div>
  );
}