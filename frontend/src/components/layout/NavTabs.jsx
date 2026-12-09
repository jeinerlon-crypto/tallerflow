const AZUL = "#0033cc";

export default function NavTabs({ vista, onChange, usuario }) {
  const esAdmin = usuario?.rol === "ADMIN";
  const esCorte = usuario?.rol === "CORTE";
  const esProduccion = usuario?.rol === "PRODUCCION";

  // Distribuimos las pestañas según el rol
  const TABS = esAdmin ? [
    { key: "tablero", label: "Tablero de pedidos" },
    { key: "archivo", label: "Pedidos archivados" },
    { key: "satelite", label: "Satélites" },
    { key: "corte", label: "Registro de corte" },
    { key: "produccion", label: "Registro de producción" },
  ] : esCorte ? [
    { key: "tablero", label: "Tablero de pedidos" },
    { key: "corte", label: "Registro de corte" },
  ] : esProduccion ? [
    { key: "tablero", label: "Tablero de pedidos" },
    { key: "produccion", label: "Registro de producción" },
  ] : [];

  if (TABS.length === 0) return null;

  return (
    <nav
      style={{
        background: "white",
        borderTop: "1px solid #eee",
        borderBottom: "1px solid #e3ded1",
        boxShadow: "0 2px 4px rgba(0,0,0,0.04)",
        padding: "0 30px",
        display: "flex",
        gap: "4px",
        overflowX: "auto",
        flexShrink: 0,
      }}
    >
      {TABS.map((tab) => {
        const activa = vista === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            style={{
              background: "transparent",
              border: "none",
              borderBottom: `3px solid ${activa ? AZUL : "transparent"}`,
              color: activa ? AZUL : "#4b5563",
              padding: "12px 16px",
              fontSize: "14px",
              fontWeight: activa ? 700 : 500,
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}