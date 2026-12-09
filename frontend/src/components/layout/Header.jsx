import { useState, useMemo } from "react";

const AZUL = "#0033cc";
const ROJO = "#d91106";

const quitarTildes = (txt) =>
  String(txt ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const ESTILO_ESTADO = {
  nuevo: { bg: "#e0e7ff", color: "#3730a3" },
  corte: { bg: "#fef3c7", color: "#92400e" },
  produccion: { bg: "#dbeafe", color: "#1e40af" },
  listo: { bg: "#dcfce7", color: "#15803d" },
  archivado: { bg: "#f3f4f6", color: "#374151" },
};

export default function Header({
  usuario,
  esAdmin,
  formularioAbierto,
  onToggleFormulario,
  onGestionUsuarios,
  onLogout,
  pedidos = [],
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState("");
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const inicial = (usuario?.username || "?").charAt(0).toUpperCase();

  // Mismo cálculo que usa la tarjeta en TableroPedidos.jsx: los primeros 4 caracteres
  // del idPedido (no los últimos, y no el idDetalle).
  const idCorto = (idPedido) => (idPedido ? idPedido.toString().substring(0, 4) : "N/A");

  // "pedidos" es una lista de Pedido, cada uno con su array anidado detallesPedido[].
  // La aplanamos a una fila por línea de pedido para buscar y mostrar al mismo nivel que el Tablero.
  const filasPedidos = useMemo(() => {
    return pedidos.flatMap((pedido) => {
      const detalles = pedido.detallesPedido?.length > 0 ? pedido.detallesPedido : [null];
      return detalles.map((detalle) => ({ pedido, detalle }));
    });
  }, [pedidos]);

  const resultadosBusqueda = useMemo(() => {
    const termino = quitarTildes(terminoBusqueda.trim().replace(/^#/, ""));
    if (!termino) return [];
    return filasPedidos
      .filter(({ pedido, detalle }) => {
        const campos = [
          idCorto(pedido.idPedido),
          pedido.cliente?.nombreCliente,
          pedido.cliente?.apellidoCliente,
          detalle?.producto?.tipoProducto,
          detalle?.referencia,
        ];
        return campos.some((campo) => campo && quitarTildes(campo).includes(termino));
      })
      .slice(0, 8);
  }, [terminoBusqueda, filasPedidos]);

  const cerrarBusqueda = () => {
    setBuscadorAbierto(false);
    setTerminoBusqueda("");
  };

  const itemMenu = {
    width: "100%",
    padding: "10px 16px",
    background: "transparent",
    border: "none",
    textAlign: "left",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 600,
  };

  return (
    <header
      style={{
        background: "white",
        padding: "14px 30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
        flexShrink: 0,
      }}
    >
      <div>
        <h1 style={{ margin: 0, fontSize: "24px", fontWeight: 700, lineHeight: 1.1 }}>
          <span style={{ color: AZUL }}>Taller</span>
          <span style={{ color: ROJO }}>Flow</span>
        </h1>
        <span style={{ color: "#6b7280", fontSize: "13px" }}>Panel de producción</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ position: "relative" }}>
          {esAdmin && (
          <input
            type="text"
            value={terminoBusqueda}
            onChange={(e) => {
              setTerminoBusqueda(e.target.value);
              setBuscadorAbierto(true);
            }}
            onFocus={() => setBuscadorAbierto(true)}
            placeholder="🔍 Buscar pedido por # ID o cliente"
            style={{
              padding: "7px 12px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              fontSize: "13px",
              width: "220px",
            }}
          />
          )}

          {buscadorAbierto && terminoBusqueda.trim() && (
            <>
              <div onClick={cerrarBusqueda} style={{ position: "fixed", inset: 0, zIndex: 9 }} />
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  marginTop: "8px",
                  background: "white",
                  color: "#111",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
                  zIndex: 10,
                  minWidth: "300px",
                  maxWidth: "360px",
                  padding: resultadosBusqueda.length ? "6px" : "14px 16px",
                }}
              >
                {resultadosBusqueda.length === 0 ? (
                  <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>
                    Ningún pedido coincide con "{terminoBusqueda}".
                  </p>
                ) : (
                  resultadosBusqueda.map(({ pedido, detalle }, i) => {
                    const estilo = ESTILO_ESTADO[detalle?.estado] || { bg: "#f3f4f6", color: "#374151" };
                    return (
                      <div
                        key={`${pedido.idPedido}-${detalle?.idDetalle ?? i}`}
                        style={{
                          padding: "10px 10px",
                          borderRadius: "6px",
                          borderBottom: i < resultadosBusqueda.length - 1 ? "1px solid #f3f4f6" : "none",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                          <strong style={{ fontSize: "13px", color: AZUL }}>#{idCorto(pedido.idPedido)}</strong>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: "10px",
                              background: estilo.bg,
                              color: estilo.color,
                              textTransform: "uppercase",
                            }}
                          >
                            {detalle?.estado || "—"}
                          </span>
                        </div>
                        <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#374151" }}>
                          {pedido.cliente?.nombreCliente} {pedido.cliente?.apellidoCliente} — {detalle?.producto?.tipoProducto || "Producto"}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>

        {esAdmin && (
          <button
            onClick={onToggleFormulario}
            style={{
              background: formularioAbierto ? "white" : AZUL,
              color: formularioAbierto ? AZUL : "white",
              border: `1px solid ${AZUL}`,
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: "13px",
            }}
          >
            {formularioAbierto ? "Cerrar formulario" : "+ Crear pedido"}
          </button>
        )}

        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "white",
              color: "#111",
              border: "1px solid #d1d5db",
              padding: "5px 12px 5px 6px",
              borderRadius: "999px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: "26px",
                height: "26px",
                borderRadius: "50%",
                background: AZUL,
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "13px",
              }}
            >
              {inicial}
            </span>
            {usuario?.username}
            <span style={{ fontSize: "10px", color: "#6b7280" }}>▾</span>
          </button>

          {menuAbierto && (
            <>
              {/* Cierra el menú al hacer clic fuera */}
              <div
                onClick={() => setMenuAbierto(false)}
                style={{ position: "fixed", inset: 0, zIndex: 9 }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  right: 0,
                  marginTop: "8px",
                  background: "white",
                  color: "#111",
                  border: "1px solid #e3ded1",
                  borderRadius: "8px",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
                  zIndex: 10,
                  minWidth: "190px",
                  overflow: "hidden",
                }}
              >
                <div style={{ padding: "10px 16px", borderBottom: "1px solid #eee" }}>
                  <div style={{ fontWeight: 700, fontSize: "13px" }}>{usuario?.username}</div>
                  <div style={{ fontSize: "11px", color: "#6b7280" }}>
                    Rol: {usuario?.rol || "—"}
                  </div>
                </div>

                {esAdmin && (
                  <button
                    onClick={() => {
                      setMenuAbierto(false);
                      onGestionUsuarios();
                    }}
                    style={{ ...itemMenu, color: "#333", borderBottom: "1px solid #eee" }}
                  >
                    Gestionar usuarios
                  </button>
                )}
                <button
                  onClick={() => {
                    setMenuAbierto(false);
                    onLogout();
                  }}
                  style={{ ...itemMenu, color: ROJO }}
                >
                  Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}