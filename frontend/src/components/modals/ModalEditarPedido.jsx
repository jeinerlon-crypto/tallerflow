import { useState } from "react";
import { apiFetch } from "../../services/apiFetch";
import toast from "react-hot-toast"; // <-- Importado
import LineaProducto from "../common/LineaProducto"; 
import { nuevaLinea, tiposDeProducto, actualizarCampoLinea, construirLinea } from "../common/reglasLinea";

export default function ModalEditarPedido({
  detalle,
  apiBase,
  usuarioLogueado,
  productos = [],  
  materiales = [], 
  onCerrar,
  onGuardado
}) {
  // Precarga rápida: tipo, cantidad y medidas de sobremedida sí se conocen con certeza.
  // Material, color, técnica y medida estándar no se guardan por separado (solo viven
  // dentro del texto de "referencia" ya armado), así que esos se vuelven a elegir.
  const [lineaForm, setLineaForm] = useState({
    ...nuevaLinea(),
    tipoSeleccionado: detalle.producto?.tipoProducto || "",
    cantidad: detalle.cantidad || 1,
    esSobremedida: detalle.anchoPersonalizado != null,
    ancho: detalle.anchoPersonalizado ?? "",
    largo: detalle.largoPersonalizado ?? "",
    altura: detalle.alturaPersonalizada ?? "",
  });

  const p = detalle.pedidoPadre || {};
  const clienteNombre = p.cliente ? `${p.cliente.nombreCliente} ${p.cliente.apellidoCliente}` : "Sin cliente";
  const tiposUnicos = tiposDeProducto(productos);

  const cambiarLinea = (campo, valor) => {
    setLineaForm((prev) => actualizarCampoLinea(prev, campo, valor, materiales));
  };

  // Ahora se llama desde el onSubmit del <form>: así el navegador revisa primero
  // todos los campos "required" de LineaProducto (material, medida, color...)
  const guardarCambios = (e) => {
    e.preventDefault();
    if (!lineaForm.tipoSeleccionado) {
      toast.error("Por favor seleccione un producto para rearmar el ítem."); // <-- Reemplazo
      return;
    }

    const lineaConstruida = construirLinea(lineaForm, productos, materiales);

    const payload = {
      cantidad: lineaConstruida.cantidad,
      anchoPersonalizado: lineaConstruida.ancho,
      largoPersonalizado: lineaConstruida.largo,
      alturaPersonalizada: lineaConstruida.altura,
      referencia: lineaConstruida.referencia,
      idProducto: lineaConstruida.idProducto,
      usuario: usuarioLogueado?.username || "admin",
    };

    apiFetch(`${apiBase}/api/detalles-pedido/${detalle.idDetalle}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error al actualizar el detalle");
        toast.success("Ítem editado con éxito"); // <-- Nuevo
        onGuardado();
        onCerrar();
      })
      .catch((err) => {
        console.error("Error editando detalle:", err);
        toast.error("Ocurrió un error al guardar los cambios."); // <-- Reemplazo
      });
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
          <span>✏️ Editar Ítem desde Cero</span>
          <button type="button" onClick={onCerrar} style={{ background:"none", border:"none", fontSize:"18px", cursor:"pointer" }}>✖</button>
        </h3>

        <div style={{ background: "#fff7ed", border: "1px dashed #f59e0b", padding: "12px", borderRadius: "6px", fontSize: "13px", color: "#92400e" }}>
          <strong>Configuración Actual (Se reemplazará):</strong> <br/>
          <span style={{ color: "#333", marginTop: "5px", display: "block" }}>{detalle.referencia || "Sin referencia previa"}</span>
          <div style={{ marginTop: "5px", fontSize: "12px", color: "#555" }}>
            Pedido: #{p.idPedido ? p.idPedido.toString().substring(0, 4) : "N/A"} | Cliente: {clienteNombre}
          </div>
        </div>

        <form onSubmit={guardarCambios} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <div>
          <h4 style={{ color: "#374151", marginBottom: "10px" }}>Rearmar el ítem:</h4>
          <LineaProducto
            detalle={lineaForm}
            index={0}
            idBase="editar"
            tiposUnicos={tiposUnicos}
            materiales={materiales}
            puedeEliminar={false} 
            onCambiar={(campo, valor) => cambiarLinea(campo, valor)}
            onEliminar={() => {}} 
          />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
          <button type="button" onClick={onCerrar} style={{ background: "#f3f4f6", color: "#374151", border: "1px solid #d1d5db", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>
            Cancelar
          </button>
          <button type="submit" style={{ background: "#0033cc", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>
            Guardar Ítem Nuevo
          </button>
        </div>
        </form>

      </div>
    </div>
  );
}