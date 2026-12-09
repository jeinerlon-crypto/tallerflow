import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import LineaProducto from "../common/LineaProducto";
import FiltroInteligente from "../common/FiltroInteligente";
import TablaBase from "../common/TablaBase";
import { nuevaLinea, tiposDeProducto, actualizarCampoLinea, construirLinea } from "../common/reglasLinea";
import { estiloInput, estiloBoton, estiloPanel } from "../satellites/estilos";
import { apiFetch } from "../../services/apiFetch";

const JSON_HEADERS = { "Content-Type": "application/json" };
const pedirJson = async (url, opciones) => {
  const res = await apiFetch(url, opciones);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Error en la solicitud");
  return data;
};

const etiqueta = { display: "block", fontSize: "12px", color: "#555", marginBottom: "3px", fontWeight: "bold" };

export default function RegistroCorte({ apiBase, usuario, productos = [], materiales = [] }) {
  const [registros, setRegistros] = useState([]);
  const [mesa, setMesa] = useState("");
  const [notas, setNotas] = useState("");
  const [lineasForm, setLineasForm] = useState([nuevaLinea()]);
  const [guardando, setGuardando] = useState(false);

  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [filtroMesa, setFiltroMesa] = useState("todas");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  const esCorte = usuario?.rol === "CORTE";
  const usuarioActual = usuario?.username || "corte";
  const tiposUnicos = tiposDeProducto(productos);

  const cargar = () =>
    pedirJson(`${apiBase}/api/registros-corte`)
      .then(setRegistros)
      .catch((err) => toast.error("Error al cargar historial: " + err.message));

  useEffect(() => {
  cargar();
  const intervalo = setInterval(cargar, 20000); // refresca cada 20 segundos
  return () => clearInterval(intervalo);
}, []); // eslint-disable-line react-hooks/exhaustive-deps

  const agregarLinea = () => setLineasForm((prev) => [...prev, nuevaLinea()]);
  const eliminarLinea = (i) => setLineasForm((prev) => prev.filter((_, idx) => idx !== i));
  const cambiarLinea = (i, campo, valor) =>
    setLineasForm((prev) => prev.map((l, idx) => (idx === i ? actualizarCampoLinea(l, campo, valor, materiales) : l)));

  const enviar = async (e) => {
    e.preventDefault();
    if (!mesa) return toast.error("Selecciona una mesa");
    const lineas = lineasForm.map((d) => construirLinea(d, productos, materiales));
    if (lineas.some((l) => !l.idProducto)) return toast.error("No hay productos cargados");

    setGuardando(true);
    try {
      await pedirJson(`${apiBase}/api/registros-corte`, {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({
          mesa: mesa.trim(),
          notas: notas.trim() || null,
          registradoPor: usuarioActual,
          lineas: lineas.map((l) => ({
            producto: { idProducto: l.idProducto },
            referencia: l.referencia,
            cantidad: l.cantidad,
          })),
        }),
      });
      toast.success("Registro de corte guardado con éxito");
      setLineasForm([nuevaLinea()]);
      setMesa("");
      setNotas("");
      await cargar();
    } catch (err) {
      toast.error(err.message || "Error al guardar");
    } finally {
      setGuardando(false);
    }
  };

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return "N/A";
    const fecha = new Date(fechaStr);
    return isNaN(fecha.getTime()) ? fechaStr : fecha.toLocaleString();
  };

  const registrosFiltrados = registros.filter((reg) => {
    const textoLower = busquedaTexto.toLowerCase();
    const coincideMesa = filtroMesa === "todas" || reg.mesa === filtroMesa;
    const coincideProducto = reg.lineas?.some(l => l.referencia?.toLowerCase().includes(textoLower));
    const coincideNota = reg.notas?.toLowerCase().includes(textoLower);
    const coincideTexto = !busquedaTexto || coincideProducto || coincideNota;

    const fechaReg = (reg.fechaRegistro || reg.fecha) ? (reg.fechaRegistro || reg.fecha).substring(0, 10) : "";
    const cumpleFechaInicio = !fechaInicio || (fechaReg && fechaReg >= fechaInicio);
    const cumpleFechaFin = !fechaFin || (fechaReg && fechaReg <= fechaFin);

    return coincideMesa && coincideTexto && cumpleFechaInicio && cumpleFechaFin;
  });

  return (
    <div style={{ maxWidth: "100%", margin: "0 auto", padding: "10px" }}>
      {esCorte && (
        <h3 style={{ color: "var(--primario)", margin: "0 0 15px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span>✂️ Registro de corte del día</span>
        </h3>
      )}

      {esCorte && (
        <div style={{ ...estiloPanel, background: "var(--terciario)", padding: "25px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: "30px" }}>
          <form onSubmit={enviar}>
            <div style={{ maxWidth: "200px", marginBottom: "20px" }}>
              <label style={etiqueta}>Mesa:</label>
              <select value={mesa} onChange={(e) => setMesa(e.target.value)} style={{ ...estiloInput, width: "100%", boxSizing: "border-box", background: "white", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }} required>
                <option value="">Seleccionar...</option>
                <option value="Mesa 1">Mesa 1</option>
                <option value="Mesa 2">Mesa 2</option>
                <option value="Mesa 3">Mesa 3</option>
              </select>
            </div>

            <div style={{ borderTop: "1px solid #eee", paddingTop: "15px", marginBottom: "15px" }}>
              {lineasForm.map((linea, i) => (
                <LineaProducto key={i} detalle={linea} index={i} idBase="corte" tiposUnicos={tiposUnicos} productos={productos} materiales={materiales} puedeEliminar={lineasForm.length > 1} onCambiar={(campo, valor) => cambiarLinea(i, campo, valor)} onEliminar={() => eliminarLinea(i)} />
              ))}
              <button type="button" onClick={agregarLinea} style={{ ...estiloBoton("#e5e7eb", "#374151"), padding: "8px 12px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold", marginTop: "5px" }}>+ Agregar otro producto cortado</button>
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label style={etiqueta}>Notas del día (descargar rollos, apoyo en otra área, etc. — opcional):</label>
              <input value={notas} onChange={(e) => setNotas(e.target.value)} style={{ ...estiloInput, width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }} />
            </div>
            <div>
              <button type="submit" disabled={guardando} style={{ ...estiloBoton("var(--primario)"), color: "white", padding: "10px 20px", borderRadius: "6px", fontWeight: "bold", fontSize: "14px" }}>
                {guardando ? "Guardando..." : "Guardar registro"}
              </button>
            </div>
          </form>
        </div>
      )}

      <h3 style={{ color: "var(--primario)", marginBottom: "15px", fontSize: "18px", marginTop: esCorte ? "0" : "20px" }}>
        📁 Historial de Corte
      </h3>
      <FiltroInteligente busquedaTexto={busquedaTexto} setBusquedaTexto={setBusquedaTexto} placeholderBusqueda="🔍 Buscar producto o nota..." mostrarMesa={true} filtroMesa={filtroMesa} setFiltroMesa={setFiltroMesa} mostrarFechas={true} fechaInicio={fechaInicio} setFechaInicio={setFechaInicio} fechaFin={fechaFin} setFechaFin={setFechaFin} onLimpiar={() => { setBusquedaTexto(""); setFiltroMesa("todas"); setFechaInicio(""); setFechaFin(""); }} />
      
      <TablaBase encabezados={["Fecha / Hora", "Mesa", "Cant.", "Producto Cortado", "Notas"]}>
        {registrosFiltrados.length > 0 ? (
          registrosFiltrados.map((reg, i) => (
            <tr key={reg.idRegistroCorte || i} style={{ borderBottom: "1px solid #eee", background: i % 2 === 0 ? "#ffffff" : "#fcfbf9" }}>
              <td style={{ padding: "12px 15px", color: "#111" }}>{formatearFecha(reg.fechaRegistro || reg.fecha)}</td>
              <td style={{ padding: "12px 15px", fontWeight: "600", color: "#111" }}>{reg.mesa || "Mesa 1"}</td>
              <td style={{ padding: "12px 15px" }}>{reg.lineas?.map((l, idx) => <div key={idx} style={{ marginBottom: "4px", fontWeight: "bold", color: "var(--primario)" }}>{l.referencia.split(" ")[0]}</div>)}</td>
              <td style={{ padding: "12px 15px", color: "#111", fontWeight: "500" }}>{reg.lineas?.map((l, idx) => <div key={idx} style={{ marginBottom: "4px" }}>{l.referencia.substring(l.referencia.indexOf(" ") + 1)}</div>)}</td>
              <td style={{ padding: "12px 15px", color: "#666", fontStyle: "italic" }}>{reg.notas || "-"}</td>
            </tr>
          ))
        ) : (
          <tr><td colSpan="5" style={{ padding: "20px", textAlign: "center", color: "#666" }}>No se encontraron registros de corte que coincidan.</td></tr>
        )}
      </TablaBase>
    </div>
  );
}