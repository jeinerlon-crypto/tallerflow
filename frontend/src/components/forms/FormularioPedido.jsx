import { useState } from "react";
import toast from "react-hot-toast"; // <-- Importado
import LineaProducto from "../common/LineaProducto";
import { selectStyle } from "../common/estilosLinea";
import {
  nuevaLinea,
  tiposDeProducto,
  actualizarCampoLinea,
  construirLinea,
} from "../common/reglasLinea";
   import { apiFetch } from "../../services/apiFetch";

const API_BASE = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8080`;

export default function FormularioPedido({
  clientes,
  setClientes,
  productos,
  materiales,
  idClienteSeleccionado,
  setIdClienteSeleccionado,
  crearPedido,
  cargando,
}) {
  const [detallesForm, setDetallesForm] = useState([nuevaLinea()]);
  const [mostrarFormCliente, setMostrarFormCliente] = useState(false);
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");

  const tiposUnicos = tiposDeProducto(productos);

  function handleCrearClienteRapido(e) {
    e.preventDefault();
    const nuevoCliente = { nombreCliente: nombre, apellidoCliente: apellido, telefono };

    apiFetch(`${API_BASE}/api/clientes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoCliente),
    })
      .then((res) => res.json())
      .then((clienteCreado) => {
        setClientes((prev) => [...prev, clienteCreado]);
        setIdClienteSeleccionado(clienteCreado.idCliente);
        setNombre("");
        setApellido("");
        setTelefono("");
        setMostrarFormCliente(false);
        toast.success("Cliente creado correctamente"); // <-- Nuevo
      })
      .catch((err) => {
        console.error("Error al crear cliente:", err);
        toast.error("Error al crear el cliente"); // <-- Nuevo
      });
  }

  const agregarLineaDetalle = () => {
    setDetallesForm((prev) => [...prev, nuevaLinea()]);
  };

  const eliminarLineaDetalle = (index) => {
    setDetallesForm((prev) => prev.filter((_, i) => i !== index));
  };

  const cambiarLinea = (index, campo, valor) => {
    setDetallesForm((prev) =>
      prev.map((linea, i) =>
        i === index ? actualizarCampoLinea(linea, campo, valor, materiales) : linea,
      ),
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!idClienteSeleccionado) {
        toast.error("Debe seleccionar o crear un cliente"); // <-- Nuevo
        return;
    }

    const detallesMapeados = detallesForm.map((d) => {
      const linea = construirLinea(d, productos, materiales);
      return {
        cantidad: linea.cantidad,
        referencia: linea.referencia,
        anchoPersonalizado: linea.ancho,
        largoPersonalizado: linea.largo,
        alturaPersonalizada: linea.altura,
        producto: { idProducto: linea.idProducto },
        estado: "nuevo",
      };
    });

    crearPedido({
      idClienteSeleccionado,
      fechaOrden: new Date().toISOString().split("T")[0],
      detallesPedido: detallesMapeados,
    });

    setDetallesForm([nuevaLinea()]);
    // Asumo que 'crearPedido' podría ser asíncrono, si es así, el toast.success iría allí.
  };

  return (
    <div style={{ background: "var(--terciario)", padding: "20px", borderRadius: "8px", marginTop: "15px", marginBottom: "20px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)", border: "1px solid var(--borde)", textAlign: "left", maxWidth: "850px", marginLeft: "auto", marginRight: "auto" }}>
      <h3 style={{ margin: "0 0 15px 0", color: "var(--primario)" }}>Clientes (Crear Cliente)</h3>

      <div style={{ marginBottom: "15px", background: "var(--fondo)", padding: "10px", borderRadius: "6px", border: "1px solid var(--borde)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <label style={{ fontSize: "13px", color: "var(--texto)", fontWeight: "bold" }}>Cliente:</label>
          <button type="button" onClick={() => setMostrarFormCliente(!mostrarFormCliente)} style={{ background: "none", border: "none", color: "var(--primario)", cursor: "pointer", fontSize: "12px", fontWeight: "bold", textDecoration: "underline" }}>
            {mostrarFormCliente ? "✖ Cancelar" : "+ Registrar cliente nuevo"}
          </button>
        </div>

        {!mostrarFormCliente ? (
          <select value={idClienteSeleccionado} onChange={(e) => setIdClienteSeleccionado(e.target.value)} style={selectStyle} required>
            <option value="">Seleccione un cliente...</option>
            {clientes.map((c) => (
              <option key={c.idCliente} value={c.idCliente} style={{ color: "var(--titulos)" }}>
                {c.nombreCliente} {c.apellidoCliente} ({c.telefono || "Sin teléfono"})
              </option>
            ))}
          </select>
        ) : (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "5px" }}>
            <input type="text" placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ flex: 1, padding: "6px", borderRadius: "4px", border: "1px solid var(--borde)", fontSize: "12px" }} required />
            <input type="text" placeholder="Apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} style={{ flex: 1, padding: "6px", borderRadius: "4px", border: "1px solid var(--borde)", fontSize: "12px" }} required />
            <input type="text" placeholder="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} style={{ flex: 1, padding: "6px", borderRadius: "4px", border: "1px solid var(--borde)", fontSize: "12px" }} />
            <button type="button" onClick={handleCrearClienteRapido} style={{ background: "var(--primario)", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}>Guardar</button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <h4 style={{ color: "var(--primario)", borderBottom: "2px solid var(--primario)", paddingBottom: "5px", marginBottom: "10px" }}>Ítems del Pedido</h4>

        {detallesForm.map((detalle, index) => (
          <LineaProducto
            key={index}
            detalle={detalle}
            index={index}
            idBase="pedido"
            tiposUnicos={tiposUnicos}
            materiales={materiales}
            puedeEliminar={detallesForm.length > 1}
            onCambiar={(campo, valor) => cambiarLinea(index, campo, valor)}
            onEliminar={() => eliminarLineaDetalle(index)}
          />
        ))}

        <button type="button" onClick={agregarLineaDetalle} style={{ background: "var(--primario)", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold", marginBottom: "15px" }}>+ Agregar otro producto</button>

        <div style={{ textAlign: "right", marginTop: "15px" }}>
          <button type="submit" disabled={cargando} style={{ background: "var(--primario)", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: cargando ? "not-allowed" : "pointer", fontWeight: "bold", opacity: cargando ? 0.6 : 1 }}>
            {cargando ? "Guardando pedido..." : "Guardar Pedido Completo"}
          </button>
        </div>
      </form>
    </div>
  );
}