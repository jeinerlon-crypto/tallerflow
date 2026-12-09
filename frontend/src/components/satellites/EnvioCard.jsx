import { estiloBoton } from "./estilos";

// --- ÍCONOS IMPORTADOS DE TABLEROPEDIDOS ---
const IconoEditar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
    <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
  </svg>
);

const IconoEliminar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
    <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
  </svg>
);
// ------------------------------------------

const colorEstado = {
  RECIBIDO: { bg: "#dcfce7", color: "#15803d", texto: "Recibido" },
  NOVEDAD: { bg: "#fee2e2", color: "#b91c1c", texto: "Novedad" },
  ENVIADO: { bg: "var(--fondo)", color: "var(--texto)", texto: "Pendiente" },
};

function LineaItem({ linea, onRecibir }) {
  const sobremedida = linea.ancho != null || linea.largo != null || linea.altura != null;
  const badge = colorEstado[linea.estado];

  return (
    <div style={{ background: "var(--fondo-tarjeta-core)", border: "1px solid var(--borde)", borderRadius: "6px", padding: "8px", marginBottom: "8px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
        <div style={{ fontSize: "13px", fontWeight: "bold", flex: 1, color: "var(--titulos)" }}>{linea.referencia}</div>
        <span style={{ fontSize: "11px", fontWeight: "bold", padding: "2px 8px", borderRadius: "10px", background: badge.bg, color: badge.color, whiteSpace: "nowrap" }}>
          {badge.texto}
        </span>
      </div>

      {sobremedida && (
        <div style={{ color: "#dc2626", fontSize: "11px", fontWeight: "bold", marginTop: "4px" }}>
          ⚠ SOBREMEDIDA — Ancho: {linea.ancho}cm | Largo: {linea.largo}cm
          {linea.altura != null && ` | Alto: ${linea.altura}cm`}
        </div>
      )}

      {linea.cantidadRecibida != null && (
        <div style={{ fontSize: "12px", color: "var(--texto)", marginTop: "4px" }}>
          Llegaron {linea.cantidadRecibida} de {linea.cantidad}
          {linea.recibidoPor && ` · ${linea.recibidoPor}`}
        </div>
      )}
      {linea.detalleNovedad && (
        <div style={{ fontSize: "12px", color: "#b91c1c", fontWeight: "bold", marginTop: "2px" }}>
          Novedad: {linea.detalleNovedad}
        </div>
      )}

      {linea.estado !== "RECIBIDO" && (
        <button onClick={() => onRecibir(linea)} style={{ ...estiloBoton("var(--primario)"), width: "100%", marginTop: "8px", fontSize: "12px" }}>
          {linea.estado === "NOVEDAD" ? "→ Actualizar recepción" : "→ Recibir este producto"}
        </button>
      )}
    </div>
  );
}

export default function EnvioCard({ envio, onRecibirLinea, onEditarEnvio, onEliminarEnvio, seleccionable = false, seleccionado = false, onToggleSeleccion }) {
  const tieneRecepciones = envio.lineas.some(l => l.estado !== "ENVIADO");

  return (
    <div className="kanban-card" style={{ color: "var(--titulos)", outline: seleccionado ? "2px solid var(--primario)" : "none", outlineOffset: "-1px" }}>

      {/* CABECERA ESTILO PEDIDOS CON ICONOS SVG */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
          {seleccionable && (
            <input type="checkbox" checked={seleccionado} onChange={onToggleSeleccion} style={{ marginTop: "4px" }} />
          )}
          <div>
            <span style={{ fontSize: "12px", color: "var(--texto-claro)", textTransform: "uppercase", display: "block" }}>Satélite</span>
            <span style={{ fontWeight: "bold", fontSize: "16px", color: "var(--titulos)" }}>{envio.satelite?.nombre}</span>
          </div>
        </div>

        {/* Botones de acción usando los SVG */}
        {!tieneRecepciones && (
          <div style={{ display: "flex", gap: "10px", alignItems: "center", marginTop: "2px" }}>
            {onEditarEnvio && (
              <button
                onClick={() => onEditarEnvio(envio)}
                title="Editar envío"
                style={{ background: "transparent", border: "none", color: "var(--texto)", cursor: "pointer", padding: "0" }}
              >
                <IconoEditar />
              </button>
            )}
            {onEliminarEnvio && (
              <button
                onClick={() => onEliminarEnvio(envio)}
                title="Eliminar envío"
                style={{ background: "transparent", border: "none", color: "var(--secundario)", cursor: "pointer", padding: "0" }}
              >
                <IconoEliminar />
              </button>
            )}
          </div>
        )}
      </div>

      {envio.lineas.map((linea) => (
        <LineaItem key={linea.idLineaEnvio} linea={linea} onRecibir={(l) => onRecibirLinea(envio, l)} />
      ))}

      <div style={{ fontSize: "12px", color: "var(--texto-claro)", marginTop: "6px", borderTop: "1px dashed var(--borde)", paddingTop: "8px" }}>
        📅 Enviado: {envio.fechaEnvio}
        {envio.enviadoPor && ` · 👤 ${envio.enviadoPor}`}
      </div>
      {envio.observaciones && (
        <div style={{ fontSize: "12px", color: "var(--texto)", fontStyle: "italic", marginTop: "2px" }}>
          Nota: {envio.observaciones}
        </div>
      )}
    </div>
  );
}