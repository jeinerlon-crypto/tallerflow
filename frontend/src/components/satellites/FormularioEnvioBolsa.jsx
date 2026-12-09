import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { estiloInput, estiloBoton, estiloPanel } from "./estilos";

const etiqueta = { display: "block", fontSize: "12px", color: "#555", marginBottom: "3px", fontWeight: "bold" };

export default function FormularioEnvioBolsas({ apiBase, satelites, guardando, onGuardar, onCancelar }) {
  const [idSatelite, setIdSatelite] = useState("");
  const [bolsas, setBolsas] = useState([]);
  const [idProductoBolsa, setIdProductoBolsa] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [observaciones, setObservaciones] = useState("");
  const [cargandoBolsas, setCargandoBolsas] = useState(true);

  // Cargar exclusivamente los productos de tipo "Satelites" (las bolsas)
  useEffect(() => {
    fetch(`${apiBase}/api/productos/satelites`)
      .then((res) => res.json())
      .then((data) => {
        setBolsas(data);
        setCargandoBolsas(false);
      })
      .catch((err) => {
        console.error("Error cargando bolsas:", err);
        toast.error("No se pudieron cargar las bolsas");
        setCargandoBolsas(false);
      });
  }, [apiBase]);

  const enviar = (e) => {
    e.preventDefault();
    if (!idSatelite) return toast.error("Selecciona el satélite");
    if (!idProductoBolsa) return toast.error("Selecciona el tipo de bolsa");
    if (!cantidad || cantidad <= 0) return toast.error("Ingresa una cantidad válida");

    const productoSeleccionado = bolsas.find((b) => String(b.idProducto) === String(idProductoBolsa));
    const nombreBolsa = productoSeleccionado?.descripcionProducto || "Bolsa";

    // Estructura de envío compatible con EnvioSatelite y LineaEnvioSatelite
    onGuardar({
      idSatelite,
      observaciones: observaciones?.trim() || null,
      lineas: [
        {
          producto: { idProducto: idProductoBolsa },
          referencia: `${cantidad} ${nombreBolsa}`,
          cantidad: parseInt(cantidad),
          ancho: null,
          largo: null,
          altura: null,
        }
      ],
    });
  };

  return (
    <div style={estiloPanel}>
      <h3 style={{ color: "#0033cc", marginTop: 0 }}> Registrar envío de bolsas / insumos</h3>
      <form onSubmit={enviar}>
        
        {/* Selección de Satélite */}
        <div style={{ maxWidth: "320px", marginBottom: "12px" }}>
          <label style={etiqueta}>Satélite:</label>
          <select value={idSatelite} onChange={(e) => setIdSatelite(e.target.value)} style={estiloInput} required>
            <option value="">Seleccione satélite...</option>
            {satelites.map((s) => <option key={s.idSatelite} value={s.idSatelite}>{s.nombre}</option>)}
          </select>
        </div>

        {/* Selección de Tipo de Bolsa */}
        <div style={{ maxWidth: "320px", marginBottom: "12px" }}>
          <label style={etiqueta}>Tipo de Bolsa / Insumo:</label>
          <select 
            value={idProductoBolsa} 
            onChange={(e) => setIdProductoBolsa(e.target.value)} 
            style={estiloInput} 
            disabled={cargandoBolsas}
            required
          >
            <option value="">{cargandoBolsas ? "Cargando bolsas..." : "Seleccione bolsa..."}</option>
            {bolsas.map((b) => (
              <option key={b.idProducto} value={b.idProducto}>
                {b.descripcionProducto}
              </option>
            ))}
          </select>
        </div>

        {/* Cantidad */}
        <div style={{ maxWidth: "150px", marginBottom: "12px" }}>
          <label style={etiqueta}>Cantidad:</label>
          <input 
            type="number" 
            min="1" 
            value={cantidad} 
            onChange={(e) => setCantidad(e.target.value)} 
            style={{ ...estiloInput, width: "100%", boxSizing: "border-box" }} 
            required 
          />
        </div>

        {/* Observaciones */}
        <div style={{ marginBottom: "12px" }}>
          <label style={etiqueta}>Observaciones del envío (opcional):</label>
          <input 
            type="text" 
            value={observaciones} 
            onChange={(e) => setObservaciones(e.target.value)} 
            style={{ ...estiloInput, width: "100%", boxSizing: "border-box" }} 
            placeholder="Ej: Entrega urgente para lote de protectores..." 
          />
        </div>

        {/* Botones de acción */}
        <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
          <button type="submit" disabled={guardando} style={estiloBoton("#0033cc")}>
            {guardando ? "Guardando..." : "Guardar envío de bolsas"}
          </button>
          <button type="button" onClick={onCancelar} style={estiloBoton("#e5e7eb", "#374151")}>
            Cancelar
          </button>
        </div>

      </form>
    </div>
  );
}