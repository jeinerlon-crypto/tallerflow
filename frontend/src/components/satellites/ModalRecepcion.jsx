import { useState } from "react";
import { estiloInput, estiloBoton } from "./estilos";

export default function ModalRecepcion({ linea, nombreSatelite, guardando, onConfirmar, onCancelar }) {
  const [cantidad, setCantidad] = useState(linea.cantidadRecibida ?? linea.cantidad);
  const [detalle, setDetalle] = useState(linea.detalleNovedad ?? "");

  const mayorQueEnviado = Number(cantidad) > linea.cantidad;
  const hayNovedad = Number(cantidad) !== linea.cantidad || detalle.trim() !== "";

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
      }}
    >
      <div style={{ background: "white", borderRadius: "10px", padding: "20px", width: "380px", maxWidth: "92vw", color: "#111827" }}>
        <h3 style={{ marginTop: 0, color: "#0033cc" }}>Registrar recepción</h3>
        <p style={{ fontSize: "13px", color: "#555" }}>
          {nombreSatelite} · {linea.cantidad} {linea.referencia}
        </p>

        <label style={{ fontSize: "12px", fontWeight: "bold" }}>
          Cantidad recibida de este producto
          <input
            type="number"
            min="0"
            max={linea.cantidad}
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            style={{ ...estiloInput, width: "100%", boxSizing: "border-box", marginTop: "4px" }}
          />
        </label>

        {mayorQueEnviado && (
          <p style={{ fontSize: "12px", color: "#b91c1c", fontWeight: "bold", margin: "6px 0 0" }}>
            No puede ser mayor a lo enviado ({linea.cantidad}).
          </p>
        )}

        <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginTop: "12px" }}>
          Novedad (solo si hubo faltantes o problemas)
          <textarea
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            rows={3}
            style={{ ...estiloInput, width: "100%", boxSizing: "border-box", marginTop: "4px" }}
          />
        </label>

        <p style={{ fontSize: "12px", color: hayNovedad ? "#b91c1c" : "#15803d", fontWeight: "bold" }}>
          {hayNovedad ? "Este producto quedará marcado con novedad" : "Este producto quedará como recibido"}
        </p>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            disabled={guardando || cantidad === "" || Number(cantidad) < 0 || mayorQueEnviado}
            onClick={() => onConfirmar({ cantidadRecibida: Number(cantidad), detalleNovedad: detalle })}
            style={estiloBoton("#0033cc")}
          >
            {guardando ? "Guardando..." : "Confirmar"}
          </button>
          <button onClick={onCancelar} style={estiloBoton("#e5e7eb", "#374151")}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
