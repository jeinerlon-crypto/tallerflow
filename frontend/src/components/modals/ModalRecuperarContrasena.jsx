import { useState } from "react";
import toast from "react-hot-toast";

export default function ModalRecuperarContrasena({ apiBase, onCerrar }) {
  const [paso, setPaso] = useState(1); // 1: Usuario, 2: Responder pregunta, 3: Nueva contraseña
  const [username, setUsername] = useState("");
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [cargando, setCargando] = useState(false);

  // Paso 1: Obtener la pregunta configurada para el usuario
  const handleBuscarUsuario = (e) => {
    e.preventDefault();
    setCargando(true);
    fetch(`${apiBase}/api/usuarios/pregunta?username=${encodeURIComponent(username)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Error al buscar usuario");
        setPregunta(data.preguntaSecreta);
        setPaso(2);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setCargando(false));
  };

  // Paso 2: Validar la respuesta secreta SIN tocar la contraseña.
  // Endpoint de solo-lectura: nunca debe cambiar nada en la base de datos.
  const handleValidarRespuesta = (e) => {
    e.preventDefault();
    setCargando(true);
    fetch(`${apiBase}/api/usuarios/verificar-respuesta`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, respuestaSecreta: respuesta }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || "Respuesta incorrecta");
        toast.success("¡Respuesta correcta!");
        setPaso(3);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setCargando(false));
  };

  // Paso 3: Guardar la nueva contraseña. El backend vuelve a validar
  // la respuesta secreta aquí también (nunca confiar solo en el paso anterior).
  const handleCambiarPassword = (e) => {
    e.preventDefault();
    if (nuevaPassword.length < 4) {
      toast.error("La contraseña debe tener al menos 4 caracteres");
      return;
    }
    setCargando(true);
    fetch(`${apiBase}/api/usuarios/recuperar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, respuestaSecreta: respuesta, nuevaPassword }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || "Error al actualizar la contraseña");
      })
      .then(() => {
        toast.success("¡Contraseña restablecida con éxito!");
        onCerrar();
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setCargando(false));
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
      display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000
    }}>
      <div style={{
        background: "white", padding: "25px", borderRadius: "10px", width: "420px", maxWidth: "90%",
        boxShadow: "0 10px 25px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", gap: "15px",
        border: "2px solid #0033cc"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>
          <h3 style={{ margin: 0, color: "#0033cc", fontSize: "16px" }}>🔒 Recuperar acceso</h3>
          <button onClick={onCerrar} style={{ background: "none", border: "none", fontSize: "16px", cursor: "pointer" }}>✖</button>
        </div>

        {paso === 1 && (
          <form onSubmit={handleBuscarUsuario} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <label style={{ fontSize: "13px", color: "#555", fontWeight: "bold" }}>Usuario a recuperar:</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" }}
              required
            />
            <button type="submit" disabled={cargando} style={{ background: "#0033cc", color: "white", border: "none", padding: "10px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" }}>
              {cargando ? "Buscando..." : "Siguiente"}
            </button>
          </form>
        )}

        {paso === 2 && (
          <form onSubmit={handleValidarRespuesta} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ background: "#f8f9fa", padding: "12px", borderRadius: "6px", fontSize: "13px", color: "#333", border: "1px solid #e5e7eb" }}>
              <strong>Pregunta secreta:</strong> <br />
              <span style={{ color: "#0033cc", fontWeight: "600", fontSize: "14px", display: "block", marginTop: "4px" }}>{pregunta}</span>
            </div>

            <label style={{ fontSize: "13px", color: "#555", fontWeight: "bold" }}>Tu respuesta:</label>
            <input
              type="text"
              placeholder="Escribe tu respuesta secreta"
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value)}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" }}
              required
            />

            <button type="submit" disabled={cargando} style={{ background: "#0033cc", color: "white", border: "none", padding: "10px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" }}>
              {cargando ? "Verificando..." : "Verificar respuesta"}
            </button>
          </form>
        )}

        {paso === 3 && (
          <form onSubmit={handleCambiarPassword} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ background: "#dcfce7", padding: "10px", borderRadius: "6px", fontSize: "13px", color: "#15803d", fontWeight: "bold", textAlign: "center" }}>
              ✔ ¡Respuesta verificada con éxito!
            </div>

            <label style={{ fontSize: "13px", color: "#555", fontWeight: "bold" }}>Nueva contraseña:</label>
            <input
              type="password"
              placeholder="Escribe la nueva contraseña"
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" }}
              required
            />

            <button type="submit" disabled={cargando} style={{ background: "#16a34a", color: "white", border: "none", padding: "10px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" }}>
              {cargando ? "Guardando..." : "Actualizar contraseña"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}