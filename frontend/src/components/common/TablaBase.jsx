export default function TablaBase({ encabezados, children }) {
  return (
    <div
      style={{
        background: "var(--terciario)",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        overflowX: "auto",
        border: "1px solid var(--borde)"
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "13px",
          textAlign: "left",
        }}
      >
        <thead>
          <tr style={{ background: "var(--fondo)", color: "var(--primario)", borderBottom: "2px solid var(--borde)" }}>
            {encabezados.map((titulo, index) => (
              <th key={index} style={{ padding: "12px 15px", fontWeight: "bold" }}>
                {titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children}
        </tbody>
      </table>
    </div>
  );
}