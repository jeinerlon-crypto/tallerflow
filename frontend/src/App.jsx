import { useState } from "react";
import FormularioPedido from "./components/forms/FormularioPedido";
import Login from "./components/views/Login";
import Satelite from "./components/satellites/Satelite";
import PedidosArchivados from "./components/views/PedidosArchivados";
import GestionUsuarios from "./components/views/GestionUsuarios";
import TableroPedidos from "./components/views/TableroPedidos";
import RegistroCorte from "./components/views/RegistroCorte";
import RegistroProduccion from "./components/views/RegistroProduccion";
import Header from "./components/layout/Header";
import NavTabs from "./components/layout/NavTabs";
import { usePedidos } from "./hooks/usePedidos";

const API_BASE = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8080`;

export default function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState(() => {
    const userGuardado = localStorage.getItem("user");
    return userGuardado ? JSON.parse(userGuardado) : null;
  });
  const esAdmin = usuarioLogueado?.rol === "ADMIN";

  const [vistaAdmin, setVistaAdmin] = useState(usuarioLogueado?.rol === "CORTE" ? "corte" : "tablero");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [idClienteSeleccionado, setIdClienteSeleccionado] = useState("");
  const [fechaOrden, setFechaOrden] = useState("");
  const {
    pedidos,
    clientes,
    setClientes,
    productos,
    materiales,
    cargando,
    cargarDatos,
    crearPedido,
    cambiarEstadoDetalle,
    eliminarDetalle
  } = usePedidos(API_BASE, usuarioLogueado);

  const cerrarSesion = () => {
    localStorage.removeItem("user");
    setUsuarioLogueado(null);
    setVistaAdmin("tablero");
  };

  return (
    <>
      {!usuarioLogueado ? (
        <Login 
          onLoginSuccess={(user) => {
            localStorage.setItem("user", JSON.stringify(user));
            setUsuarioLogueado(user);
          }} 
        />
      ) : (
        /* CORRECCIÓN UI: Eliminamos background hardcodeado para que index.css tome el control */
        <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
          <Header
            usuario={usuarioLogueado}
            esAdmin={esAdmin}
            formularioAbierto={mostrarFormulario}
            onToggleFormulario={() => setMostrarFormulario(!mostrarFormulario)}
            onGestionUsuarios={() => setVistaAdmin("usuarios")}
            onLogout={cerrarSesion}
            pedidos={pedidos}
          />

          <NavTabs vista={vistaAdmin} onChange={setVistaAdmin} usuario={usuarioLogueado} />

          <main style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "24px 30px" }}>
            {esAdmin && mostrarFormulario && (
              <div style={{ marginBottom: "20px" }}>
                <FormularioPedido
                  clientes={clientes}
                  setClientes={setClientes}
                  productos={productos}
                  materiales={materiales}
                  idClienteSeleccionado={idClienteSeleccionado}
                  setIdClienteSeleccionado={setIdClienteSeleccionado}
                  fechaOrden={fechaOrden}
                  setFechaOrden={setFechaOrden}
                  cargando={cargando}
                  crearPedido={(datos) => {
                    crearPedido(datos);
                    setMostrarFormulario(false);
                  }}
                />
              </div>
            )}

            {vistaAdmin === "tablero" ? (
              <TableroPedidos
                pedidos={pedidos}
                usuarioLogueado={usuarioLogueado}
                cambiarEstadoDetalle={cambiarEstadoDetalle}
                cargarDatos={cargarDatos}
                apiBase={API_BASE}
                eliminarDetalle={eliminarDetalle}
                productos={productos}
                materiales={materiales}
              />
            ) : vistaAdmin === "satelite" ? (
              <Satelite apiBase={API_BASE} usuario={usuarioLogueado} productos={productos} materiales={materiales} />
            ) : vistaAdmin === "corte" ? (
              <RegistroCorte apiBase={API_BASE} usuario={usuarioLogueado} productos={productos} materiales={materiales} />
            ) : vistaAdmin === "produccion" ? (
              <RegistroProduccion apiBase={API_BASE} usuarioLogueado={usuarioLogueado} productos={productos} materiales={materiales} />
            ) : vistaAdmin === "archivo" ? (
              <PedidosArchivados pedidos={pedidos} eliminarDetalle={eliminarDetalle} />
            ) : vistaAdmin === "usuarios" ? (
              <GestionUsuarios apiBase={API_BASE} />
            ) : null}
          </main>
        </div>
      )}
    </>
  );
}