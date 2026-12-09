export default function FiltroInteligente({
  // Búsqueda de texto (siempre visible)
  busquedaTexto,
  setBusquedaTexto,
  placeholderBusqueda = "🔍 Buscar...",
  
  // Filtro de Mesa
  mostrarMesa = true,
  filtroMesa,
  setFiltroMesa,

  // Filtro de Estado (usado en el Tablero)
  mostrarEstado = false,
  filtroEstado,
  setFiltroEstado,
  opcionesEstado = [],

  // Filtro de Fechas (usado en Archivados y Registro)
  mostrarFechas = false,
  fechaInicio,
  setFechaInicio,
  fechaFin,
  setFechaFin,

  // Acción de limpiar
  onLimpiar
}) {
  return (
    <div
      style={{
        background: "var(--terciario)",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "20px",
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        alignItems: "center",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
      }}
    >
      <input
        type="text"
        placeholder={placeholderBusqueda}
        value={busquedaTexto}
        onChange={(e) => setBusquedaTexto(e.target.value)}
        style={{
          flex: "2 1 200px",
          padding: "8px",
          borderRadius: "4px",
          border: "1px solid var(--borde)",
          fontSize: "13px",
        }}
      />

      {mostrarMesa && (
        <select
          value={filtroMesa}
          onChange={(e) => setFiltroMesa(e.target.value)}
          style={{
            flex: "1 1 120px",
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            fontSize: "13px",
          }}
        >
          <option value="todas">Todas las mesas</option>
          <option value="Mesa 1">Mesa 1</option>
          <option value="Mesa 2">Mesa 2</option>
          <option value="Mesa 3">Mesa 3</option>
        </select>
      )}

      {mostrarEstado && opcionesEstado.length > 0 && (
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          style={{
            flex: "1 1 140px",
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            fontSize: "13px",
          }}
        >
          <option value="todos">Todos los estados</option>
          {opcionesEstado.map((opcion) => (
            <option key={opcion.key} value={opcion.key}>
              {opcion.label}
            </option>
          ))}
        </select>
      )}

      {mostrarFechas && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "13px", color: "#111", fontWeight: "500" }}>
            <span>Desde:</span>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              style={{ padding: "6px", borderRadius: "4px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "13px", color: "#111", fontWeight: "500" }}>
            <span>Hasta:</span>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              style={{ padding: "6px", borderRadius: "4px", border: "1px solid #ccc", fontSize: "13px" }}
            />
          </div>
        </>
      )}

      <button
        onClick={onLimpiar}
        style={{
          background: "var(--primario)",
          color: "white",
          border: "none",
          padding: "8px 12px",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "12px",
          fontWeight: "bold",
        }}
      >
        Limpiar Filtros
      </button>
    </div>
  );
}