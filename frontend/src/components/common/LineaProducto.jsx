import { REFERENCIAS_LAVADORAS, COLORES_PRIMAVERA } from "../../data/mockData";
import { selectStyle } from "./estilosLinea";
import {
  MEDIDAS_ESTANDAR_COLCHON,
  SUBCATEGORIAS_OTROS,
} from "./reglasLinea";

const etiqueta = {
  display: "block",
  fontSize: "12px",
  color: "#555",
  marginBottom: "3px",
  fontWeight: "bold",
};

const inputTexto = {
  width: "100%",
  padding: "6px",
  borderRadius: "4px",
  border: "1px solid #ccc",
  fontSize: "12px",
};

const opcion = { color: "#000" };

// Un material pide técnica (Multiaguja/Ultrasonido) si es acolchado o estampado.
const requiereTecnica = (material) => {
  if (!material) return false;
  const texto = [material.categoria, material.tipoTela, material.subtipoMaterial]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return texto.includes("acolchad") || texto.includes("estampad");
};

// Un material "fondo entero" pide escribir el color a mano.
const esFondoEntero = (material) => {
  if (!material) return false;
  const texto = [material.tipoTela, material.subtipoMaterial].filter(Boolean).join(" ").toLowerCase();
  return texto.includes("fondo entero");
};

export default function LineaProducto({
  detalle,
  index,
  idBase = "linea",
  tiposUnicos,
  materiales = [],
  puedeEliminar = false,
  onCambiar,
  onEliminar,
}) {
  const esLavadora = detalle.tipoSeleccionado.toLowerCase().includes("lavadora");
  const esOtro = detalle.tipoSeleccionado.toLowerCase() === "otros";
  const esSabanaDirecta = detalle.tipoSeleccionado.toLowerCase().includes("sábanas");
  const sub = detalle.subCategoriaOtros;

  // Detectar si el ítem actual corresponde a sábanas (directo o desde la subcategoría de Otros)
  const esItemDeSabanas =
    esSabanaDirecta ||
    (esOtro && sub && (sub.toLowerCase().includes("sábanas") || sub.toLowerCase().includes("fundas solas")));

  // Filtrado limpio de materiales
  const materialesFiltrados = materiales.filter((mat) => {
    const categoriaMat = (mat.categoria || "").toLowerCase();

    if (esItemDeSabanas) {
      // Si es sábana o funda lisa, solo mostramos las Telas Lisas
      return categoriaMat === "telas lisas";
    } else {
      // De lo contrario, ocultamos las telas lisas para que no se mezclen con protectores/acolchados
      return categoriaMat !== "telas lisas";
    }
  });

  // Material seleccionado, para decidir si hace falta mostrar técnica o color de fondo entero
  const materialObj = materiales.find(
    (mat) => (mat.idMaterial || mat.id) === detalle.idMaterialSeleccionado,
  );

  return (
    <div
      style={{
        background: "#fdfbf7",
        border: "1px solid #e5e7eb",
        padding: "12px",
        borderRadius: "6px",
        marginBottom: "12px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "10px",
        }}
      >
        {/* PASO 1: Producto */}
        <div>
          <label style={etiqueta}>1. Producto:</label>
          <select
            value={detalle.tipoSeleccionado}
            onChange={(e) => onCambiar("tipoSeleccionado", e.target.value)}
            style={selectStyle}
            required
          >
            <option value="" style={opcion}>Seleccione producto...</option>
            {tiposUnicos.map((tipo) => (
              <option key={tipo} value={tipo} style={opcion}>{tipo}</option>
            ))}
          </select>
        </div>

        {/* SI ES OTROS: Subcategoría */}
        {esOtro && (
          <div>
            <label style={{ ...etiqueta, color: "#1d4ed8" }}>Subcategoría:</label>
            <select
              value={sub}
              onChange={(e) => onCambiar("subCategoriaOtros", e.target.value)}
              style={selectStyle}
            >
              {SUBCATEGORIAS_OTROS.map((s) => (
                <option key={s} value={s} style={opcion}>{s}</option>
              ))}
            </select>
          </div>
        )}

        {/* SI ES LAVADORAS: Referencia */}
        {esLavadora && (
          <div>
            <label style={etiqueta}>Referencia Lavadora:</label>
            <select
              value={detalle.idProductoSeleccionado}
              onChange={(e) => onCambiar("idProductoSeleccionado", e.target.value)}
              style={selectStyle}
              required
            >
              <option value="" style={opcion}>Seleccione referencia...</option>
              {REFERENCIAS_LAVADORAS.map((ref) => (
                <option key={ref} value={ref} style={opcion}>{ref}</option>
              ))}
            </select>
          </div>
        )}

        {/* PASO 2: Material / Tela */}
        {!esLavadora && !(esOtro && (sub === "Pipetas" || sub === "Delantales")) && (
          <div>
            <label style={etiqueta}>2. Material / Tela:</label>
            <select
              value={detalle.idMaterialSeleccionado}
              onChange={(e) => onCambiar("idMaterialSeleccionado", e.target.value)}
              style={selectStyle}
              required
            >
              <option value="" style={opcion}>Seleccione material...</option>
              {materialesFiltrados.map((mat) => (
                <option key={mat.idMaterial || mat.id} value={mat.idMaterial || mat.id} style={opcion}>
                  {mat.tipoTela} {mat.subtipoMaterial || mat.nombre ? `- ${mat.subtipoMaterial || mat.nombre}` : ""} ({mat.categoria})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* PASO 3: Medida / Referencia */}
        {!esLavadora && !(esOtro && sub !== "Fundas" && !sub.toLowerCase().includes("sábanas")) && (
          <div>
            <label style={etiqueta}>3. Medida / Referencia:</label>
            <select
              value={detalle.idProductoSeleccionado}
              onChange={(e) => onCambiar("idProductoSeleccionado", e.target.value)}
              style={selectStyle}
              required={!detalle.esSobremedida}
            >
              <option value="" style={opcion}>Seleccione medida...</option>
              {esOtro && sub === "Fundas" ? (
                <option value="50 x 70" style={opcion}>50 x 70 cm (Estándar)</option>
              ) : (
                MEDIDAS_ESTANDAR_COLCHON.map((m) => (
                  <option key={m.idVirtual} value={m.idVirtual} style={opcion}>{m.referencia}</option>
                ))
              )}
              <option value="Sobremedida" style={opcion}>⚠️ Sobremedida (Personalizada)</option>
            </select>
          </div>
        )}

        {/* Cantidad */}
        <div style={{ maxWidth: "80px" }}>
          <label style={etiqueta}>Cant:</label>
          <input
            type="number"
            min="1"
            value={detalle.cantidad}
            onChange={(e) => onCambiar("cantidad", e.target.value)}
            style={inputTexto}
            required
          />
        </div>

        {puedeEliminar && (
          <div style={{ alignSelf: "flex-end", paddingBottom: "2px" }}>
            <button
              type="button"
              onClick={onEliminar}
              style={{ background: "#cc0000", color: "white", border: "none", padding: "7px 10px", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
            >
              🗑️
            </button>
          </div>
        )}
      </div>

      {/* OTRO PERSONALIZADO: descripción libre de qué es el producto */}
      {esOtro && sub === "Otro personalizado" && (
        <div style={{ marginTop: "10px" }}>
          <label style={etiqueta}>¿Qué producto es?</label>
          <input
            type="text"
            placeholder="Ej: Forro para sofá de 3 puestos"
            value={detalle.detalleLibreOtros}
            onChange={(e) => onCambiar("detalleLibreOtros", e.target.value)}
            style={inputTexto}
            required
          />
        </div>
      )}

      {/* RESTAURADO: COLOR LAVADORA */}
      {esLavadora && (
        <div style={{ marginTop: "10px" }}>
          <label style={etiqueta}>Color (Primavera):</label>
          <select
            value={detalle.colorPersonalizado}
            onChange={(e) => onCambiar("colorPersonalizado", e.target.value)}
            style={selectStyle}
          >
            <option value="" style={opcion}>Seleccione color...</option>
            {COLORES_PRIMAVERA.map((col) => (
              <option key={col} value={col} style={opcion}>{col}</option>
            ))}
          </select>
        </div>
      )}

      {/* RESTAURADO: TÉCNICA (acolchado / estampado) */}
      {requiereTecnica(materialObj) && (
        <div style={{ marginTop: "10px" }}>
          <label style={etiqueta}>Técnica de Acolchado:</label>
          <select
            value={detalle.tecnicaAcolchado}
            onChange={(e) => onCambiar("tecnicaAcolchado", e.target.value)}
            style={selectStyle}
          >
            <option value="Multiaguja" style={opcion}>Multiaguja</option>
            <option value="Ultrasonido" style={opcion}>Ultrasonido</option>
          </select>
        </div>
      )}

      {/* RESTAURADO: COLOR FONDO ENTERO */}
      {esFondoEntero(materialObj) && (
        <div style={{ marginTop: "10px" }}>
          <label style={etiqueta}>Color (Fondo Entero):</label>
          <input
            type="text"
            placeholder="Ej: Azul / Beige / Blanco"
            value={detalle.colorPersonalizado}
            onChange={(e) => onCambiar("colorPersonalizado", e.target.value)}
            style={inputTexto}
            required
          />
        </div>
      )}

      {/* CHECKBOX SOBREMEDIDA */}
      {!esLavadora && (
        <div style={{ marginTop: "10px" }}>
          <input
            type="checkbox"
            id={`${idBase}-sobremedida-${index}`}
            checked={detalle.esSobremedida}
            onChange={(e) => {
              const marcado = e.target.checked;
              onCambiar("esSobremedida", marcado);
              if (marcado) onCambiar("idProductoSeleccionado", "Sobremedida");
            }}
            style={{ accentColor: "#0033cc" }}
          />
          <label
            htmlFor={`${idBase}-sobremedida-${index}`}
            style={{ fontSize: "12px", marginLeft: "5px", color: "#0033cc", fontWeight: "bold", cursor: "pointer" }}
          >
            ¿Es sobre medida diferente al estándar?
          </label>
        </div>
      )}

      {detalle.esSobremedida && (
        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          {[
            ["ancho", "Ancho (cm)"],
            ["largo", "Largo (cm)"],
            ["altura", "Alto / Fuelle (cm)"],
          ].map(([campo, placeholder]) => (
            <input
              key={campo}
              type="number"
              step="any"
              placeholder={placeholder}
              value={detalle[campo]}
              onChange={(e) => onCambiar(campo, e.target.value)}
              style={{ flex: 1, padding: "5px", fontSize: "12px", borderRadius: "4px", border: "1px solid #ccc" }}
              required
            />
          ))}
        </div>
      )}
    </div>
  );
}