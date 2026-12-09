import { useState } from "react";
import toast from "react-hot-toast";
import LineaProducto from "../common/LineaProducto";
import { nuevaLinea, tiposDeProducto, actualizarCampoLinea, construirLinea } from "../common/reglasLinea";
import { estiloInput, estiloBoton, estiloPanel } from "./estilos";

const etiqueta = { display: "block", fontSize: "12px", color: "#555", marginBottom: "3px", fontWeight: "bold" };

export default function FormularioEnvio({ satelites, productos, materiales, guardando, onGuardar, onCancelar }) {
  const [idSatelite, setIdSatelite] = useState("");
  const [lineasForm, setLineasForm] = useState([nuevaLinea()]);
  const [observaciones, setObservaciones] = useState("");

  const tiposUnicos = tiposDeProducto(productos);

  const agregarLinea = () => setLineasForm((prev) => [...prev, nuevaLinea()]);
  const eliminarLinea = (index) => setLineasForm((prev) => prev.filter((_, i) => i !== index));
  const cambiarLinea = (index, campo, valor) => setLineasForm((prev) => prev.map((l, i) => (i === index ? actualizarCampoLinea(l, campo, valor, materiales) : l)));

  const enviar = (e) => {
    e.preventDefault();
    if (!idSatelite) return toast.error("Selecciona el satélite");

    const lineas = lineasForm.map((d) => construirLinea(d, productos, materiales));
    if (lineas.some((l) => !l.idProducto)) return toast.error("No hay productos cargados");

    onGuardar({
      idSatelite,
      observaciones,
      lineas: lineas.map((l) => ({
        producto: { idProducto: l.idProducto }, referencia: l.referencia, cantidad: l.cantidad, ancho: l.ancho, largo: l.largo, altura: l.altura,
      })),
    });
  };

  return (
    <div style={estiloPanel}>
      <h3 style={{ color: "#0033cc", marginTop: 0 }}>Registrar envío a satélite</h3>
      <form onSubmit={enviar}>
        <div style={{ maxWidth: "320px", marginBottom: "12px" }}>
          <label style={etiqueta}>Satélite:</label>
          <select value={idSatelite} onChange={(e) => setIdSatelite(e.target.value)} style={estiloInput} required>
            <option value="">Seleccione satélite...</option>
            {satelites.map((s) => <option key={s.idSatelite} value={s.idSatelite}>{s.nombre}</option>)}
          </select>
        </div>
        {lineasForm.map((linea, index) => <LineaProducto key={index} detalle={linea} index={index} idBase="envio" tiposUnicos={tiposUnicos} materiales={materiales} puedeEliminar={lineasForm.length > 1} onCambiar={(campo, valor) => cambiarLinea(index, campo, valor)} onEliminar={() => eliminarLinea(index)} />)}
        <button type="button" onClick={agregarLinea} style={{ ...estiloBoton("#e5e7eb", "#374151"), marginBottom: "12px" }}>+ Agregar otro producto al mismo envío</button>
        <label style={etiqueta}>Observaciones del envío (opcional):</label>
        <input type="text" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} style={{ ...estiloInput, width: "100%", boxSizing: "border-box" }} />
        <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
          <button type="submit" disabled={guardando} style={estiloBoton("#0033cc")}>{guardando ? "Guardando..." : "Guardar envío"}</button>
          <button type="button" onClick={onCancelar} style={estiloBoton("#e5e7eb", "#374151")}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}