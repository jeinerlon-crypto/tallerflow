import { useState } from "react";
import { apiFetch } from "../../services/apiFetch";
import toast from "react-hot-toast";
import LineaProducto from "../common/LineaProducto";
import { nuevaLinea, tiposDeProducto, actualizarCampoLinea, construirLinea } from "../common/reglasLinea";
import { estiloInput, estiloBoton } from "../satellites/estilos";

export default function ModalEditarEnvioSatelite({
  envio,
  satelites,
  productos,
  materiales,
  apiBase,
  onCerrar,
  onGuardado
}) {
  const [idSatelite, setIdSatelite] = useState(envio.satelite?.idSatelite || "");
  const [observaciones, setObservaciones] = useState(envio.observaciones || "");
  const [guardando, setGuardando] = useState(false);

  const tiposUnicos = tiposDeProducto(productos);

  // Precargar las líneas existentes adaptándolas al formato del formulario
  const [lineasForm, setLineasForm] = useState(() => {
    return envio.lineas.map(l => ({
      ...nuevaLinea(),
      tipoSeleccionado: l.producto?.tipoProducto || "",
      cantidad: l.cantidad || 1,
      esSobremedida: l.ancho != null,
      ancho: l.ancho ?? "",
      largo: l.largo ?? "",
      altura: l.altura ?? ""
    }));
  });

  const agregarLinea = () => setLineasForm((prev) => [...prev, nuevaLinea()]);
  const eliminarLinea = (index) => setLineasForm((prev) => prev.filter((_, i) => i !== index));
  const cambiarLinea = (index, campo, valor) => setLineasForm((prev) => prev.map((l, i) => (i === index ? actualizarCampoLinea(l, campo, valor, materiales) : l)));

  const guardarCambios = (e) => {
    e.preventDefault();
    if (!idSatelite) return toast.error("Selecciona el satélite");

    const lineasConstruidas = lineasForm.map((d) => construirLinea(d, productos, materiales));
    if (lineasConstruidas.some((l) => !l.idProducto)) return toast.error("Por favor completa los productos de todas las líneas (Tipo y Material).");

    const payload = {
      satelite: { idSatelite: idSatelite },
      observaciones: observaciones,
      lineas: lineasConstruidas.map((l) => ({
        producto: { idProducto: l.idProducto },
        referencia: l.referencia,
        cantidad: l.cantidad,
        ancho: l.ancho,
        largo: l.largo,
        altura: l.altura,
      }))
    };

    setGuardando(true);
    apiFetch(`${apiBase}/api/envios-satelite/${envio.idEnvioSatelite}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error al actualizar el envío");
        toast.success("Envío editado con éxito");
        onGuardado();
        onCerrar();
      })
      .catch((err) => {
        console.error("Error editando envío:", err);
        toast.error("Ocurrió un error al guardar los cambios.");
      })
      .finally(() => setGuardando(false));
  };

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      background: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
    }}>
      <div style={{
        background: "white", padding: "25px", borderRadius: "10px", width: "800px", maxWidth: "95%",
        boxShadow: "0 10px 25px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", gap: "15px",
        maxHeight: "90vh", overflowY: "auto"
      }}>
        
        <h3 style={{ margin: 0, color: "#0033cc", borderBottom: "2px solid #eee", paddingBottom: "10px", display: "flex", justifyContent: "space-between" }}>
          <span>✏️ Editar Envío a Satélite</span>
          <button onClick={onCerrar} style={{ background:"none", border:"none", fontSize:"18px", cursor:"pointer" }}>✖</button>
        </h3>

        <div style={{ background: "#fff7ed", border: "1px dashed #f59e0b", padding: "12px", borderRadius: "6px", fontSize: "13px", color: "#92400e" }}>
          <strong>Nota importante:</strong> Al igual que en los pedidos, para editar un producto debes rearmarlo seleccionando nuevamente su material o característica principal.
        </div>

        <form onSubmit={guardarCambios} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", color: "#555", marginBottom: "3px", fontWeight: "bold" }}>Satélite de Destino:</label>
            <select value={idSatelite} onChange={(e) => setIdSatelite(e.target.value)} style={{ ...estiloInput, width: "100%", maxWidth: "320px" }} required>
              <option value="">Seleccione satélite...</option>
              {satelites.map((s) => <option key={s.idSatelite} value={s.idSatelite}>{s.nombre}</option>)}
            </select>
          </div>

          <div style={{ borderLeft: "3px solid #0033cc", paddingLeft: "15px" }}>
            {lineasForm.map((linea, index) => (
              <LineaProducto 
                key={index} 
                detalle={linea} 
                index={index} 
                idBase="editar-envio" 
                tiposUnicos={tiposUnicos} 
                materiales={materiales} 
                puedeEliminar={lineasForm.length > 1} 
                onCambiar={(campo, valor) => cambiarLinea(index, campo, valor)} 
                onEliminar={() => eliminarLinea(index)} 
              />
            ))}
            <button type="button" onClick={agregarLinea} style={{ ...estiloBoton("#e5e7eb", "#374151"), marginTop: "5px" }}>
              + Agregar otro producto al envío
            </button>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", color: "#555", marginBottom: "3px", fontWeight: "bold" }}>Observaciones del envío:</label>
            <input type="text" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} style={{ ...estiloInput, width: "100%", boxSizing: "border-box" }} />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px", borderTop: "1px solid #eee", paddingTop: "15px" }}>
            <button type="button" onClick={onCerrar} disabled={guardando} style={{ background: "#f3f4f6", color: "#374151", border: "1px solid #d1d5db", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>
              Cancelar
            </button>
            <button type="submit" disabled={guardando} style={{ background: "#0033cc", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", opacity: guardando ? 0.7 : 1 }}>
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}